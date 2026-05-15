package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.*;
import com.fullstack.lostFoundApplication.dao.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ClaimService {

    @Autowired private ClaimRepository claimRepo;
    @Autowired private FoundItemRepository foundItemRepo;
    @Autowired private LostItemRepository lostItemRepo;
    @Autowired private NotificationService notificationService;
    @Autowired private TrustScoreService trustScoreService;

    @Value("${app.upload.dir:C:/lostfound/uploads/}")
    private String uploadDir;

    public Claim submitClaim(String claimantUsername, String foundItemId,
                             String lostItemId, List<AnswerDTO> answers) {

        // Prevent duplicate pending claim on same item by same user
        boolean alreadyPending = claimRepo.existsByFoundItemIdAndClaimantUsernameAndClaimStatus(
            foundItemId, claimantUsername, ClaimStatus.PENDING);
        if (alreadyPending) {
            throw new IllegalStateException("You already have a pending claim on this item.");
        }

        Claim claim = new Claim();
        claim.setFoundItemId(foundItemId);
        claim.setLostItemId(lostItemId);
        claim.setClaimantUsername(claimantUsername);
        claim.setClaimStatus(ClaimStatus.PENDING);
        claim = claimRepo.save(claim);

        // Save verification answers
        for (AnswerDTO a : answers) {
            VerificationAnswer va = new VerificationAnswer();
            va.setClaim(claim);
            va.setQuestionKey(a.getQuestionKey());
            va.setQuestionText(a.getQuestionText());
            va.setAnswer(a.getAnswer());
            claim.getAnswers().add(va);
        }
        claimRepo.save(claim);

        // Update found item status
        foundItemRepo.updateItemStatus(foundItemId, ItemStatus.UNDER_VERIFICATION);

        // Notify the finder
        FoundItem fi = foundItemRepo.findById(foundItemId).orElseThrow();
        notificationService.send(
            fi.getUsername(),
            NotificationType.CLAIM_RECEIVED,
            "Someone has claimed your found item: " + fi.getFoundItemName(),
            foundItemId,
            String.valueOf(claim.getId())
        );

        // Increment active claims for trust system
        trustScoreService.incrementUserActiveClaims(claimantUsername);

        return claim;
    }

    public void addProof(Long claimId, String claimantUsername, MultipartFile file, String proofType) {
        Claim claim = claimRepo.findById(claimId)
            .orElseThrow(() -> new RuntimeException("Claim not found"));

        if (!claim.getClaimantUsername().equals(claimantUsername)) {
            throw new SecurityException("Not your claim");
        }

        try {
            String originalName = file.getOriginalFilename();
            String ext = (originalName != null && originalName.contains("."))
                ? originalName.substring(originalName.lastIndexOf(".")) : "";
            String uniqueName = "proof_" + claimId + "_" + System.currentTimeMillis() + ext;

            Path proofDir = Paths.get(uploadDir, "proofs");
            if (!Files.exists(proofDir)) Files.createDirectories(proofDir);

            try (InputStream in = file.getInputStream()) {
                Files.copy(in, proofDir.resolve(uniqueName), StandardCopyOption.REPLACE_EXISTING);
            }

            ClaimProof proof = new ClaimProof();
            proof.setClaim(claim);
            proof.setProofType(proofType);
            proof.setFilePath("/uploads/proofs/" + uniqueName);
            proof.setOriginalName(originalName);
            claim.getProofs().add(proof);
            claimRepo.save(claim);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload proof: " + e.getMessage());
        }
    }

    public Claim approveClaim(Long claimId, String adminUsername, String note) {
        Claim claim = claimRepo.findById(claimId)
            .orElseThrow(() -> new RuntimeException("Claim not found"));

        claim.setClaimStatus(ClaimStatus.APPROVED);
        claim.setAdminUsername(adminUsername);
        claim.setAdminNote(note);
        claim.setReviewedAt(LocalDateTime.now());
        claimRepo.save(claim);

        // Update item statuses
        foundItemRepo.updateItemStatus(claim.getFoundItemId(), ItemStatus.APPROVED);
        if (claim.getLostItemId() != null) {
            lostItemRepo.updateItemStatus(claim.getLostItemId(), ItemStatus.APPROVED);
        }

        // Trust score reward for finder
        FoundItem fi = foundItemRepo.findById(claim.getFoundItemId()).orElseThrow();
        trustScoreService.recordEvent(
            fi.getUsername(),
            TrustEvent.TrustEventType.ITEM_RETURNED,
            "Item successfully returned: " + fi.getFoundItemName(),
            claim.getFoundItemId()
        );
        trustScoreService.decrementUserActiveClaims(claim.getClaimantUsername());

        // Notify both parties
        notificationService.send(claim.getClaimantUsername(), NotificationType.CLAIM_APPROVED,
            "Your claim was approved! Please coordinate pickup with the finder.",
            claim.getFoundItemId(), String.valueOf(claimId));

        notificationService.send(fi.getUsername(), NotificationType.CLAIM_APPROVED,
            "Claim approved for your found item: " + fi.getFoundItemName() + ". Please coordinate with the claimant.",
            claim.getFoundItemId(), String.valueOf(claimId));

        return claim;
    }

    public Claim rejectClaim(Long claimId, String adminUsername, String note) {
        Claim claim = claimRepo.findById(claimId)
            .orElseThrow(() -> new RuntimeException("Claim not found"));

        claim.setClaimStatus(ClaimStatus.REJECTED);
        claim.setAdminUsername(adminUsername);
        claim.setAdminNote(note);
        claim.setReviewedAt(LocalDateTime.now());
        claimRepo.save(claim);

        // Revert found item back to REPORTED so others can claim
        foundItemRepo.updateItemStatus(claim.getFoundItemId(), ItemStatus.REPORTED);
        trustScoreService.decrementUserActiveClaims(claim.getClaimantUsername());

        notificationService.send(claim.getClaimantUsername(), NotificationType.CLAIM_REJECTED,
            "Your claim was not approved. Reason: " + note,
            claim.getFoundItemId(), String.valueOf(claimId));

        return claim;
    }

    public Claim withdrawClaim(Long claimId, String username) {
        Claim claim = claimRepo.findById(claimId)
            .orElseThrow(() -> new RuntimeException("Claim not found"));

        if (!claim.getClaimantUsername().equals(username)) {
            throw new SecurityException("Not your claim");
        }
        if (claim.getClaimStatus() != ClaimStatus.PENDING) {
            throw new IllegalStateException("Can only withdraw pending claims");
        }

        claim.setClaimStatus(ClaimStatus.WITHDRAWN);
        claimRepo.save(claim);

        foundItemRepo.updateItemStatus(claim.getFoundItemId(), ItemStatus.REPORTED);
        trustScoreService.decrementUserActiveClaims(username);

        return claim;
    }

    public List<Claim> getClaimsForUser(String username) {
        return claimRepo.findByClaimantUsernameOrderBySubmittedAtDesc(username);
    }

    public List<Claim> getClaimsForItem(String foundItemId) {
        return claimRepo.findByFoundItemIdOrderBySubmittedAtDesc(foundItemId);
    }

    public List<Claim> getPendingClaims() {
        return claimRepo.findByClaimStatusOrderBySubmittedAtAsc(ClaimStatus.PENDING);
    }

    public Claim getClaimById(Long claimId) {
        return claimRepo.findById(claimId)
            .orElseThrow(() -> new RuntimeException("Claim not found"));
    }

    // ─── Inner DTO ────────────────────────────────────────────────────────────

    public static class AnswerDTO {
        private String questionKey;
        private String questionText;
        private String answer;

        public String getQuestionKey() { return questionKey; }
        public void setQuestionKey(String questionKey) { this.questionKey = questionKey; }
        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }
        public String getAnswer() { return answer; }
        public void setAnswer(String answer) { this.answer = answer; }
    }
}

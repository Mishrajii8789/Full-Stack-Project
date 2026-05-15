package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.Claim;
import com.fullstack.lostFoundApplication.bean.ClaimProof;
import com.fullstack.lostFoundApplication.bean.VerificationAnswer;
import com.fullstack.lostFoundApplication.service.ClaimService;
import com.fullstack.lostFoundApplication.service.TrustScoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lostfound/claims")
public class ClaimController {

    @Autowired private ClaimService claimService;
    @Autowired private TrustScoreService trustScoreService;

    // ─── Submit a new claim ───────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<?> submitClaim(@RequestBody ClaimSubmitRequest req, Authentication auth) {
        if (!trustScoreService.canUserMakeClaim(auth.getName())) {
            return ResponseEntity.status(429)
                .body(Map.of("error", "You have reached your maximum active claims for your trust tier."));
        }
        try {
            Claim claim = claimService.submitClaim(
                auth.getName(), req.getFoundItemId(), req.getLostItemId(), req.getAnswers());
            return ResponseEntity.ok(toDTO(claim));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── Upload proof for a claim ─────────────────────────────────────────────

    @PostMapping("/{claimId}/proof")
    public ResponseEntity<?> uploadProof(
            @PathVariable Long claimId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("proofType") String proofType,
            Authentication auth) {
        try {
            claimService.addProof(claimId, auth.getName(), file, proofType);
            return ResponseEntity.ok(Map.of("message", "Proof uploaded successfully"));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    // ─── Get claim by ID ──────────────────────────────────────────────────────

    @GetMapping("/{claimId}")
    public ResponseEntity<?> getClaimById(@PathVariable Long claimId, Authentication auth) {
        Claim claim = claimService.getClaimById(claimId);
        // Only claimant or admin can view
        boolean isAdmin = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin && !claim.getClaimantUsername().equals(auth.getName())) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }
        return ResponseEntity.ok(toDTO(claim));
    }

    // ─── Get my claims ────────────────────────────────────────────────────────

    @GetMapping("/my")
    public List<ClaimDTO> getMyClaims(Authentication auth) {
        return claimService.getClaimsForUser(auth.getName())
            .stream().map(this::toDTO).toList();
    }

    // ─── Get claims for a found item (admin or item owner) ───────────────────

    @GetMapping("/item/{foundItemId}")
    public List<ClaimDTO> getClaimsForItem(@PathVariable String foundItemId) {
        return claimService.getClaimsForItem(foundItemId)
            .stream().map(this::toDTO).toList();
    }

    // ─── Admin: get all pending claims ───────────────────────────────────────

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ClaimDTO> getPendingClaims() {
        return claimService.getPendingClaims()
            .stream().map(this::toDTO).toList();
    }

    // ─── Admin: approve claim ─────────────────────────────────────────────────

    @PutMapping("/{claimId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClaimDTO> approveClaim(
            @PathVariable Long claimId,
            @RequestBody AdminActionRequest req,
            Authentication auth) {
        Claim claim = claimService.approveClaim(claimId, auth.getName(), req.getAdminNote());
        return ResponseEntity.ok(toDTO(claim));
    }

    // ─── Admin: reject claim ──────────────────────────────────────────────────

    @PutMapping("/{claimId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClaimDTO> rejectClaim(
            @PathVariable Long claimId,
            @RequestBody AdminActionRequest req,
            Authentication auth) {
        Claim claim = claimService.rejectClaim(claimId, auth.getName(), req.getAdminNote());
        return ResponseEntity.ok(toDTO(claim));
    }

    // ─── Withdraw own claim ───────────────────────────────────────────────────

    @PutMapping("/{claimId}/withdraw")
    public ResponseEntity<?> withdrawClaim(@PathVariable Long claimId, Authentication auth) {
        try {
            Claim claim = claimService.withdrawClaim(claimId, auth.getName());
            return ResponseEntity.ok(toDTO(claim));
        } catch (SecurityException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── DTO mapping ──────────────────────────────────────────────────────────

    private ClaimDTO toDTO(Claim c) {
        ClaimDTO dto = new ClaimDTO();
        dto.setId(c.getId());
        dto.setFoundItemId(c.getFoundItemId());
        dto.setLostItemId(c.getLostItemId());
        dto.setClaimantUsername(c.getClaimantUsername());
        dto.setClaimStatus(c.getClaimStatus().name());
        dto.setAdminNote(c.getAdminNote());
        dto.setSubmittedAt(c.getSubmittedAt() != null ? c.getSubmittedAt().toString() : null);
        dto.setReviewedAt(c.getReviewedAt() != null ? c.getReviewedAt().toString() : null);
        dto.setAnswers(c.getAnswers().stream().map(a -> {
            AnswerDTO ad = new AnswerDTO();
            ad.setQuestionKey(a.getQuestionKey());
            ad.setQuestionText(a.getQuestionText());
            ad.setAnswer(a.getAnswer());
            return ad;
        }).toList());
        dto.setProofs(c.getProofs().stream().map(p -> {
            ProofDTO pd = new ProofDTO();
            pd.setId(p.getId());
            pd.setProofType(p.getProofType());
            pd.setFilePath(p.getFilePath());
            pd.setOriginalName(p.getOriginalName());
            return pd;
        }).toList());
        return dto;
    }

    // ─── Request / Response classes ───────────────────────────────────────────

    public static class ClaimSubmitRequest {
        private String foundItemId;
        private String lostItemId;
        private List<ClaimService.AnswerDTO> answers;
        public String getFoundItemId() { return foundItemId; }
        public void setFoundItemId(String foundItemId) { this.foundItemId = foundItemId; }
        public String getLostItemId() { return lostItemId; }
        public void setLostItemId(String lostItemId) { this.lostItemId = lostItemId; }
        public List<ClaimService.AnswerDTO> getAnswers() { return answers; }
        public void setAnswers(List<ClaimService.AnswerDTO> answers) { this.answers = answers; }
    }

    public static class AdminActionRequest {
        private String adminNote;
        public String getAdminNote() { return adminNote; }
        public void setAdminNote(String adminNote) { this.adminNote = adminNote; }
    }

    public static class ClaimDTO {
        private Long id;
        private String foundItemId, lostItemId, claimantUsername;
        private String claimStatus, adminNote, submittedAt, reviewedAt;
        private List<AnswerDTO> answers;
        private List<ProofDTO> proofs;
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFoundItemId() { return foundItemId; }
        public void setFoundItemId(String v) { this.foundItemId = v; }
        public String getLostItemId() { return lostItemId; }
        public void setLostItemId(String v) { this.lostItemId = v; }
        public String getClaimantUsername() { return claimantUsername; }
        public void setClaimantUsername(String v) { this.claimantUsername = v; }
        public String getClaimStatus() { return claimStatus; }
        public void setClaimStatus(String v) { this.claimStatus = v; }
        public String getAdminNote() { return adminNote; }
        public void setAdminNote(String v) { this.adminNote = v; }
        public String getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(String v) { this.submittedAt = v; }
        public String getReviewedAt() { return reviewedAt; }
        public void setReviewedAt(String v) { this.reviewedAt = v; }
        public List<AnswerDTO> getAnswers() { return answers; }
        public void setAnswers(List<AnswerDTO> v) { this.answers = v; }
        public List<ProofDTO> getProofs() { return proofs; }
        public void setProofs(List<ProofDTO> v) { this.proofs = v; }
    }

    public static class AnswerDTO {
        private String questionKey, questionText, answer;
        public String getQuestionKey() { return questionKey; }
        public void setQuestionKey(String v) { this.questionKey = v; }
        public String getQuestionText() { return questionText; }
        public void setQuestionText(String v) { this.questionText = v; }
        public String getAnswer() { return answer; }
        public void setAnswer(String v) { this.answer = v; }
    }

    public static class ProofDTO {
        private Long id;
        private String proofType, filePath, originalName;
        public Long getId() { return id; }
        public void setId(Long v) { this.id = v; }
        public String getProofType() { return proofType; }
        public void setProofType(String v) { this.proofType = v; }
        public String getFilePath() { return filePath; }
        public void setFilePath(String v) { this.filePath = v; }
        public String getOriginalName() { return originalName; }
        public void setOriginalName(String v) { this.originalName = v; }
    }
}

package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.Claim;
import com.fullstack.lostFoundApplication.bean.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    List<Claim> findByClaimantUsernameOrderBySubmittedAtDesc(String username);

    List<Claim> findByFoundItemIdOrderBySubmittedAtDesc(String foundItemId);

    List<Claim> findByClaimStatusOrderBySubmittedAtAsc(ClaimStatus status);

    boolean existsByFoundItemIdAndClaimantUsernameAndClaimStatus(
        String foundItemId, String claimantUsername, ClaimStatus status);

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.claimStatus = :status")
    long countByClaimStatus(@Param("status") ClaimStatus status);

    @Query("SELECT c FROM Claim c WHERE c.claimStatus = 'PENDING' ORDER BY c.submittedAt ASC")
    List<Claim> findAllPendingWithDetails();
}

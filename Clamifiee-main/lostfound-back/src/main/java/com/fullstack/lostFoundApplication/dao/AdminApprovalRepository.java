package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.AdminApprovalRequest;
import com.fullstack.lostFoundApplication.bean.AdminApprovalRequest.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminApprovalRepository extends JpaRepository<AdminApprovalRequest, Long> {
    List<AdminApprovalRequest> findByStatusOrderByRequestedAtDesc(ApprovalStatus status);
    boolean existsByUsernameAndStatus(String username, ApprovalStatus status);
    boolean existsByUsername(String username);
}

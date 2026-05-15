package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "admin_approval_request")
public class AdminApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String personalName;

    @Column(nullable = false)
    private String email;

    // Stores the already-BCrypt-encoded password so we can create the user on approval
    @Column(nullable = false, length = 500)
    private String encodedPassword;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalStatus status = ApprovalStatus.PENDING;

    private String reviewedBy;
    private String rejectionReason;

    private LocalDateTime requestedAt;
    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() { requestedAt = LocalDateTime.now(); }

    public enum ApprovalStatus { PENDING, APPROVED, REJECTED }

    public AdminApprovalRequest() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPersonalName() { return personalName; }
    public void setPersonalName(String personalName) { this.personalName = personalName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getEncodedPassword() { return encodedPassword; }
    public void setEncodedPassword(String encodedPassword) { this.encodedPassword = encodedPassword; }

    public ApprovalStatus getStatus() { return status; }
    public void setStatus(ApprovalStatus status) { this.status = status; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
}

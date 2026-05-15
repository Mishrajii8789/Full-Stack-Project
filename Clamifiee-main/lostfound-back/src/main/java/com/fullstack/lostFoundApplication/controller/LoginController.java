package com.fullstack.lostFoundApplication.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import com.fullstack.lostFoundApplication.bean.AdminApprovalRequest;
import com.fullstack.lostFoundApplication.bean.AdminApprovalRequest.ApprovalStatus;
import com.fullstack.lostFoundApplication.bean.LostfoundUser;
import com.fullstack.lostFoundApplication.bean.NotificationType;
import com.fullstack.lostFoundApplication.dao.AdminApprovalRepository;
import com.fullstack.lostFoundApplication.service.LostfoundUserService;
import com.fullstack.lostFoundApplication.service.NotificationService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/lostfound/")
public class LoginController {

    // The one true super-admin username — no spaces, used as DB primary key
    private static final String SUPER_ADMIN = "KrishnaDas";

    @Autowired private LostfoundUserService service;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private SecurityContextRepository securityContextRepository;
    @Autowired private AdminApprovalRepository approvalRepository;
    @Autowired private NotificationService notificationService;

    // ── Register ─────────────────────────────────────────────────────────────

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> registerNewUser(@RequestBody LostfoundUser user) {
        Map<String, Object> response = new HashMap<>();
        try {
            // Basic validation
            if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
                return bad(response, "Username is required");
            }
            if (user.getPassword() == null || user.getPassword().length() < 6) {
                return bad(response, "Password must be at least 6 characters");
            }
            if (user.getEmail() == null || !user.getEmail().contains("@")) {
                return bad(response, "Valid email is required");
            }

            String username = user.getUsername().trim();

            // Check duplicate in users table
            if (service.getUserByUsername(username) != null) {
                return bad(response, "Username already exists");
            }

            // Normalise role
            String role = (user.getRole() == null || user.getRole().trim().isEmpty())
                ? "Student"
                : user.getRole().trim();

            String encodedPassword = passwordEncoder.encode(user.getPassword());

            // ── Admin registration → approval queue ──────────────────────────
            if (role.equalsIgnoreCase("admin")) {

                // Super-admin registers directly without approval
                if (username.equals(SUPER_ADMIN)) {
                    user.setUsername(username);
                    user.setPassword(encodedPassword);
                    user.setRole("Admin");
                    service.save(user);
                    response.put("success", true);
                    response.put("message", "Super-admin account created successfully");
                    return ResponseEntity.ok(response);
                }

                // Check if a pending request already exists
                if (approvalRepository.existsByUsernameAndStatus(username, ApprovalStatus.PENDING)) {
                    return bad(response, "An approval request for this username is already pending");
                }
                if (approvalRepository.existsByUsername(username)) {
                    return bad(response, "This username was already processed. Please choose a different username.");
                }

                // Save approval request
                AdminApprovalRequest req = new AdminApprovalRequest();
                req.setUsername(username);
                req.setPersonalName(user.getPersonalName() != null ? user.getPersonalName().trim() : username);
                req.setEmail(user.getEmail().trim());
                req.setEncodedPassword(encodedPassword);
                approvalRepository.save(req);

                // Notify super-admin via in-app notification
                notificationService.send(
                    SUPER_ADMIN,
                    NotificationType.STATUS_CHANGED,
                    "New admin approval request from " + username + " (" + user.getEmail() + ")",
                    null, null
                );

                response.put("success", true);
                response.put("pending", true);
                response.put("message", "Your admin account request has been submitted. You will be notified once Krishna Das approves it.");
                return ResponseEntity.ok(response);
            }

            // ── Normal student registration ───────────────────────────────────
            user.setUsername(username);
            user.setPassword(encodedPassword);
            user.setRole("Student");
            service.save(user);

            response.put("success", true);
            response.put("message", "User registered successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("Registration error: " + e.getMessage());
            return bad(response, "Registration failed: " + e.getMessage());
        }
    }

    // ── Admin approval endpoints ──────────────────────────────────────────────

    @GetMapping("/admin/approval-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AdminApprovalRequest> getPendingApprovals() {
        return approvalRepository.findByStatusOrderByRequestedAtDesc(ApprovalStatus.PENDING);
    }

    @PutMapping("/admin/approval-requests/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> approveAdmin(
            @PathVariable Long id, Authentication auth) {
        Map<String, Object> response = new HashMap<>();

        // Only super-admin can approve
        if (!auth.getName().equals(SUPER_ADMIN)) {
            response.put("success", false);
            response.put("message", "Only Krishna Das can approve admin requests");
            return ResponseEntity.status(403).body(response);
        }

        AdminApprovalRequest req = approvalRepository.findById(id)
            .orElse(null);
        if (req == null) return bad(response, "Request not found");
        if (req.getStatus() != ApprovalStatus.PENDING) return bad(response, "Request already processed");

        // Check username not taken since request was submitted
        if (service.getUserByUsername(req.getUsername()) != null) {
            req.setStatus(ApprovalStatus.REJECTED);
            req.setRejectionReason("Username was taken by another user");
            req.setReviewedBy(auth.getName());
            req.setReviewedAt(LocalDateTime.now());
            approvalRepository.save(req);
            return bad(response, "Username is now taken. Request rejected.");
        }

        // Create the admin user
        LostfoundUser newAdmin = new LostfoundUser();
        newAdmin.setUsername(req.getUsername());
        newAdmin.setPassword(req.getEncodedPassword());
        newAdmin.setPersonalName(req.getPersonalName());
        newAdmin.setEmail(req.getEmail());
        newAdmin.setRole("Admin");
        service.save(newAdmin);

        // Update request status
        req.setStatus(ApprovalStatus.APPROVED);
        req.setReviewedBy(auth.getName());
        req.setReviewedAt(LocalDateTime.now());
        approvalRepository.save(req);

        // Notify the approved user
        notificationService.send(
            req.getUsername(),
            NotificationType.CLAIM_APPROVED,
            "Your admin account has been approved by Krishna Das. You can now log in.",
            null, null
        );

        response.put("success", true);
        response.put("message", req.getUsername() + " has been approved as admin");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/admin/approval-requests/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> rejectAdmin(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        Map<String, Object> response = new HashMap<>();

        if (!auth.getName().equals(SUPER_ADMIN)) {
            response.put("success", false);
            response.put("message", "Only Krishna Das can reject admin requests");
            return ResponseEntity.status(403).body(response);
        }

        AdminApprovalRequest req = approvalRepository.findById(id).orElse(null);
        if (req == null) return bad(response, "Request not found");

        req.setStatus(ApprovalStatus.REJECTED);
        req.setRejectionReason(body.getOrDefault("reason", "No reason provided"));
        req.setReviewedBy(auth.getName());
        req.setReviewedAt(LocalDateTime.now());
        approvalRepository.save(req);

        notificationService.send(
            req.getUsername(),
            NotificationType.CLAIM_REJECTED,
            "Your admin account request was not approved. Reason: " + req.getRejectionReason(),
            null, null
        );

        response.put("success", true);
        response.put("message", "Request rejected");
        return ResponseEntity.ok(response);
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody Map<String, String> credentials,
            HttpServletRequest request, HttpServletResponse response) {

        Map<String, Object> loginResponse = new HashMap<>();
        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username == null || username.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            loginResponse.put("success", false);
            loginResponse.put("message", "Username and password are required");
            return ResponseEntity.badRequest().body(loginResponse);
        }

        try {
            LostfoundUser existingUser = service.getUserByUsername(username.trim());
            if (existingUser == null) {
                loginResponse.put("success", false);
                loginResponse.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(loginResponse);
            }

            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username.trim(), password)
            );

            SecurityContextHolder.getContext().setAuthentication(auth);
            securityContextRepository.saveContext(SecurityContextHolder.getContext(), request, response);

            LostfoundUser user = (LostfoundUser) auth.getPrincipal();
            loginResponse.put("success", true);
            loginResponse.put("role", user.getRole() != null ? user.getRole().toLowerCase() : "user");
            loginResponse.put("username", user.getUsername());
            return ResponseEntity.ok(loginResponse);

        } catch (Exception e) {
            loginResponse.put("success", false);
            loginResponse.put("message", "Invalid credentials");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(loginResponse);
        }
    }

    // ── Existing endpoints (unchanged) ────────────────────────────────────────

    @GetMapping("/login")
    public LostfoundUser getUserDetails() { return service.getUser(); }

    @DeleteMapping("/login/{username}")
    public void deleteUser(@PathVariable String username) { service.deleteUser(username); }

    @GetMapping("/user")
    public String getUserId() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping("/role")
    public String getRole() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        LostfoundUser user = (LostfoundUser) service.loadUserByUsername(username);
        return user.getRole();
    }

    @GetMapping("/me")
    public LostfoundUser getUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return (LostfoundUser) service.loadUserByUsername(username);
    }

    @GetMapping("/student")
    public List<LostfoundUser> getAllStudents() { return service.getAllStudents(); }

    @GetMapping("/users")
    public List<LostfoundUser> getAllUsers() { return service.getRepository().findAll(); }

    @GetMapping("/login/user/{username}")
    public ResponseEntity<LostfoundUser> getUserByUsername(@PathVariable String username) {
        LostfoundUser user = service.getUserByUsername(username);
        return user != null ? ResponseEntity.ok(user) : ResponseEntity.notFound().build();
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request, HttpServletResponse response) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        Cookie cookie = new Cookie("JSESSIONID", null);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        return ResponseEntity.ok("Logout successful");
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private ResponseEntity<Map<String, Object>> bad(Map<String, Object> r, String msg) {
        r.put("success", false);
        r.put("message", msg);
        return ResponseEntity.badRequest().body(r);
    }
}

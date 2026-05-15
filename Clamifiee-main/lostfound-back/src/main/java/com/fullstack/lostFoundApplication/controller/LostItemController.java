package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.ItemStatus;
import com.fullstack.lostFoundApplication.bean.LostItem;
import com.fullstack.lostFoundApplication.dao.LostItemDao;
import com.fullstack.lostFoundApplication.dao.LostItemRepository;
import com.fullstack.lostFoundApplication.service.LostItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lostfound/")
public class LostItemController {

    @Autowired private LostItemDao lostItemDao;
    @Autowired private LostItemService lostService;
    @Autowired private LostItemRepository lostItemRepository;

    @Value("${app.upload.dir:C:/lostfound/uploads/}")
    private String uploadDir;

    @PostMapping("/lost")
    public LostItem saveLostItem(@RequestBody LostItem lostItem) {
        if (lostItem.getStatus() == null) lostItem.setStatus(false);
        // Use service so smart matching is triggered
        return lostService.saveLostItem(lostItem);
    }

    @GetMapping("/lost")
    public List<LostItem> getAllLostItems() {
        return lostItemDao.getAllLostItems();
    }

    @GetMapping("/lost/{id}")
    public LostItem getLostItemById(@PathVariable String id) {
        return lostItemDao.getLostItemById(id);
    }

    @DeleteMapping("/lost/{id}")
    public void deleteLostItemById(@PathVariable String id) {
        lostItemDao.deleteLostItemById(id);
    }

    @PutMapping("/lost")
    public LostItem updateLostItem(@RequestBody LostItem lostItem) {
        return lostItemDao.saveLostItem(lostItem);
    }

    @GetMapping("/lost-id")
    public String generateId() {
        return lostService.generateLostItemId();
    }

    @GetMapping("/lost-user")
    public List<LostItem> getLostItemsByUsername() {
        String userId = SecurityContextHolder.getContext().getAuthentication().getName();
        return lostItemDao.getLostItemsByUsername(userId);
    }

    // Update item lifecycle status
    @PutMapping("/lost/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        try {
            ItemStatus newStatus = ItemStatus.valueOf(body.get("status"));
            LostItem item = lostItemDao.getLostItemById(id);
            boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            if (!isAdmin && !item.getUsername().equals(auth.getName())) {
                return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
            }
            lostItemRepository.updateItemStatus(id, newStatus);
            return ResponseEntity.ok(Map.of("message", "Status updated to " + newStatus));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status value"));
        }
    }

    @PostMapping("/upload-image")
    public ResponseEntity<String> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) return ResponseEntity.badRequest().body("No file selected");
            String originalName = file.getOriginalFilename();
            String ext = (originalName != null && originalName.contains("."))
                ? originalName.substring(originalName.lastIndexOf(".")) : "";
            String uniqueName = System.currentTimeMillis() + ext;
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, uploadPath.resolve(uniqueName), StandardCopyOption.REPLACE_EXISTING);
            }
            return ResponseEntity.ok("/uploads/" + uniqueName);
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/uploads/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Path file = Paths.get(uploadDir).resolve(filename);
            Resource resource = new UrlResource(file.toUri());
            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                    .contentType(MediaType.IMAGE_JPEG)
                    .body(resource);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}

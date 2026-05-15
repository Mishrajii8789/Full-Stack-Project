package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.FoundItem;
import com.fullstack.lostFoundApplication.bean.ItemStatus;
import com.fullstack.lostFoundApplication.bean.LostItem;
import com.fullstack.lostFoundApplication.dao.FoundItemDao;
import com.fullstack.lostFoundApplication.dao.FoundItemRepository;
import com.fullstack.lostFoundApplication.dao.LostItemDao;
import com.fullstack.lostFoundApplication.service.FoundItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lostfound/")
public class FoundItemController {

    @Autowired private FoundItemDao foundItemDao;
    @Autowired private LostItemDao lostItemDao;
    @Autowired private FoundItemService foundService;
    @Autowired private FoundItemRepository foundItemRepository;

    @PostMapping("/found")
    public ResponseEntity<FoundItem> saveFoundItem(@RequestBody FoundItem foundItem) {
        FoundItem saved = foundService.saveFoundItem(foundItem);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/found")
    public List<FoundItem> getAllFoundItems() {
        return foundItemDao.getAllFoundItems();
    }

    @GetMapping("/found/{id}")
    public FoundItem getFoundItemById(@PathVariable String id) {
        return foundItemDao.getFoundItemById(id);
    }

    @DeleteMapping("/found/{id}")
    public void deleteFoundItemById(@PathVariable String id) {
        foundItemDao.deleteFoundItemById(id);
    }

    @PutMapping("/found")
    public void updateFoundItem(@RequestBody FoundItem foundItem) {
        foundItemDao.saveFoundItem(foundItem);
    }

    @GetMapping("/found-id")
    public String generateId() {
        return foundService.generateFoundItemId();
    }

    @GetMapping("/found-user")
    public List<FoundItem> getFoundItemsByUsername() {
        String userId = SecurityContextHolder.getContext().getAuthentication().getName();
        return foundItemDao.getFoundItemsByUsername(userId);
    }

    @GetMapping("/found-match/{id}")
    public List<FoundItem> getMatchingFoundItems(@PathVariable String id) {
        LostItem lostItem = lostItemDao.getLostItemById(id);
        return foundItemRepository.findByItemNameExcludingUser(
            lostItem.getLostItemName(), lostItem.getUsername());
    }

    @GetMapping("/found-id/{id}")
    public List<FoundItem> getFoundItemsByLostItem(@PathVariable String id) {
        LostItem lostItem = lostItemDao.getLostItemById(id);
        return foundService.collectFoundItems(lostItem).stream()
            .map(dto -> foundItemDao.getFoundItemById(dto.getFoundItemId()))
            .toList();
    }

    // Update item lifecycle status
    @PutMapping("/found/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        try {
            ItemStatus newStatus = ItemStatus.valueOf(body.get("status"));
            FoundItem item = foundItemDao.getFoundItemById(id);
            boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            if (!isAdmin && !item.getUsername().equals(auth.getName())) {
                return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
            }
            foundItemRepository.updateItemStatus(id, newStatus);
            return ResponseEntity.ok(Map.of("message", "Status updated to " + newStatus));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status value"));
        }
    }

    // Legacy claim endpoint — kept for backward compatibility
    @PutMapping("/found/claim/{id}")
    public ResponseEntity<String> claimFoundItem(@PathVariable String id) {
        foundItemRepository.updateStatusToClaimed(id);
        return ResponseEntity.ok("Item claimed successfully");
    }
}

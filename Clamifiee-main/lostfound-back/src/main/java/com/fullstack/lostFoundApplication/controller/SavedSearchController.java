package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.Bookmark;
import com.fullstack.lostFoundApplication.bean.SavedSearch;
import com.fullstack.lostFoundApplication.dao.BookmarkRepository;
import com.fullstack.lostFoundApplication.dao.SavedSearchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lostfound")
public class SavedSearchController {

    @Autowired private SavedSearchRepository savedSearchRepo;
    @Autowired private BookmarkRepository bookmarkRepo;

    // ── Saved Searches ────────────────────────────────────────────────────────

    @GetMapping("/saved-searches")
    public List<SavedSearch> getMySavedSearches(Authentication auth) {
        return savedSearchRepo.findByUsernameOrderByCreatedAtDesc(auth.getName());
    }

    @PostMapping("/saved-searches")
    public ResponseEntity<?> saveSearch(@RequestBody SavedSearch search, Authentication auth) {
        search.setUsername(auth.getName());
        if (savedSearchRepo.existsByUsernameAndLabel(auth.getName(), search.getLabel())) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "A saved search with this label already exists."));
        }
        return ResponseEntity.ok(savedSearchRepo.save(search));
    }

    @DeleteMapping("/saved-searches/{id}")
    public ResponseEntity<?> deleteSavedSearch(@PathVariable Long id, Authentication auth) {
        savedSearchRepo.findById(id).ifPresent(s -> {
            if (s.getUsername().equals(auth.getName())) savedSearchRepo.delete(s);
        });
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }

    // ── Bookmarks ─────────────────────────────────────────────────────────────

    @GetMapping("/bookmarks")
    public List<Bookmark> getMyBookmarks(Authentication auth) {
        return bookmarkRepo.findByUsernameOrderByCreatedAtDesc(auth.getName());
    }

    @PostMapping("/bookmarks")
    public ResponseEntity<?> addBookmark(@RequestBody Bookmark bookmark, Authentication auth) {
        bookmark.setUsername(auth.getName());
        // Prevent duplicate bookmarks
        if ("FOUND".equals(bookmark.getItemType()) && bookmark.getFoundItemId() != null) {
            if (bookmarkRepo.existsByUsernameAndFoundItemId(auth.getName(), bookmark.getFoundItemId())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Already bookmarked."));
            }
        } else if ("LOST".equals(bookmark.getItemType()) && bookmark.getLostItemId() != null) {
            if (bookmarkRepo.existsByUsernameAndLostItemId(auth.getName(), bookmark.getLostItemId())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Already bookmarked."));
            }
        }
        return ResponseEntity.ok(bookmarkRepo.save(bookmark));
    }

    @DeleteMapping("/bookmarks/found/{foundItemId}")
    @Transactional
    public ResponseEntity<?> removeFoundBookmark(@PathVariable String foundItemId, Authentication auth) {
        bookmarkRepo.deleteByUsernameAndFoundItemId(auth.getName(), foundItemId);
        return ResponseEntity.ok(Map.of("message", "Bookmark removed"));
    }

    @DeleteMapping("/bookmarks/lost/{lostItemId}")
    @Transactional
    public ResponseEntity<?> removeLostBookmark(@PathVariable String lostItemId, Authentication auth) {
        bookmarkRepo.deleteByUsernameAndLostItemId(auth.getName(), lostItemId);
        return ResponseEntity.ok(Map.of("message", "Bookmark removed"));
    }

    @GetMapping("/bookmarks/check/found/{foundItemId}")
    public Map<String, Boolean> checkFoundBookmark(@PathVariable String foundItemId, Authentication auth) {
        return Map.of("bookmarked",
            bookmarkRepo.existsByUsernameAndFoundItemId(auth.getName(), foundItemId));
    }
}

package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.service.SmartMatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lostfound/match")
public class MatchController {

    @Autowired private SmartMatchService smartMatchService;

    // Top N suggestions for a lost item
    @GetMapping("/suggestions/lost/{lostItemId}")
    public List<SmartMatchService.MatchSuggestionDTO> getSuggestionsForLost(
            @PathVariable String lostItemId,
            @RequestParam(defaultValue = "5") int limit) {
        return smartMatchService.getSuggestionsForLostItem(lostItemId, limit);
    }

    // Top N suggestions for a found item
    @GetMapping("/suggestions/found/{foundItemId}")
    public List<SmartMatchService.MatchSuggestionDTO> getSuggestionsForFound(
            @PathVariable String foundItemId,
            @RequestParam(defaultValue = "5") int limit) {
        return smartMatchService.getSuggestionsForFoundItem(foundItemId, limit);
    }

    // Confirm a match
    @PostMapping("/confirm")
    public ResponseEntity<Map<String, String>> confirmMatch(@RequestBody MatchActionRequest req) {
        smartMatchService.confirmMatch(req.getLostItemId(), req.getFoundItemId());
        return ResponseEntity.ok(Map.of("message", "Match confirmed"));
    }

    // Dismiss a bad suggestion
    @PostMapping("/dismiss")
    public ResponseEntity<Map<String, String>> dismissMatch(
            @RequestBody MatchActionRequest req, Authentication auth) {
        smartMatchService.dismissMatch(req.getLostItemId(), req.getFoundItemId());
        return ResponseEntity.ok(Map.of("message", "Match dismissed"));
    }

    // Manually re-run matching for a lost item
    @PostMapping("/run/lost/{lostItemId}")
    public ResponseEntity<Map<String, String>> rerunForLost(@PathVariable String lostItemId) {
        smartMatchService.runMatchingForLostItem(lostItemId);
        return ResponseEntity.ok(Map.of("message", "Matching complete"));
    }

    public static class MatchActionRequest {
        private String lostItemId;
        private String foundItemId;
        public String getLostItemId() { return lostItemId; }
        public void setLostItemId(String v) { this.lostItemId = v; }
        public String getFoundItemId() { return foundItemId; }
        public void setFoundItemId(String v) { this.foundItemId = v; }
    }
}

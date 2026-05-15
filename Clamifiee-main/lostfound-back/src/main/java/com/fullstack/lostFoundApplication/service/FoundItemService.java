package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.FoundItem;
import com.fullstack.lostFoundApplication.bean.FoundItemDTO;
import com.fullstack.lostFoundApplication.bean.LostItem;
import com.fullstack.lostFoundApplication.dao.FoundItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class FoundItemService {

    @Autowired
    private FoundItemRepository repository;

    @Autowired
    @Lazy
    private SmartMatchService smartMatchService;

    public String generateFoundItemId() {
        String id = repository.getLastId();
        if (id == null) return "F100001";
        return "F" + (Integer.parseInt(id.substring(1)) + 1);
    }

    public FoundItem saveFoundItem(FoundItem foundItem) {
        FoundItem saved = repository.save(foundItem);

        // Trigger smart matching after save
        try {
            smartMatchService.runMatchingForFoundItem(saved.getFoundItemId());
        } catch (Exception e) {
            System.err.println("Smart matching failed for " + saved.getFoundItemId() + ": " + e.getMessage());
        }
        return saved;
    }

    public List<FoundItemDTO> collectFoundItems(LostItem lostItem) {
        Map<String, FoundItemDTO> merged = new LinkedHashMap<>();
        searchByKeyword(lostItem.getLostItemName()).forEach(f -> merged.put(f.getFoundItemId(), new FoundItemDTO(f)));
        searchByKeyword(lostItem.getCategory()).forEach(f -> merged.put(f.getFoundItemId(), new FoundItemDTO(f)));
        searchByKeyword(lostItem.getColor()).forEach(f -> merged.put(f.getFoundItemId(), new FoundItemDTO(f)));
        return new ArrayList<>(merged.values());
    }

    private List<FoundItem> searchByKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) return Collections.emptyList();
        List<FoundItem> results = new ArrayList<>(repository.searchByKeyword(keyword));
        repository.fuzzySearchBySoundex(keyword).forEach(f -> {
            if (results.stream().noneMatch(r -> r.getFoundItemId().equals(f.getFoundItemId()))) {
                results.add(f);
            }
        });
        return results;
    }
}

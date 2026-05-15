package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.LostItem;
import com.fullstack.lostFoundApplication.dao.LostItemDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

@Service
public class LostItemService {

    @Autowired
    private LostItemDao lostItemDao;

    @Autowired
    @Lazy
    private SmartMatchService smartMatchService;

    public String generateLostItemId() {
        String id = lostItemDao.getLastId();
        if (id == null) return "L100001";
        return "L" + (Integer.parseInt(id.substring(1)) + 1);
    }

    public LostItem saveLostItem(LostItem lostItem) {
        if (lostItem.getLostItemId() == null || lostItem.getLostItemId().isEmpty()) {
            lostItem.setLostItemId(generateLostItemId());
        }
        if (lostItem.getStatus() == null) lostItem.setStatus(false);
        LostItem saved = lostItemDao.saveLostItem(lostItem);

        // Trigger smart matching asynchronously after save
        try {
            smartMatchService.runMatchingForLostItem(saved.getLostItemId());
        } catch (Exception e) {
            System.err.println("Smart matching failed for " + saved.getLostItemId() + ": " + e.getMessage());
        }
        return saved;
    }
}

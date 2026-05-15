package com.fullstack.lostFoundApplication.dao;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;

import com.fullstack.lostFoundApplication.bean.LostItem;

@Service
@Repository
public class LostItemDaoImpl implements LostItemDao {

    @Autowired
    private LostItemRepository repository;

    @Override
    public LostItem saveLostItem(LostItem lostItem) {
        // imagePath, status, etc. should already be set on lostItem
        return repository.save(lostItem);
    }

    @Override
    public List<LostItem> getAllLostItems() {
        return repository.findAll();
    }

    @Override
    public LostItem getLostItemById(String lostItemId) {
        return repository.findById(lostItemId)
                .orElseThrow(() -> new RuntimeException("Lost item not found with id: " + lostItemId));
    }

    @Override
    public void deleteLostItemById(String lostItemId) {
        repository.deleteById(lostItemId);
    }

    @Override
    public String getLastId() {
        return repository.getLastId();
    }

    @Override
    public List<LostItem> getLostItemsByUsername(String username) {
        return repository.getLostItemsByUsername(username);
    }
}

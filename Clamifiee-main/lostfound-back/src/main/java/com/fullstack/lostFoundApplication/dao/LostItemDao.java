package com.fullstack.lostFoundApplication.dao;

import java.util.List;

import com.fullstack.lostFoundApplication.bean.LostItem;
public interface LostItemDao {
    public LostItem saveLostItem(LostItem lostItem);
    public List<LostItem> getAllLostItems();
    public LostItem getLostItemById(String lostItemId);
    public void deleteLostItemById(String lostItemId);
    public String getLastId();
    public List<LostItem> getLostItemsByUsername(String username);
}

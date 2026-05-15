package com.fullstack.lostFoundApplication.dao;

import java.util.List;

import com.fullstack.lostFoundApplication.bean.MatchItem;

public interface MatchItemDao {
	public void saveMatchItem(MatchItem matchItem);
	public List<MatchItem> getAllMatchItems();
	
}
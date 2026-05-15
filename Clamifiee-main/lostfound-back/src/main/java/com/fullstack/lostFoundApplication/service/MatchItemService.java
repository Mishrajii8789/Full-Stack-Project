package com.fullstack.lostFoundApplication.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.fullstack.lostFoundApplication.bean.FoundItem;
import com.fullstack.lostFoundApplication.bean.LostItem;
import com.fullstack.lostFoundApplication.bean.MatchItemDTO;
import com.fullstack.lostFoundApplication.dao.FoundItemDao;
import com.fullstack.lostFoundApplication.dao.LostItemDao;

@Service
public class MatchItemService {
	
	@Autowired
	private LostItemDao lostItemDao;
	
	@Autowired
	private FoundItemDao foundItemDao;
	
	public void updateLostFoundItems(MatchItemDTO matchItemDTO) {
		String lostItemId = matchItemDTO.getLostItemId();
		String foundItemId = matchItemDTO.getFoundItemId();
		LostItem lostItem = lostItemDao.getLostItemById(lostItemId);
		FoundItem foundItem = foundItemDao.getFoundItemById(foundItemId);
		lostItem.setStatus(true);
		foundItem.setStatus(true);
		lostItemDao.saveLostItem(lostItem);
		foundItemDao.saveFoundItem(foundItem);	
	}
}

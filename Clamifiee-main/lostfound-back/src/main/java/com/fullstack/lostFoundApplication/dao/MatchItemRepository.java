package com.fullstack.lostFoundApplication.dao;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fullstack.lostFoundApplication.bean.MatchItem;
import com.fullstack.lostFoundApplication.bean.MatchItemId;

public interface MatchItemRepository extends JpaRepository<MatchItem, MatchItemId> {

}
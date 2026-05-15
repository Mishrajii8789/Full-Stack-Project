package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.ItemStatus;
import com.fullstack.lostFoundApplication.bean.LostItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.transaction.Transactional;

import java.util.List;

public interface LostItemRepository extends JpaRepository<LostItem, String> {

    @Query("SELECT max(lostItemId) FROM LostItem")
    String getLastId();

    @Query("SELECT a FROM LostItem a WHERE a.username = ?1")
    List<LostItem> getLostItemsByUsername(String username);

    @Modifying
    @Transactional
    @Query("UPDATE LostItem l SET l.itemStatus = :status WHERE l.lostItemId = :id")
    void updateItemStatus(@Param("id") String id, @Param("status") ItemStatus status);

    @Query("SELECT l FROM LostItem l WHERE l.itemStatus IN ('REPORTED', 'POTENTIAL_MATCH')")
    List<LostItem> findAllMatchable();

    @Query("SELECT l FROM LostItem l WHERE l.itemStatus = 'REPORTED' AND l.username <> :username")
    List<LostItem> findAllActiveExcludingUser(@Param("username") String username);
}

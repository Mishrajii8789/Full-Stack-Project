package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.FoundItem;
import com.fullstack.lostFoundApplication.bean.ItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.transaction.Transactional;

import java.util.List;

public interface FoundItemRepository extends JpaRepository<FoundItem, String> {

    @Query("SELECT max(f.foundItemId) FROM FoundItem f")
    String getLastId();

    @Query("SELECT f FROM FoundItem f WHERE f.username = ?1")
    List<FoundItem> getFoundItemsByUsername(String username);

    @Query("SELECT f FROM FoundItem f WHERE f.status = false AND (" +
           "LOWER(f.foundItemName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.color) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.brand) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.location) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.category) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<FoundItem> searchByKeyword(@Param("keyword") String keyword);

    @Query(value = "SELECT * FROM found_item WHERE status = false AND (" +
           "SOUNDEX(found_item_name) = SOUNDEX(:keyword) OR " +
           "SOUNDEX(color) = SOUNDEX(:keyword) OR " +
           "SOUNDEX(brand) = SOUNDEX(:keyword) OR " +
           "SOUNDEX(location) = SOUNDEX(:keyword) OR " +
           "SOUNDEX(category) = SOUNDEX(:keyword))", nativeQuery = true)
    List<FoundItem> fuzzySearchBySoundex(@Param("keyword") String keyword);

    @Query("SELECT f FROM FoundItem f WHERE f.status = false AND f.username <> :username AND LOWER(f.foundItemName) LIKE LOWER(CONCAT('%', :itemName, '%'))")
    List<FoundItem> findByItemNameExcludingUser(@Param("itemName") String itemName, @Param("username") String username);

    @Modifying
    @Transactional
    @Query("UPDATE FoundItem f SET f.status = true WHERE f.foundItemId = :id")
    void updateStatusToClaimed(@Param("id") String id);

    @Modifying
    @Transactional
    @Query("UPDATE FoundItem f SET f.itemStatus = :status WHERE f.foundItemId = :id")
    void updateItemStatus(@Param("id") String id, @Param("status") ItemStatus status);

    // For smart matching — get all active found items excluding the finder's own
    @Query("SELECT f FROM FoundItem f WHERE f.itemStatus IN ('REPORTED', 'POTENTIAL_MATCH') AND f.username <> :username")
    List<FoundItem> findAllActiveExcludingUser(@Param("username") String username);

    @Query("SELECT f FROM FoundItem f WHERE f.itemStatus IN ('REPORTED', 'POTENTIAL_MATCH')")
    List<FoundItem> findAllMatchable();
}

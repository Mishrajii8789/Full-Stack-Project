package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.ItemMatch;
import com.fullstack.lostFoundApplication.bean.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ItemMatchRepository extends JpaRepository<ItemMatch, Long> {

    @Query("SELECT m FROM ItemMatch m WHERE m.lostItemId = :lostItemId AND m.matchStatus = 'SUGGESTED' ORDER BY m.matchScore DESC")
    List<ItemMatch> findTopByLostItemId(@Param("lostItemId") String lostItemId);

    @Query("SELECT m FROM ItemMatch m WHERE m.foundItemId = :foundItemId AND m.matchStatus = 'SUGGESTED' ORDER BY m.matchScore DESC")
    List<ItemMatch> findTopByFoundItemId(@Param("foundItemId") String foundItemId);

    Optional<ItemMatch> findByLostItemIdAndFoundItemId(String lostItemId, String foundItemId);

    List<ItemMatch> findByLostItemIdAndMatchStatus(String lostItemId, MatchStatus status);

    void deleteByLostItemIdOrFoundItemId(String lostItemId, String foundItemId);
}

package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUsernameOrderByCreatedAtDesc(String username);
    Optional<Bookmark> findByUsernameAndFoundItemId(String username, String foundItemId);
    Optional<Bookmark> findByUsernameAndLostItemId(String username, String lostItemId);
    boolean existsByUsernameAndFoundItemId(String username, String foundItemId);
    boolean existsByUsernameAndLostItemId(String username, String lostItemId);
    void deleteByUsernameAndFoundItemId(String username, String foundItemId);
    void deleteByUsernameAndLostItemId(String username, String lostItemId);
}

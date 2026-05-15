package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.SavedSearch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavedSearchRepository extends JpaRepository<SavedSearch, Long> {
    List<SavedSearch> findByUsernameOrderByCreatedAtDesc(String username);
    boolean existsByUsernameAndLabel(String username, String label);
}

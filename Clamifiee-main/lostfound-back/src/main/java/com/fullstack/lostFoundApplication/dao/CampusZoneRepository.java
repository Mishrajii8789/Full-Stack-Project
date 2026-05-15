package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.CampusZone;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CampusZoneRepository extends JpaRepository<CampusZone, Long> {
    Optional<CampusZone> findByZoneCode(String zoneCode);
    boolean existsByZoneCode(String zoneCode);
}

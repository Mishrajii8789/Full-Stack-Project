package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "campus_zone")
public class CampusZone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String zoneName;

    @Column(unique = true, nullable = false)
    private String zoneCode;

    // Comma-separated zone codes of adjacent zones e.g. "LIB,CSB"
    private String adjacentZoneCodes;

    private String building;
    private String description;

    public CampusZone() {}

    public CampusZone(String zoneName, String zoneCode, String building,
                      String adjacentZoneCodes, String description) {
        this.zoneName = zoneName;
        this.zoneCode = zoneCode;
        this.building = building;
        this.adjacentZoneCodes = adjacentZoneCodes;
        this.description = description;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getZoneName() { return zoneName; }
    public void setZoneName(String zoneName) { this.zoneName = zoneName; }

    public String getZoneCode() { return zoneCode; }
    public void setZoneCode(String zoneCode) { this.zoneCode = zoneCode; }

    public String getAdjacentZoneCodes() { return adjacentZoneCodes; }
    public void setAdjacentZoneCodes(String adjacentZoneCodes) { this.adjacentZoneCodes = adjacentZoneCodes; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    // Helper: returns list of adjacent zone codes
    public List<String> getAdjacentZoneCodeList() {
        List<String> list = new ArrayList<>();
        if (adjacentZoneCodes != null && !adjacentZoneCodes.isBlank()) {
            for (String code : adjacentZoneCodes.split(",")) {
                list.add(code.trim());
            }
        }
        return list;
    }
}

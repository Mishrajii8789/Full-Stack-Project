package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "item_match")
public class ItemMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String lostItemId;

    @Column(nullable = false)
    private String foundItemId;

    @Column(nullable = false)
    private int matchScore;       // 0–100 overall

    private int categoryScore;    // 0–30
    private int colorScore;       // 0–20
    private int keywordScore;     // 0–25
    private int locationScore;    // 0–15
    private int dateScore;        // 0–10

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MatchStatus matchStatus = MatchStatus.SUGGESTED;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public ItemMatch() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLostItemId() { return lostItemId; }
    public void setLostItemId(String lostItemId) { this.lostItemId = lostItemId; }

    public String getFoundItemId() { return foundItemId; }
    public void setFoundItemId(String foundItemId) { this.foundItemId = foundItemId; }

    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }

    public int getCategoryScore() { return categoryScore; }
    public void setCategoryScore(int categoryScore) { this.categoryScore = categoryScore; }

    public int getColorScore() { return colorScore; }
    public void setColorScore(int colorScore) { this.colorScore = colorScore; }

    public int getKeywordScore() { return keywordScore; }
    public void setKeywordScore(int keywordScore) { this.keywordScore = keywordScore; }

    public int getLocationScore() { return locationScore; }
    public void setLocationScore(int locationScore) { this.locationScore = locationScore; }

    public int getDateScore() { return dateScore; }
    public void setDateScore(int dateScore) { this.dateScore = dateScore; }

    public MatchStatus getMatchStatus() { return matchStatus; }
    public void setMatchStatus(MatchStatus matchStatus) { this.matchStatus = matchStatus; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

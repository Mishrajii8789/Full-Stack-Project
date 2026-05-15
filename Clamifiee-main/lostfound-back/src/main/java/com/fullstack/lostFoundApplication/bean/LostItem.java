package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lost_item")
public class LostItem {

    @Id
    private String lostItemId;
    private String lostItemName;
    private String color;
    private String brand;
    private String category;
    private String location;
    private String username;
    private String lostDate;
    private String imagePath;

    @Column(length = 1000)
    private String description;

    // Replaces Boolean status — full lifecycle
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ItemStatus itemStatus = ItemStatus.REPORTED;

    // Keep old Boolean status field for backward compatibility with existing queries
    private Boolean status = false;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "lost_item_zones",
        joinColumns = @JoinColumn(name = "lost_item_id"),
        inverseJoinColumns = @JoinColumn(name = "zone_id")
    )
    private List<CampusZone> zones = new ArrayList<>();

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public LostItem() {}

    public LostItem(String lostItemId, String lostItemName, String color, String brand,
                    String category, String location, String username,
                    String lostDate, Boolean status, String imagePath) {
        this.lostItemId = lostItemId;
        this.lostItemName = lostItemName;
        this.color = color;
        this.brand = brand;
        this.category = category;
        this.location = location;
        this.username = username;
        this.lostDate = lostDate;
        this.status = status;
        this.itemStatus = ItemStatus.REPORTED;
        this.imagePath = imagePath;
    }

    public String getLostItemId() { return lostItemId; }
    public void setLostItemId(String lostItemId) { this.lostItemId = lostItemId; }

    public String getLostItemName() { return lostItemName; }
    public void setLostItemName(String lostItemName) { this.lostItemName = lostItemName; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getLostDate() { return lostDate; }
    public void setLostDate(String lostDate) { this.lostDate = lostDate; }

    public Boolean getStatus() { return status; }
    public void setStatus(Boolean status) { this.status = status; }

    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public ItemStatus getItemStatus() { return itemStatus; }
    public void setItemStatus(ItemStatus itemStatus) {
        this.itemStatus = itemStatus;
        // keep legacy boolean in sync
        this.status = (itemStatus == ItemStatus.RETURNED || itemStatus == ItemStatus.CLOSED);
    }

    public List<CampusZone> getZones() { return zones; }
    public void setZones(List<CampusZone> zones) { this.zones = zones; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

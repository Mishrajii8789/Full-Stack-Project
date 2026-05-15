package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.transaction.Transactional;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientUsernameOrderByCreatedAtDesc(String username);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.recipientUsername = :username AND n.isRead = false")
    long countUnreadByUsername(@Param("username") String username);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.id = :id AND n.recipientUsername = :username")
    void markAsRead(@Param("id") Long id, @Param("username") String username);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.recipientUsername = :username")
    void markAllAsRead(@Param("username") String username);
}

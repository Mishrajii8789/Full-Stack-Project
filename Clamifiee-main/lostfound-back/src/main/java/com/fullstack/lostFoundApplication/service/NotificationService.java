package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.Notification;
import com.fullstack.lostFoundApplication.bean.NotificationType;
import com.fullstack.lostFoundApplication.dao.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public Notification send(String recipientUsername, NotificationType type,
                             String message, String relatedItemId, String relatedClaimId) {
        Notification n = new Notification();
        n.setRecipientUsername(recipientUsername);
        n.setType(type);
        n.setMessage(message);
        n.setRelatedItemId(relatedItemId);
        n.setRelatedClaimId(relatedClaimId);
        n = notificationRepository.save(n);

        // Push via WebSocket to the user's personal topic
        messagingTemplate.convertAndSend(
            "/topic/notifications." + recipientUsername,
            Map.of(
                "id", n.getId(),
                "type", type.name(),
                "message", message,
                "relatedItemId", relatedItemId != null ? relatedItemId : "",
                "relatedClaimId", relatedClaimId != null ? relatedClaimId : "",
                "createdAt", n.getCreatedAt().toString()
            )
        );
        return n;
    }

    public List<Notification> getForUser(String username) {
        return notificationRepository.findByRecipientUsernameOrderByCreatedAtDesc(username);
    }

    public long getUnreadCount(String username) {
        return notificationRepository.countUnreadByUsername(username);
    }

    public void markRead(Long id, String username) {
        notificationRepository.markAsRead(id, username);
    }

    public void markAllRead(String username) {
        notificationRepository.markAllAsRead(username);
    }
}

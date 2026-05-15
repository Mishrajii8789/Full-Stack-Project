package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.ChatMessage;
import com.fullstack.lostFoundApplication.bean.ChatMessage.MessageStatus;
import com.fullstack.lostFoundApplication.bean.ChatMessage.MessageType;
import com.fullstack.lostFoundApplication.bean.NotificationType;
import com.fullstack.lostFoundApplication.dao.ChatMessageRepository;
import com.fullstack.lostFoundApplication.dao.LostfoundUserRepository;
import com.fullstack.lostFoundApplication.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentSkipListSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/lostfound")
public class ChatController {

    @Autowired private SimpMessagingTemplate messagingTemplate;
    @Autowired private ChatMessageRepository chatMessageRepository;
    @Autowired private LostfoundUserRepository userRepository;
    @Autowired private NotificationService notificationService;

    private final Set<String> onlineUsers = new ConcurrentSkipListSet<>();
    private final Map<String, String> sessionIdToUser = new ConcurrentHashMap<>();

    private static final Pattern MENTION_PATTERN = Pattern.compile("@(\\w+)");

    // ── REST: online users ────────────────────────────────────────────────────

    @GetMapping("/online-users")
    public Set<String> getOnlineUsers() {
        return onlineUsers;
    }

    // ── REST: chat history ────────────────────────────────────────────────────

    @GetMapping("/conversations/{conversationId}/history")
    public List<ChatMessage> getHistory(@PathVariable String conversationId) {
        return chatMessageRepository
            .findByConversationIdOrderByTimestampAsc(conversationId);
    }

    // ── REST: all users for @mention suggestions ──────────────────────────────

    @GetMapping("/users/all-usernames")
    public List<String> getAllUsernames() {
        return userRepository.findAll()
            .stream()
            .map(u -> u.getUsername())
            .collect(Collectors.toList());
    }

    // ── WebSocket: register presence ─────────────────────────────────────────

    @MessageMapping("/register")
    public void register(ChatMessage message, StompHeaderAccessor headerAccessor) {
        String sessionId = headerAccessor.getSessionId();
        String username  = message.getSender();
        if (username != null && !username.trim().isEmpty()) {
            onlineUsers.add(username);
            sessionIdToUser.put(sessionId, username);
            broadcastUserList();
        }
    }

    // ── WebSocket: send message ───────────────────────────────────────────────

    @MessageMapping("/conversations/{conversationId}/send")
    public void sendMessage(@DestinationVariable String conversationId,
                            ChatMessage message) {

        if (message.getId() == null || message.getId().isEmpty())
            message.setId(UUID.randomUUID().toString());

        message.setConversationId(conversationId);
        if (message.getType() == null)      message.setType(MessageType.TEXT);
        if (message.getTimestamp() == 0L)   message.setTimestamp(System.currentTimeMillis());
        if (message.getStatus() == null)    message.setStatus(MessageStatus.SENT);

        // ── @mention processing ───────────────────────────────────────────────
        if (message.getType() == MessageType.TEXT && message.getContent() != null) {
            List<String> mentions = extractMentions(message.getContent());
            if (!mentions.isEmpty()) {
                // Only keep mentions of real users, exclude self-mentions
                List<String> validMentions = mentions.stream()
                    .filter(m -> !m.equalsIgnoreCase(message.getSender()))
                    .filter(m -> userRepository.existsById(m))
                    .distinct()
                    .collect(Collectors.toList());

                if (!validMentions.isEmpty()) {
                    message.setMentionedUsers(String.join(",", validMentions));

                    // Notify each mentioned user via WebSocket + DB notification
                    String preview = truncate(message.getContent(), 60);
                    for (String mentioned : validMentions) {
                        notificationService.send(
                            mentioned,
                            NotificationType.MENTION,
                            message.getSender() + " mentioned you: \"" + preview + "\"",
                            null, null
                        );
                    }
                }
            }
        }

        // Persist message (skip TYPING / READ_RECEIPT events)
        if (message.getType() == MessageType.TEXT) {
            chatMessageRepository.save(message);
        }

        messagingTemplate.convertAndSend(
            "/topic/conversations." + conversationId, message);
    }

    // ── WebSocket: typing indicator ───────────────────────────────────────────

    @MessageMapping("/conversations/{conversationId}/typing")
    public void typing(@DestinationVariable String conversationId,
                       ChatMessage typingMessage) {
        typingMessage.setConversationId(conversationId);
        typingMessage.setType(MessageType.TYPING);
        typingMessage.setTimestamp(System.currentTimeMillis());
        messagingTemplate.convertAndSend(
            "/topic/conversations." + conversationId + ".typing", typingMessage);
    }

    // ── WebSocket: read receipt ───────────────────────────────────────────────

    @MessageMapping("/conversations/{conversationId}/read")
    public void read(@DestinationVariable String conversationId,
                     ChatMessage readMessage) {
        readMessage.setConversationId(conversationId);
        readMessage.setType(MessageType.READ_RECEIPT);
        readMessage.setStatus(MessageStatus.READ);
        readMessage.setTimestamp(System.currentTimeMillis());
        messagingTemplate.convertAndSend(
            "/topic/conversations." + conversationId + ".read", readMessage);
    }

    // ── Presence cleanup ──────────────────────────────────────────────────────

    public void removeUser(String sessionId) {
        String username = sessionIdToUser.remove(sessionId);
        if (username != null) {
            onlineUsers.remove(username);
            broadcastUserList();
        }
    }

    private void broadcastUserList() {
        messagingTemplate.convertAndSend("/topic/users", onlineUsers);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private List<String> extractMentions(String content) {
        List<String> mentions = new ArrayList<>();
        Matcher m = MENTION_PATTERN.matcher(content);
        while (m.find()) mentions.add(m.group(1));
        return mentions;
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}

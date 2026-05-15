package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "chat_message")
public class ChatMessage {

    public enum MessageType  { TEXT, IMAGE, SYSTEM, TYPING, READ_RECEIPT }
    public enum MessageStatus { SENT, DELIVERED, READ }

    @Id
    private String id;

    private String conversationId;

    @Enumerated(EnumType.STRING)
    private MessageType type;

    private String sender;
    private String receiver;

    @Column(length = 2000)
    private String content;

    private long timestamp;

    @Enumerated(EnumType.STRING)
    private MessageStatus status;

    // Comma-separated usernames mentioned in this message e.g. "Tulip,Jasmine"
    private String mentionedUsers;

    public ChatMessage() {}

    public ChatMessage(String id, String conversationId, MessageType type,
                       String sender, String receiver, String content,
                       long timestamp, MessageStatus status) {
        this.id = id;
        this.conversationId = conversationId;
        this.type = type;
        this.sender = sender;
        this.receiver = receiver;
        this.content = content;
        this.timestamp = timestamp;
        this.status = status;
    }

    public List<String> getMentionedUserList() {
        if (mentionedUsers == null || mentionedUsers.isBlank()) return List.of();
        return Arrays.asList(mentionedUsers.split(","));
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }

    public MessageType getType() { return type; }
    public void setType(MessageType type) { this.type = type; }

    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }

    public String getReceiver() { return receiver; }
    public void setReceiver(String receiver) { this.receiver = receiver; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }

    public MessageStatus getStatus() { return status; }
    public void setStatus(MessageStatus status) { this.status = status; }

    public String getMentionedUsers() { return mentionedUsers; }
    public void setMentionedUsers(String mentionedUsers) { this.mentionedUsers = mentionedUsers; }
}

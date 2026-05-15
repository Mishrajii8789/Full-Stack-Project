package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {

    List<ChatMessage> findByConversationIdOrderByTimestampAsc(String conversationId);

    @Query("SELECT m FROM ChatMessage m WHERE m.mentionedUsers LIKE %:username%")
    List<ChatMessage> findMentionsForUser(@Param("username") String username);
}

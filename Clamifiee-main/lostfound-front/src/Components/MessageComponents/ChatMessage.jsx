import React, { useState, useEffect, useRef, useCallback } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { getUserDetails } from "../../Services/LoginService";
import { getChatHistory, getAllUsernames } from "../../Services/ChatService";
import "./ChatMessage.css";
import { useNavigate } from "react-router-dom";
import EmojiPicker from "emoji-picker-react";
import { WS_URL } from "../../config";

let stompClient = null;
let typingTimeoutId = null;
const CONVERSATION_ID = "general";

/* ── Renders message text with @mention highlights ── */
function MessageContent({ content, currentUser }) {
  if (!content) return null;
  return (
    <span>
      {content.split(/(@\w+)/g).map((part, i) => {
        if (/^@\w+$/.test(part)) {
          const isMe = part.slice(1) === currentUser;
          return (
            <span key={i} className={`cm-mention ${isMe ? "cm-mention--me" : ""}`}>
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

/* ── Skeleton bubbles while history loads ── */
function ChatSkeleton() {
  return (
    <div className="cm-skeleton">
      {[120, 200, 160, 240, 100].map((w, i) => (
        <div key={i} className={`cm-skeleton-row ${i % 2 === 0 ? "cm-skeleton-row--left" : "cm-skeleton-row--right"}`}>
          {i % 2 === 0 && <div className="cm-skeleton-avatar" />}
          <div className="cm-skeleton-bubble" style={{ width: w }} />
        </div>
      ))}
    </div>
  );
}

/* ── Avatar circle ── */
function Avatar({ name, size = 32 }) {
  const colors = ["#6c47ff","#10b981","#f59e0b","#3b82f6","#ef4444","#8b5cf6","#ec4899"];
  const color  = colors[name?.charCodeAt(0) % colors.length] || "#6c47ff";
  return (
    <div className="cm-avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.4 }}>
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

export default function ChatMessage() {
  const navigate = useNavigate();

  const [connected, setConnected]         = useState(false);
  const [username, setUsername]           = useState("");
  const [messages, setMessages]           = useState([]);
  const [input, setInput]                 = useState("");
  const [users, setUsers]                 = useState([]);
  const [allUsers, setAllUsers]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [typingUser, setTypingUser]       = useState(null);
  const [showEmoji, setShowEmoji]         = useState(false);
  const [sidebarOpen, setSidebarOpen]     = useState(false);

  // @mention
  const [mentionSuggestions, setMentionSuggestions] = useState([]);
  const [showMentions, setShowMentions]             = useState(false);
  const [mentionIndex, setMentionIndex]             = useState(0);

  const inputRef       = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  useEffect(() => {
    getAllUsernames().then(r => setAllUsers(r.data || [])).catch(() => {});
  }, []);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await getChatHistory(CONVERSATION_ID);
      setMessages(res.data || []);
    } catch {}
    finally { setHistoryLoading(false); }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const stored = localStorage.getItem("username");
        if (stored) { setUsername(stored); connect(stored); setLoading(false); return; }
        const res  = await getUserDetails();
        const name = res.data?.username || res.data?.name || res.data;
        setUsername(name);
        localStorage.setItem("username", name);
        connect(name);
      } catch {
        const fb = localStorage.getItem("username") || "Guest";
        setUsername(fb); connect(fb);
      } finally { setLoading(false); }
    };
    init();
    return () => { stompClient?.deactivate(); stompClient = null; clearTimeout(typingTimeoutId); };
  }, []);

  const connect = (name) => {
    if (!name?.trim() || stompClient?.active) return;
    stompClient = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        stompClient.publish({ destination: "/app/register", body: JSON.stringify({ sender: name }) });

        stompClient.subscribe(`/topic/conversations.${CONVERSATION_ID}`, payload => {
          try {
            const msg = JSON.parse(payload.body);
            if (!msg.type || msg.type === "TEXT") {
              setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
            }
          } catch {}
        });

        stompClient.subscribe(`/topic/conversations.${CONVERSATION_ID}.typing`, payload => {
          try {
            const ev = JSON.parse(payload.body);
            if (ev.sender === name) return;
            setTypingUser(ev.sender);
            clearTimeout(typingTimeoutId);
            typingTimeoutId = setTimeout(() => setTypingUser(null), 2000);
          } catch {}
        });

        stompClient.subscribe("/topic/users", payload => {
          try { setUsers(JSON.parse(payload.body)); } catch {}
        });

        loadHistory();
      },
      onStompError: () => setConnected(false),
      onDisconnect: () => setConnected(false),
    });
    stompClient.activate();
  };

  /* ── @mention ── */
  const handleInputChange = e => {
    const val    = e.target.value;
    setInput(val);
    const cursor = e.target.selectionStart;
    const match  = val.slice(0, cursor).match(/@(\w*)$/);
    if (match) {
      const q        = match[1].toLowerCase();
      const filtered = allUsers.filter(u => u.toLowerCase().includes(q) && u !== username);
      setMentionSuggestions(filtered);
      setShowMentions(filtered.length > 0);
      setMentionIndex(0);
    } else {
      setShowMentions(false);
    }
    if (stompClient?.connected) {
      stompClient.publish({
        destination: `/app/conversations/${CONVERSATION_ID}/typing`,
        body: JSON.stringify({ sender: username, type: "TYPING" }),
      });
    }
  };

  const insertMention = user => {
    const cursor = inputRef.current?.selectionStart ?? input.length;
    const before = input.slice(0, cursor).replace(/@\w*$/, "");
    setInput(`${before}@${user} ${input.slice(cursor)}`);
    setShowMentions(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleKeyDown = e => {
    if (showMentions) {
      if (e.key === "ArrowDown")  { e.preventDefault(); setMentionIndex(i => Math.min(i + 1, mentionSuggestions.length - 1)); return; }
      if (e.key === "ArrowUp")    { e.preventDefault(); setMentionIndex(i => Math.max(i - 1, 0)); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insertMention(mentionSuggestions[mentionIndex]); return; }
      if (e.key === "Escape")     { setShowMentions(false); return; }
    }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const sendMessage = () => {
    if (!stompClient?.connected || !input.trim()) return;
    stompClient.publish({
      destination: `/app/conversations/${CONVERSATION_ID}/send`,
      body: JSON.stringify({ sender: username, content: input, type: "TEXT" }),
    });
    setInput(""); setShowMentions(false); setShowEmoji(false);
  };

  const handleEmojiClick = data => {
    setInput(p => p + data.emoji);
    inputRef.current?.focus();
  };

  const formatTime = ts => {
    if (!ts) return "";
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const goBack = () => {
    const role = localStorage.getItem("role");
    navigate(role?.toLowerCase() === "admin" ? "/AdminMenu" : "/StudentMenu");
  };

  /* ── Loading screen ── */
  if (loading) return (
    <div className="cm-fullscreen-loader">
      <div className="cm-spinner" />
      <p>Connecting to chat…</p>
    </div>
  );

  /* ── Connecting screen ── */
  if (!connected) return (
    <div className="cm-fullscreen-loader">
      <div className="cm-spinner" />
      <p>Establishing connection…</p>
    </div>
  );

  return (
    <div className="cm-root">
      {/* ── Sidebar overlay on mobile ── */}
      {sidebarOpen && <div className="cm-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* ── Sidebar ── */}
      <aside className={`cm-sidebar ${sidebarOpen ? "cm-sidebar--open" : ""}`}>
        <div className="cm-sidebar-header">
          <span className="cm-sidebar-title">Online</span>
          <span className="cm-online-count">{users.length}</span>
        </div>
        <div className="cm-user-list">
          {users.length === 0 ? (
            <div className="cm-no-users">No one else online</div>
          ) : (
            users.map((u, i) => (
              <div key={i} className={`cm-user-row ${u === username ? "cm-user-row--me" : ""}`}>
                <Avatar name={u} size={32} />
                <div className="cm-user-info">
                  <span className="cm-user-name">{u}</span>
                  {u === username && <span className="cm-you-tag">you</span>}
                </div>
                <span className="cm-online-dot" />
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Chat panel ── */}
      <div className="cm-panel">
        {/* Header */}
        <header className="cm-header">
          <div className="cm-header-left">
            <button className="cm-menu-btn" onClick={() => setSidebarOpen(p => !p)}>☰</button>
            <div className="cm-header-info">
              <span className="cm-header-title">💬 General Chat</span>
              <span className="cm-header-sub">{users.length} online</span>
            </div>
          </div>
          <div className="cm-header-right">
            <div className="cm-header-me">
              <Avatar name={username} size={28} />
              <span className="cm-header-username">@{username}</span>
            </div>
            <button className="cm-back-btn" onClick={goBack}>← Back</button>
          </div>
        </header>

        {/* Messages */}
        <div className="cm-messages">
          {historyLoading ? (
            <ChatSkeleton />
          ) : (
            <>
              {messages.length === 0 && (
                <div className="cm-empty">
                  <div className="cm-empty-icon">💬</div>
                  <p>No messages yet — say hello!</p>
                </div>
              )}

              {messages.map((msg, i) => {
                const isSelf      = msg.sender === username;
                const isMentioned = msg.mentionedUsers?.includes(username);
                const showAvatar  = !isSelf && (i === 0 || messages[i - 1]?.sender !== msg.sender);
                const showName    = !isSelf && showAvatar;

                return (
                  <div key={msg.id || i} className={`cm-msg-group ${isSelf ? "cm-msg-group--self" : "cm-msg-group--other"}`}>
                    {/* Avatar placeholder to keep alignment */}
                    {!isSelf && (
                      <div className="cm-msg-avatar-slot">
                        {showAvatar && <Avatar name={msg.sender} size={30} />}
                      </div>
                    )}

                    <div className="cm-msg-col">
                      {showName && <span className="cm-msg-name">{msg.sender}</span>}
                      <div className={`cm-bubble ${isSelf ? "cm-bubble--self" : "cm-bubble--other"} ${isMentioned ? "cm-bubble--mentioned" : ""}`}>
                        <MessageContent content={msg.content} currentUser={username} />
                        <div className="cm-bubble-meta">
                          <span className="cm-bubble-time">{formatTime(msg.timestamp)}</span>
                          {isSelf && (
                            <span className="cm-bubble-tick">
                              {msg.status === "READ" ? "✓✓" : "✓"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {typingUser && (
            <div className="cm-typing">
              <Avatar name={typingUser} size={24} />
              <div className="cm-typing-bubble">
                <span /><span /><span />
              </div>
              <span className="cm-typing-label">{typingUser} is typing</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="cm-input-wrap">
          {/* @mention dropdown */}
          {showMentions && (
            <div className="cm-mention-dropdown">
              {mentionSuggestions.map((u, i) => (
                <div
                  key={u}
                  className={`cm-mention-option ${i === mentionIndex ? "cm-mention-option--active" : ""}`}
                  onMouseDown={e => { e.preventDefault(); insertMention(u); }}
                >
                  <Avatar name={u} size={26} />
                  <span>@{u}</span>
                </div>
              ))}
            </div>
          )}

          <div className="cm-input-row">
            {/* Emoji */}
            <div className="cm-emoji-wrap">
              <button className="cm-emoji-btn" onClick={() => setShowEmoji(p => !p)}>😀</button>
              {showEmoji && (
                <div className="cm-emoji-popup">
                  <EmojiPicker onEmojiClick={handleEmojiClick} />
                </div>
              )}
            </div>

            <input
              ref={inputRef}
              className="cm-input"
              type="text"
              placeholder="Message… use @ to mention someone"
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
            />

            <button
              className={`cm-send-btn ${input.trim() ? "cm-send-btn--active" : ""}`}
              onClick={sendMessage}
              disabled={!input.trim()}
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

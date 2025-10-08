import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import FuelChart from "../FuelChart";

interface ChartPoint {
    km: number;
    fuel: number;
  }
  
  interface Message {
    role: "user" | "assistant";
    content: string;
    chartData?: ChartPoint[];
  }
  

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>(() => {
    // Try to get sessionId from localStorage
    const stored = localStorage.getItem("sessionId");
    if (stored) return stored;
  
    // If not exist, generate a new one and save it
    const newId = crypto.randomUUID();
    localStorage.setItem("sessionId", newId);
    return newId;
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (userMessage: string) => {
    try {
      setLoading(true);
      
      const response = await fetch('https://f5b98b4dbe67.ngrok-free.app/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          prompt: userMessage,
          ship_type: null,
          total_km: null,
          fuel_type: null,
          session_id: sessionId
        })
      });
     
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const assistantReply = data.message || data.response || "No response from server";
      
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userMessage },
        {
            role: "assistant",
            content: assistantReply,
            ...(data.chart_data && data.chart_data.length > 0
              ? { chartData: data.chart_data }
              : {}),
          },
      ]);
    } catch (error) {
      console.error("Chat API error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userMessage },
        { role: "assistant", content: "Sorry, there was an error connecting to the server. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!input.trim() || loading) return;
    handleSend(input);
    setInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.iconContainer}>
            <Sparkles style={styles.icon} />
          </div>
          <div>
            <h1 style={styles.title}>AI Assistant</h1>
            <p style={styles.subtitle}>Always here to help</p>
          </div>
        </div>
      </div>

      {/* Chat messages */}
      <div style={styles.messagesContainer}>
        <div style={styles.messagesContent}>
          {messages.length === 0 && (
            <div style={styles.emptyState}>
              <div style={styles.emptyIconContainer}>
                <Sparkles style={styles.emptyIcon} />
              </div>
              <h2 style={styles.emptyTitle}>Start a conversation</h2>
              <p style={styles.emptyText}>Ask me anything, I'm here to help!</p>
            </div>
          )}
          
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.messageRow,
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start"
              }}
            >
              <div
                style={msg.role === "user" ? styles.userMessage : styles.assistantMessage}
              >
                <p style={styles.messageText}>{msg.content}</p>
                {msg.chartData && msg.chartData.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <FuelChart chartData={msg.chartData} />
        </div>
      )}
              </div>
            </div>
          ))}
          
          {loading && (
            <div style={styles.messageRow}>
              <div style={styles.loadingMessage}>
                <div style={styles.dotsContainer}>
                  <div style={{...styles.dot, animationDelay: "0ms"}}></div>
                  <div style={{...styles.dot, animationDelay: "150ms"}}></div>
                  <div style={{...styles.dot, animationDelay: "300ms"}}></div>
                </div>
                <span style={styles.loadingText}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input box */}
      <div style={styles.inputContainer}>
        <div style={styles.inputWrapper}>
          <div style={styles.inputBox}>
            <input
              style={styles.input}
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              style={{
                ...styles.button,
                opacity: !input.trim() || loading ? 0.5 : 1,
                cursor: !input.trim() || loading ? "not-allowed" : "pointer"
              }}
            >
              <Send style={styles.buttonIcon} />
              <span>Send</span>
            </button>
          </div>
          <p style={styles.hint}>Press Enter to send</p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
      `}</style>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: "100vw",
  height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 50%, #ddd6fe 100%)",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  },
  header: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid #e5e7eb",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)"
  },
  headerContent: {
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  iconContainer: {
    width: "40px",
    height: "40px",
    background: "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 6px rgba(59, 130, 246, 0.3)"
  },
  icon: {
    width: "20px",
    height: "20px",
    color: "white"
  },
  title: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#111827",
    margin: "0"
  },
  subtitle: {
    fontSize: "12px",
    color: "#6b7280",
    margin: "0"
  },
  messagesContainer: {
    flex: 1,
    overflowY: "auto"
  },
  messagesContent: {
    maxWidth: "896px",
    margin: "0 auto",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  emptyState: {
    textAlign: "center",
    padding: "48px 0"
  },
  emptyIconContainer: {
    width: "64px",
    height: "64px",
    background: "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    boxShadow: "0 4px 6px rgba(59, 130, 246, 0.3)"
  },
  emptyIcon: {
    width: "32px",
    height: "32px",
    color: "white"
  },
  emptyTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#111827",
    margin: "0 0 8px 0"
  },
  emptyText: {
    fontSize: "16px",
    color: "#6b7280",
    margin: "0"
  },
  messageRow: {
    display: "flex",
    animation: "fadeIn 0.3s ease-out"
  },
  userMessage: {
    maxWidth: "75%",
    background: "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)",
    color: "white",
    borderRadius: "16px",
    padding: "12px 20px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)"
  },
  assistantMessage: {
    maxWidth: "75%",
    backgroundColor: "white",
    color: "#111827",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "12px 20px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)"
  },
  messageText: {
    fontSize: "14px",
    lineHeight: "1.6",
    whiteSpace: "pre-wrap",
    margin: "0"
  },
  loadingMessage: {
    backgroundColor: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "12px 20px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  dotsContainer: {
    display: "flex",
    gap: "4px"
  },
  dot: {
    width: "8px",
    height: "8px",
    backgroundColor: "#3b82f6",
    borderRadius: "50%",
    animation: "bounce 1s infinite"
  },
  loadingText: {
    fontSize: "14px",
    color: "#6b7280"
  },
  inputContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    backdropFilter: "blur(10px)",
    borderTop: "1px solid #e5e7eb",
    boxShadow: "0 -1px 3px rgba(0, 0, 0, 0.05)"
  },
  inputWrapper: {
    maxWidth: "896px",
    margin: "0 auto",
    padding: "16px"
  },
  inputBox: {
    display: "flex",
    alignItems: "flex-end",
    gap: "12px",
    backgroundColor: "white",
    border: "2px solid #e5e7eb",
    borderRadius: "16px",
    padding: "12px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)"
  },
  input: {
    flex: 1,
    outline: "none",
    border: "none",
    color: "#111827",
    fontSize: "14px",
    backgroundColor: "transparent",
    fontFamily: "inherit"
  },
  button: {
    padding: "10px 20px",
    background: "linear-gradient(to right, #3b82f6, #6366f1)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 2px 4px rgba(59, 130, 246, 0.3)",
    transition: "all 0.2s"
  },
  buttonIcon: {
    width: "16px",
    height: "16px"
  },
  hint: {
    fontSize: "12px",
    color: "#9ca3af",
    textAlign: "center",
    margin: "8px 0 0 0"
  }
};

export default Chat;
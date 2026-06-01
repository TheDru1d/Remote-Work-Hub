import React, { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuthStore } from "../context/store";
import {
  initSocket,
  joinUserSocket,
  sendMessage as emitMessage,
  emitTyping,
} from "../services/socket";
import { chatService } from "../services/api";

function ChatPage() {
  const { user } = useAuthStore();
  const userId = user?._id || user?.id;
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => {
    try {
      const stored = localStorage.getItem("chat_messages_global");
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  });
  const [typingCount, setTypingCount] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const socket = initSocket();
    if (userId) {
      joinUserSocket(userId);
    }

    const onMessageReceived = (data) => {
      setMessages((prev) => {
        const next = [...prev, data];
        localStorage.setItem("chat_messages_global", JSON.stringify(next));
        return next;
      });
    };

    const onTyping = (data) => {
      if (!data || data.userId === user?._id) {
        return;
      }

      setTypingCount((count) => count + 1);
      setTimeout(() => {
        setTypingCount((count) => Math.max(0, count - 1));
      }, 1000);
    };

    socket.on("message:received", onMessageReceived);
    socket.on("message:typing", onTyping);

    return () => {
      socket.off("message:received", onMessageReceived);
      socket.off("message:typing", onTyping);
    };
  }, [user]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await chatService.getMessages("global");
        const history = response.data.messages || [];
        setMessages(history);
        localStorage.setItem("chat_messages_global", JSON.stringify(history));
      } catch (error) {
        console.error("Failed to load chat history", error);
      }
    };

    fetchHistory();
  }, []);

  useEffect(() => {
    localStorage.setItem("chat_messages_global", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;

    emitMessage(input.trim(), "global", userId, user.name);
    setInput("");
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping("global");
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-hidden bg-gray-100 p-6">
          <div className="max-w-6xl mx-auto h-full flex flex-col">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Team Chat</h1>
                <p className="text-gray-600 mt-1">
                  Real-time chat for your team and collaborators.
                </p>
              </div>
              <div className="text-right text-sm text-gray-500">
                Logged in as <span className="font-semibold">{user?.name}</span>
              </div>
            </div>

            <div className="flex-1 bg-white rounded-3xl shadow overflow-hidden flex flex-col">
              <div className="border-b px-6 py-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-semibold">General Channel</div>
                    <div className="text-sm text-gray-500">
                      Everyone can send messages here.
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {typingCount > 0 ? "Someone is typing..." : "Active chat"}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 mt-12">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isSelf = msg.senderId === userId;
                    return (
                      <div
                        key={`${msg.timestamp || index}-${index}`}
                        className={`flex ${isSelf ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-2xl rounded-2xl p-4 shadow-sm ${
                            isSelf
                              ? "bg-blue-600 text-white"
                              : "bg-white text-gray-900"
                          }`}
                        >
                          <div className="text-sm font-semibold mb-2">
                            {isSelf ? "You" : msg.senderName || "Teammate"}
                          </div>
                          <div className="whitespace-pre-wrap">
                            {msg.message}
                          </div>
                          <div className="mt-2 text-xs text-gray-400 text-right">
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="border-t p-4 bg-white" onSubmit={handleSend}>
                <div className="flex items-center gap-3">
                  <input
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Type a message..."
                    className="flex-1 border border-gray-300 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-5 py-3 rounded-full font-medium hover:bg-blue-700"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ChatPage;

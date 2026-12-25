
"use client";

import { useState } from "react";
import { Send, Minimize2, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import "./chatpet.css";

type Message = {
  role: "user" | "assistant";
  content: string;
};

// KannadaMitra robot
function RobotDog() {
  return (
    <div className="tiny-robot">
      <div className="robot-antenna">
        <span />
      </div>

      <div className="robot-head">
        <div className="robot-face">
          <span className="robot-eye">›</span>
          <span className="robot-eye">_</span>
        </div>
      </div>

      <div className="robot-arm robot-arm-left" />
      <div className="robot-arm robot-arm-right" />

      <div className="robot-body">
        <span>⌁</span>
      </div>

      <div className="robot-foot robot-foot-left" />
      <div className="robot-foot robot-foot-right" />
    </div>
  );
}

export default function ChatPet() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: t("Hello! I’m KannadaMitra. I’m here to help you learn Kannada. What would you like to learn?"),
    },
  ]);

  const visibleMessages = messages.map((message, index) =>
    index === 0 && message.role === "assistant"
      ? { ...message, content: t("Hello! I’m KannadaMitra. I’m here to help you learn Kannada. What would you like to learn?") }
      : message
  );

  async function sendMessage() {
    const userMessage = input.trim();

    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Chat request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.message,
        },
      ]);
    } catch (error) {
      console.error("ChatPet error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: t("I’m sorry, I can’t answer right now. Please try again."),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chatpet-container">
      {/* Chat Window */}
      {isOpen && (
        <div className="chatpet-window">
          {/* Header */}
          <div className="chatpet-header">
            <div className="chatpet-header-info">
              <div className="chatpet-avatar">
                <div className="chatpet-avatar-robot">
                  <RobotDog />
                </div>
              </div>

              <div>
                <h3 className="font-bold tracking-wide">
                  ಕನ್ನಡಮಿತ್ರ
                </h3>

                <p className="text-xs text-[#F5DDAA]">
                  <Sparkles
                    size={11}
                    className="mr-1 inline"
                  />
                  {t("Your AI learning buddy")}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-2 transition hover:bg-white/15"
              aria-label={t("Close chat")}
            >
              <Minimize2 size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="chatpet-messages">
            {visibleMessages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#176047] text-white"
                      : "rounded-bl-sm border border-[#EDE0CA] bg-white text-[#35443B] shadow-sm"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-[#806D50]">
                <div className="origin-left scale-50">
                  <RobotDog />
                </div>
                <span>{t("{assistant} is thinking...", { assistant: "KannadaMitra" })}</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2 border-t border-[#EDE0CA] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Ask me anything...")}
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-[#E9DDC9] bg-[#FFFCF5] px-3 py-3 text-sm text-[#35443B] outline-none transition placeholder:text-[#A69A85] focus:border-[#C99A47] focus:ring-2 focus:ring-[#F8EACD]"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#176047] p-3 text-white transition hover:bg-[#0E4936] disabled:bg-gray-300"
              aria-label={t("Send message")}
            >
              <Send size={18} />
            </button>
          </form>

          <div className="bg-white pb-2 text-center text-[10px] tracking-wide text-[#A69A85]">
            Powered by Gemini AI
          </div>
        </div>
      )}

      {/* Floating Robot */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatpet-trigger group"
          aria-label={t("Open KannadaMitra robot assistant")}
        >
          <RobotDog />

          <span className="robot-status" />

          <span className="chatpet-tooltip">
            {t("Kannada buddy is here!")} 🌿
          </span>
        </button>
      )}
    </div>
  );
}

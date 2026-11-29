import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  ShieldAlert,
  ExternalLink,
  RotateCcw
} from 'lucide-react';
import { fetchApi } from '../../services/api.js';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  sources?: string[];
  disclaimerAdded?: boolean;
  quickReplies?: string[];
  actionLink?: {
    label: string;
    url: string;
  };
}

interface PublicChatbotProps {
  customerUser?: { id: string; name?: string } | null;
}

const LOGGED_IN_RETENTION_MS = 45 * 24 * 60 * 60 * 1000; // 45 days
const GUEST_STORAGE_KEY = 'mediseba_chatbot_guest_session';
const USER_STORAGE_PREFIX = 'mediseba_chatbot_user_';

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'm-1',
    sender: 'bot',
    text: '### Welcome to Mediseba Health AI\nHello! I can help you with **medicines & availability**, **biology & pharmacy terms**, **store policies**, and **orders**.\n\n### Quick Topics\n- Ask biology or anatomy questions (e.g., *What is kidney?*)\n- Ask about drug classes, OTC vs Schedule H, or catalog stock\n- Check delivery timings, refunds, or prescription uploads',
    time: 'Just now',
    quickReplies: [
      'What is kidney?',
      'How to upload prescription?',
      'What are delivery timings?',
      'Talk to human pharmacist on WhatsApp'
    ]
  };
}

function loadChatHistory(userId: string | null): ChatMessage[] {
  try {
    if (userId) {
      const raw = localStorage.getItem(`${USER_STORAGE_PREFIX}${userId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { expiresAt?: number; messages?: ChatMessage[] };
        if (
          Array.isArray(parsed.messages) &&
          parsed.messages.length > 0 &&
          (!parsed.expiresAt || Date.now() < parsed.expiresAt)
        ) {
          return parsed.messages;
        }
        localStorage.removeItem(`${USER_STORAGE_PREFIX}${userId}`);
      }
      // If user just signed in during an active guest session, carry over their current chat
      const guestRaw = sessionStorage.getItem(GUEST_STORAGE_KEY);
      if (guestRaw) {
        const guestParsed = JSON.parse(guestRaw) as { messages?: ChatMessage[] };
        if (Array.isArray(guestParsed.messages) && guestParsed.messages.length > 1) {
          return guestParsed.messages;
        }
      }
    } else {
      const raw = sessionStorage.getItem(GUEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { messages?: ChatMessage[] };
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          return parsed.messages;
        }
      }
    }
  } catch {
    // Ignore corrupted storage and fall back to fresh welcome message
  }
  return [createWelcomeMessage()];
}

function saveChatHistory(userId: string | null, messages: ChatMessage[]): void {
  try {
    if (userId) {
      localStorage.setItem(
        `${USER_STORAGE_PREFIX}${userId}`,
        JSON.stringify({
          updatedAt: Date.now(),
          expiresAt: Date.now() + LOGGED_IN_RETENTION_MS,
          messages
        })
      );
    } else {
      sessionStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({
          updatedAt: Date.now(),
          messages
        })
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const FormattedMessage: React.FC<{ text: string; isUser: boolean }> = ({ text, isUser }) => {
  if (isUser) {
    return <p className="whitespace-pre-line">{text}</p>;
  }

  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { key: number; content: string; ordered?: string }[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`list-${keyPrefix}`} className="space-y-1 my-1">
        {listItems.map(item => (
          <li key={item.key} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#F4C24A] shrink-0" />
            <span className="flex-1">
              {item.ordered ? <span className="font-semibold mr-1">{item.ordered}</span> : null}
              {renderInlineBold(item.content)}
            </span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ') || line.startsWith('## ')) {
      flushList(idx);
      const heading = line.replace(/^#{2,3}\s+/, '');
      blocks.push(
        <h4
          key={`h-${idx}`}
          className="text-[11px] font-bold uppercase tracking-wider text-[#B47B00] dark:text-[#F4C24A] mt-2.5 first:mt-0 mb-1 pb-0.5 border-b border-black/10 dark:border-white/10"
        >
          {heading}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      listItems.push({ key: idx, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^(\d+\.)\s+(.*)$/);
    if (orderedMatch) {
      listItems.push({ key: idx, ordered: orderedMatch[1], content: orderedMatch[2] });
      return;
    }

    flushList(idx);

    if (line.startsWith('⚠️')) {
      blocks.push(
        <div
          key={`warn-${idx}`}
          className="mt-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[10.5px] leading-snug text-amber-800 dark:text-amber-300"
        >
          {renderInlineBold(line)}
        </div>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="text-[11.5px] leading-relaxed my-1 first:mt-0 last:mb-0">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList(lines.length);
  return <div className="space-y-0.5">{blocks}</div>;
};

export const PublicChatbot: React.FC<PublicChatbotProps> = ({ customerUser = null }) => {
  const userId = customerUser?.id || null;
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory(userId));
  const prevUserIdRef = useRef<string | null>(userId);

  // Reload appropriate storage when user logs in or logs out
  useEffect(() => {
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      setMessages(loadChatHistory(userId));
    }
  }, [userId]);

  // Persist messages: 45 days in localStorage for logged-in users, sessionStorage for guests
  useEffect(() => {
    saveChatHistory(userId, messages);
  }, [messages, userId]);

  const handleClearChat = () => {
    const fresh = [createWelcomeMessage()];
    setMessages(fresh);
    saveChatHistory(userId, fresh);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    const lower = text.toLowerCase();
    if (lower.includes('whatsapp') || lower.includes('human pharmacist')) {
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            sender: 'bot',
            text: 'Our Chief Clinical Pharmacist Dr. Enzo Fernandez and the dispensing team are available on WhatsApp for live confidential advice:',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            actionLink: {
              label: 'Open WhatsApp Live Desk',
              url: 'https://wa.me/919820011111?text=Hello%20Mediseba%20Pharmacy,%20I%20need%20assistance%20with...'
            }
          }
        ]);
      }, 300);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const data = await fetchApi<{
        reply: string;
        sources?: string[];
        disclaimerAdded?: boolean;
        quickReplies?: string[];
      }>('/chatbot/ask', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: nextMessages.slice(-6).map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: data.reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: Array.isArray(data.sources) ? data.sources : undefined,
        disclaimerAdded: !!data.disclaimerAdded,
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies : undefined
      };
      setMessages(prev => [...prev, botMsg]);
      return;
    } catch {
      // Fallback if backend unreachable or timed out
    } finally {
      window.clearTimeout(timeoutId);
      setIsTyping(false);
    }

    setMessages(prev => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: 'I could not reach our live pharmacy knowledge server right now. Please try again or contact our licensed pharmacist desk directly.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: ['Talk to human pharmacist on WhatsApp']
      }
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-xl shadow-[#F4C24A]/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border-2 border-white/50"
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <span className="hidden sm:inline">Ask Pharmacy AI</span>
        </button>
      )}

      {/* Chatbox Window */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[420px] rounded-[28px] border border-[var(--edge)] bg-[var(--card-solid)] shadow-2xl flex flex-col h-[560px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-[#1F1F24] to-[#2B2B33] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-bold">
                <Bot className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold font-heading">Mediseba Health AI</h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="text-[10px] text-white/70">Online • Supervised by Licensed Pharmacist</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear chat history"
                aria-label="Clear chat history"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clinical Disclaimer & History Retention strip */}
          <div className="px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-[10px] text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <ShieldAlert className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate">AI guidance only. Emergencies: 108/112.</span>
            </div>
            <span className="shrink-0 text-[9px] font-semibold opacity-80">
              {userId ? 'Saved 45 days' : 'Session only'}
            </span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[88%] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#F4C24A] text-[#1F1F24] font-semibold rounded-br-xs shadow-xs'
                      : 'bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] rounded-bl-xs'
                  }`}
                >
                  <FormattedMessage text={msg.text} isUser={msg.sender === 'user'} />

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap gap-1">
                      {msg.sources.slice(0, 3).map((src, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Link button */}
                  {msg.actionLink && (
                    <a
                      href={msg.actionLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] text-white font-bold text-[11px] shadow-xs hover:brightness-105 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{msg.actionLink.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <span className="text-[9px] text-[var(--muted)] px-1">{msg.time}</span>

                {/* Quick Reply suggestion chips */}
                {msg.quickReplies && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.quickReplies.map((reply, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(reply)}
                        className="px-2.5 py-1 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#F4C24A] hover:text-[#1F1F24] border border-[var(--edge)] text-[10px] font-semibold text-[var(--muted)] hover:text-[#1F1F24] transition-all cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] w-20 text-[var(--muted)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--muted)] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--muted)] animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--muted)] animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={e => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="p-3 border-t border-[var(--edge)] bg-[var(--card-solid)] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Ask about medicines, dosage, delivery..."
              className="flex-1 px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 rounded-xl bg-[#F4C24A] text-[#1F1F24] hover:bg-[#E5B53D] disabled:opacity-40 transition-all cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  ShieldAlert,
  ExternalLink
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

export const PublicChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'bot',
      text: 'Hello! I am your Mediseba Health Assistant 💊. How can I help you today with medicines, daily essentials, or orders?',
      time: 'Just now',
      quickReplies: [
        'How to upload prescription?',
        'What are delivery timings?',
        'Track my order',
        'Talk to human pharmacist on WhatsApp'
      ]
    }
  ]);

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
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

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
        <div className="w-[92vw] sm:w-96 rounded-[28px] border border-[var(--edge)] bg-[var(--card-solid)] shadow-2xl flex flex-col h-[520px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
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

            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Clinical Disclaimer strip */}
          <div className="px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-[10px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>AI guidance only. For medical emergencies, call 108/112.</span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#F4C24A] text-[#1F1F24] font-semibold rounded-br-xs shadow-xs'
                      : 'bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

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

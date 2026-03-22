import { useState, useRef, useEffect, FormEvent } from 'react';
import { aiApi } from '@/api';
import { X, Send, Bot, User, Sparkles } from 'lucide-react';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

interface Props {
  onClose: () => void;
}

export default function AiChat({ onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Hi! I\'m your AI tutor. Ask me anything about your courses or any concept you\'d like explained.' },
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef<HTMLDivElement>(null);
  const inputRef              = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input on open
  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleSend(e?: FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const { data } = await aiApi.chat(text);
      setMessages((prev) => [...prev, { role: 'ai', text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, {
        role: 'ai',
        text: 'AI is currently unavailable. Please try again later.',
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)]
                    bg-white rounded-2xl shadow-2xl border border-slate-200
                    flex flex-col overflow-hidden"
         style={{ animation: 'slideUp 0.2s ease-out' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3
                      bg-gradient-to-r from-indigo-600 to-violet-600">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">AI Tutor</p>
            <p className="text-indigo-200 text-xs">Powered by Hugging Face</p>
          </div>
        </div>
        <button onClick={onClose}
          className="text-white/70 hover:text-white transition p-1 rounded-lg hover:bg-white/10">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[320px] max-h-[400px] bg-slate-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center
              ${msg.role === 'ai'
                ? 'bg-indigo-100 text-indigo-600'
                : 'bg-slate-200 text-slate-600'}`}>
              {msg.role === 'ai' ? <Bot size={14} /> : <User size={14} />}
            </div>
            {/* Bubble */}
            <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed
              ${msg.role === 'ai'
                ? 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'
                : 'bg-indigo-600 text-white rounded-tr-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-2 items-center">
            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-indigo-600" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-2.5">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend}
        className="flex items-center gap-2 px-3 py-3 border-t border-slate-200 bg-white">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Ask anything..."
          disabled={loading}
          className="flex-1 text-sm px-3 py-2 rounded-xl border border-slate-200
                     focus:outline-none focus:ring-2 focus:ring-indigo-300
                     disabled:opacity-50 bg-slate-50"
        />
        <button type="submit" disabled={loading || !input.trim()}
          className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700
                     disabled:opacity-40 flex items-center justify-center
                     text-white transition flex-shrink-0">
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Users, MessageCircle, AlertCircle, ShieldAlert, Bot } from 'lucide-react';
import { ChatMessageRow, TypingIndicator, ChatScroll } from '@/components/ChatMessage';
import { demoChatSeed } from '@/demo/demoData';
import { useOnlineCount } from '@/services/websocket';
import { useAuth } from '@/context/AuthContext';
import { apiOrDemo } from '@/services/api';
import type { ChatMessage } from '@/types';

const RATE_LIMIT_MS = 2500;
const MAX_LEN = 280;

const botReplies = [
  'Huge call — this over could decide the chase!',
  'Agreed, the pitch is playing better than it looked at the toss.',
  'That last boundary was timed like a dream.',
  'Bowler just needs one wrong-un here, feels imminent.',
  'The crowd noise is unreal tonight — proper finals vibe.',
];

export default function FanChat() {
  const { user } = useAuth();
  const online = useOnlineCount();
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const lastSentRef = useRef(0);
  const idRef = useRef(1000);

  useEffect(() => {
    const t = setTimeout(() => {
      setMessages(demoChatSeed.map((m, i) => ({ ...m, id: `seed-${i}` })));
    }, 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const text = input.trim();
      if (!text || sending || cooldown > 0) return;
      if (text.length > MAX_LEN) {
        setError(`Messages are limited to ${MAX_LEN} characters to keep the chat friendly and fast.`);
        return;
      }
      const now = Date.now();
      if (now - lastSentRef.current < RATE_LIMIT_MS) {
        setError('Easy there — one message every couple of seconds keeps the conversation readable.');
        return;
      }
      lastSentRef.current = now;
      setInput('');
      setError(null);
      setSending(true);

      const mine: ChatMessage = {
        id: `own-${idRef.current++}`,
        userId: user?.id ?? 'guest',
        username: user?.name ?? 'You',
        avatar: user?.avatar ?? '🌟',
        text,
        ts: now,
        own: true,
      };
      setMessages((m) => [...(m ?? []), mine]);

      const res = await apiOrDemo.sendChat('demo', text);
      if (!res.ok) {
        setError(res.error ?? 'Message could not be delivered.');
        setMessages((m) => (m ?? []).filter((x) => x.id !== mine.id));
        setInput(text);
        setSending(false);
        return;
      }
      setCooldown(2);
      setSending(false);

      if (Math.random() < 0.6) {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          setMessages((m) => [
            ...(m ?? []),
            {
              id: `bot-${idRef.current++}`,
              userId: 'fan-bot',
              username: 'PitchSidePundit',
              avatar: '🎙️',
              text: botReplies[Math.floor(Math.random() * botReplies.length)],
              ts: Date.now(),
            },
          ]);
        }, 1400 + Math.random() * 1200);
      }
    },
    [input, sending, cooldown, user]
  );

  return (
    <div className="animate-fade-up max-w-3xl mx-auto h-[calc(100vh-12rem)] min-h-[540px] flex flex-col">
      <div className="glass-card rounded-b-none border-b-0 px-5 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-xl flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-neon-400" /> Fan Chat
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">India vs Australia · second innings</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-navy-800 border border-white/10 rounded-full px-3 py-1.5">
          <Users className="w-3.5 h-3.5 text-neon-400" /> {online.toLocaleString()} online
        </span>
      </div>

      <div className="glass-card rounded-none border-x-0 flex-1 flex flex-col min-h-0 bg-navy-900/40">
        {messages === null ? (
          <div className="flex-1 flex items-center justify-center">
            <span className="flex flex-col items-center gap-3 text-slate-400 text-sm">
              <span className="w-8 h-8 border-2 border-neon-600/30 border-t-neon-500 rounded-full animate-spin" />
              Warming up the conversation…
            </span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-center">
              <Bot className="w-10 h-10 text-slate-500" />
              <p className="text-slate-300 font-medium">The chat is quiet… for now</p>
              <p className="text-sm text-slate-500 max-w-xs">Be the first fan to break the silence — the crowd is waiting.</p>
            </div>
          </div>
        ) : (
          <ChatScroll>
            {messages.map((m) => (
              <ChatMessageRow key={m.id} msg={m} />
            ))}
            {typing && <TypingIndicator />}
          </ChatScroll>
        )}
      </div>

      <div className="glass-card rounded-t-none border-t-0 px-4 py-3">
        {error && (
          <div className="mb-2 flex items-start gap-2 text-xs text-gold-400 bg-gold-500/10 border border-gold-500/25 rounded-lg px-3 py-2">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {error}
          </div>
        )}
        {messages !== null && messages.some((m) => m.flagged) && (
          <div className="mb-2 flex items-start gap-2 text-xs text-slate-400">
            <ShieldAlert className="w-3.5 h-3.5 text-wicket-400 shrink-0" /> Some messages were held for moderation. Keep it
            friendly — abuse is auto-filtered.
          </div>
        )}
        <form onSubmit={send} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_LEN}
            className="field-input flex-1"
            placeholder={user ? `Cheer as ${user.name}…` : 'Join the conversation as a guest…'}
            aria-label="Chat message"
            disabled={sending || cooldown > 0}
          />
          <button
            type="submit"
            className="neon-btn px-4"
            disabled={sending || cooldown > 0 || !input.trim()}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            {sending ? 'Sending…' : cooldown > 0 ? `Ready in ${cooldown}s` : 'Press Enter to send'}
          </span>
          <span>{input.length}/{MAX_LEN}</span>
        </div>
      </div>
    </div>
  );
}

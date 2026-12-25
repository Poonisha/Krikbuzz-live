import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/types';

function timeOf(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatMessageRow({ msg }: { msg: ChatMessage }) {
  const own = !!msg.own;
  return (
    <div className={`flex gap-3 animate-fade-up ${own ? 'flex-row-reverse' : ''}`}>
      <span className="w-9 h-9 rounded-full bg-navy-700 border border-white/5 flex items-center justify-center text-base shrink-0" aria-hidden>
        {msg.avatar}
      </span>
      <div className={`max-w-[78%] sm:max-w-[65%] ${own ? 'items-end' : ''}`}>
        <div className={`flex items-baseline gap-2 ${own ? 'flex-row-reverse' : ''}`}>
          <span className={`text-xs font-semibold ${own ? 'text-neon-400' : 'text-slate-300'}`}>{msg.username}</span>
          <span className="text-[10px] text-slate-500">{timeOf(msg.ts)}</span>
        </div>
        <div
          className={`mt-1 rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            own
              ? 'bg-neon-600/20 border border-neon-600/40 text-white rounded-tr-sm'
              : 'bg-navy-800 border border-white/5 text-slate-200 rounded-tl-sm'
          }`}
        >
          {msg.text}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-2 py-1 text-slate-400" aria-label="Someone is typing">
      <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse-dot" />
      <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse-dot [animation-delay:0.2s]" />
      <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse-dot [animation-delay:0.4s]" />
    </div>
  );
}

export function ChatScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' });
  }, [children]);
  return (
    <div ref={ref} className="flex-1 overflow-y-auto scrollbar-thin space-y-4 p-4 min-h-0">
      {children}
    </div>
  );
}

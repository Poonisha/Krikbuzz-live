
import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Info } from 'lucide-react';
import { apiOrDemo } from '@/services/api';
import { useTypewriter } from '@/services/websocket';
import { Spinner } from './ui';

interface Turn {
  role: 'user' | 'ai';
  text: string;
  id: number;
  animate?: boolean;
}

const suggestions = [
  'Who is the top scorer?',
  'How many wickets have fallen?',
  'What is the current run rate?',
  'Who is bowling now?',
  'Summarize the match so far.',
  'How has the partnership gone?',
];

function AiBubble({
  text,
  animate,
}: {
  text: string;
  animate?: boolean;
}) {
  const typed = useTypewriter(animate ? text : '', 12);

  return (
    <div className="flex gap-3 animate-fade-up">
      <span className="w-9 h-9 rounded-xl bg-neon-600/15 border border-neon-600/30 flex items-center justify-center shrink-0">
        <Sparkles className="w-4 h-4 text-neon-400" />
      </span>

      <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-navy-800 border border-white/5 px-4 py-3 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
        {animate ? typed || <TypingDots /> : text}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span
      className="inline-flex items-center gap-1.5 py-1"
      aria-label="AI is thinking"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-neon-400 animate-pulse-dot" />
      <span className="w-1.5 h-1.5 rounded-full bg-neon-400 animate-pulse-dot [animation-delay:0.2s]" />
      <span className="w-1.5 h-1.5 rounded-full bg-neon-400 animate-pulse-dot [animation-delay:0.4s]" />
    </span>
  );
}

export function AIChat({ matchId = 'demo' }: { matchId?: string }) {
  const [turns, setTurns] = useState<Turn[]>([
    {
      role: 'ai',
      id: 0,
      text: "Hi, I'm your match assistant. I follow every ball of this game — ask me about scores, bowlers, partnerships or get a full summary.",
    },
  ]);

  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [turns, busy]);

  const send = async (question: string) => {
    const q = question.trim();

    if (!q || busy) return;

    setInput('');

    setTurns((t) => [
      ...t,
      {
        role: 'user',
        id: idRef.current++,
        text: q,
      },
    ]);

    setBusy(true);

    try {
      const res = await apiOrDemo.askMatch(matchId, q);

      setTurns((t) => [
        ...t,
        {
          role: 'ai',
          id: idRef.current++,
          text:
            res.answer ||
            'I could not generate an answer. Please try again.',
          animate: true,
        },
      ]);
    } catch (error) {
      console.error('Ask Match error:', error);

      setTurns((t) => [
        ...t,
        {
          role: 'ai',
          id: idRef.current++,
          text: 'Unable to connect to the match assistant. Please check your backend and try again.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-card flex flex-col h-[600px] max-h-[70vh]">

      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-navy-900/60 rounded-t-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">
            Ask the Match
          </h2>

          <span className="text-[10px] font-semibold tracking-widest text-neon-400 bg-neon-600/10 border border-neon-600/30 rounded-full px-2.5 py-1">
            LIVE DATA
          </span>
        </div>

        <p className="text-xs text-slate-400 mt-0.5">
          Your intelligent cricket companion.
        </p>
      </div>

      {/* Chat messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-5 min-h-0"
      >
        {turns.map((t) =>
          t.role === 'user' ? (
            <div key={t.id} className="flex justify-end animate-fade-up">
              <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-neon-600/20 border border-neon-600/40 px-4 py-3 text-sm text-white">
                {t.text}
              </div>
            </div>
          ) : (
            <AiBubble
              key={t.id}
              text={t.text}
              animate={t.animate}
            />
          )
        )}

        {busy && (
          <div className="flex gap-3">
            <span className="w-9 h-9 rounded-xl bg-neon-600/15 border border-neon-600/30 flex items-center justify-center shrink-0">
              <Spinner className="w-4 h-4" />
            </span>

            <TypingDots />
          </div>
        )}
      </div>

      {/* Suggested questions */}
      <div className="px-5 pb-2">
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={busy}
              className="shrink-0 text-xs text-slate-300 border border-white/10 rounded-full px-3 py-1.5 hover:border-neon-600/60 hover:text-neon-400 transition-colors disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form
        className="px-5 pb-5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="field-input flex-1"
          placeholder="Ask about the match…"
          aria-label="Ask the match assistant"
          disabled={busy}
        />

        <button
          type="submit"
          className="neon-btn px-4"
          disabled={busy || !input.trim()}
          aria-label="Send question"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Footer */}
      <div className="px-5 pb-4 flex items-center gap-1.5 text-[11px] text-slate-500">
        <Info className="w-3 h-3" />
        Answers are generated from the match data available to the assistant.
      </div>

    </div>
  );
}

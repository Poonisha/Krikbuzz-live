import { useState } from 'react';
import type { PredictionState } from '@/types';
import { Lock, Trophy, Flame, CheckCircle2, Timer } from 'lucide-react';

export function PredictionCard({
  state,
  onSubmit,
  submitting,
}: {
  state: PredictionState;
  onSubmit: (bucketId: string) => void;
  submitting: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const locked = state.locked || state.submitted !== null;

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-display font-bold text-lg">Predict the Next Over</h3>
        <span className="text-xs text-slate-400">Over #{state.overNumber}</span>
      </div>
      <p className="text-sm text-slate-400">
        How many runs will be scored in the upcoming over? Pick a bucket and earn points.
      </p>

      <div className="mt-4 flex items-center gap-2 text-xs">
        {locked ? (
          <span className="inline-flex items-center gap-1.5 text-gold-400 bg-gold-500/10 border border-gold-500/30 rounded-full px-3 py-1">
            <Lock className="w-3 h-3" />
            {state.submitted ? 'Prediction locked — you are in!' : 'Predictions locked for this over'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-neon-400 bg-neon-600/10 border border-neon-600/30 rounded-full px-3 py-1">
            <Timer className="w-3 h-3" /> Open — lock at 3 balls into the over
          </span>
        )}
      </div>

      <div className="mt-5 grid sm:grid-cols-3 gap-3">
        {state.buckets.map((b) => {
          const isSelected = selected === b.id || state.submitted === b.id;
          const disabled = locked || submitting;
          return (
            <button
              key={b.id}
              type="button"
              disabled={disabled}
              onClick={() => setSelected(b.id)}
              aria-pressed={isSelected}
              className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                isSelected
                  ? 'border-neon-500 bg-neon-600/15 shadow-[0_0_18px_rgba(61,255,136,0.2)]'
                  : 'border-white/10 bg-navy-900/60 hover:border-neon-600/50'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
            >
              <div className="font-display font-bold text-xl">{b.label}</div>
              <div className="text-xs text-slate-400 mt-1">{b.hint}</div>
              {state.submitted === b.id && (
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-neon-400 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Your pick
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!locked && (
        <button
          className="neon-btn mt-5 w-full sm:w-auto"
          disabled={!selected || submitting}
          onClick={() => selected && onSubmit(selected)}
        >
          {submitting ? 'Submitting…' : state.submitted ? 'Prediction locked' : 'Submit Prediction'}
        </button>
      )}
      {locked && !state.submitted && (
        <p className="mt-4 text-sm text-slate-400 flex items-center gap-2">
          <Lock className="w-4 h-4 text-gold-400" /> Come back right after this over to see the result.
        </p>
      )}

      {state.lastOverRuns !== null && (
        <div className="mt-6 pt-5 border-t border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">
              Last over produced <span className="font-display font-bold text-neon-400">{state.lastOverRuns} runs</span>
            </span>
            {state.lastOverCorrect && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neon-400">
                <CheckCircle2 className="w-4 h-4" /> You earned 10 points
              </span>
            )}
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center gap-6 text-sm">
        <span className="flex items-center gap-2 text-slate-300">
          <Trophy className="w-4 h-4 text-gold-400" /> Points: <b className="text-white">{state.points}</b>
        </span>
        <span className="flex items-center gap-2 text-slate-300">
          <Flame className="w-4 h-4 text-wicket-400" /> Streak: <b className="text-white">{state.streak}</b>
        </span>
      </div>
    </div>
  );
}

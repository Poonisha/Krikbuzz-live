
import { useEffect, useState } from 'react';
import { Lock, Coins, AlertCircle } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { useMatchFeed } from '@/services/websocket';
import { apiOrDemo } from '@/services/api';
import { computeScore } from '@/demo/demoData';
import { PredictionCard } from '@/components/PredictionCard';
import { BallIcon } from '@/components/ui';

import type { PredictionState } from '@/types';

export default function Predictions() {
  const { user } = useAuth();
  const { balls, live } = useMatchFeed('demo');

  const view = computeScore(balls);

  const [state, setState] = useState<PredictionState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const legal = balls.filter((b) => b.legal).length;

    // Backend considers the current over floor(legal / 6) + 1.
    // Predictions are for the following over.
    const currentOver = Math.floor(legal / 6) + 1;
    const targetOver = currentOver + 1;

    setState((prev) => {
      if (prev && prev.overNumber === targetOver) {
        return prev;
      }

      return {
        overNumber: targetOver,
        buckets: [
          {
            id: '0-5',
            label: '0–5 runs',
            min: 0,
            max: 5,
            hint: 'Dot balls, tight lines',
          },
          {
            id: '6-10',
            label: '6–10 runs',
            min: 6,
            max: 10,
            hint: 'Steady singles, a boundary',
          },
          {
            id: '11+',
            label: '11+ runs',
            min: 11,
            max: 99,
            hint: 'Big hitting incoming',
          },
        ],
        locked: false,
        lockTime: 0,
        submitted: null,
        lastOverRuns: prev
          ? lastOverTotal(balls, targetOver - 2)
          : null,
        lastOverCorrect: prev?.lastOverCorrect ?? false,
        points: prev?.points ?? 0,
        streak: prev?.streak ?? 0,
      };
    });
  }, [balls]);

  const submit = async (bucketId: string) => {
    if (!user) {
      setError(
        'Please sign in to lock in your prediction and collect points.'
      );
      return;
    }

    if (!state || state.locked || state.submitted) {
      setError('This prediction is already locked.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await apiOrDemo.submitPrediction(
        'demo',
        bucketId,
        1,
        state.overNumber
      );

      if (!res.ok) {
        setError(
          res.error ?? 'Could not submit your prediction. Please try again.'
        );
        return;
      }

      setState((prev) =>
        prev
          ? {
              ...prev,
              submitted: bucketId,
              locked: true,
            }
          : prev
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl mx-auto">

      <div>
        <h1 className="font-display font-bold text-2xl">
          Predictions
        </h1>

        <p className="text-sm text-slate-400 mt-1">
          India chase live — predict the upcoming over before it starts.
        </p>
      </div>

      {error && (
        <div className="glass-card border-gold-500/30 px-4 py-3 flex items-center gap-2 text-sm text-gold-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {!user && (
        <div className="glass-card px-4 py-3 text-sm text-slate-300 flex items-center gap-2">
          <Lock className="w-4 h-4 text-neon-400" />
          You can explore freely — sign in to submit predictions and earn points.
        </div>
      )}

      {state && (
        <PredictionCard
          state={state}
          onSubmit={submit}
          submitting={submitting}
        />
      )}

      <div className="glass-card p-5">
        <h3 className="section-title mb-3">
          How Scoring Works
        </h3>

        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-gold-400" />
            10 points for a correct prediction, 3 points otherwise.
          </li>

          <li className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-neon-400" />
            Predictions lock when the target over starts.
          </li>

          <li className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-wicket-500 inline-block" />
            Consecutive correct calls build your streak.
          </li>
        </ul>
      </div>

      <div className="glass-card p-5">
        <h3 className="section-title mb-3">
          Current Match Pulse
        </h3>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-300">
            {view.runs}/{view.wickets} · {view.overs} overs · CRR {view.crr}
          </span>

          <span
            className={`text-xs font-semibold ${
              live ? 'text-neon-400' : 'text-slate-500'
            }`}
          >
            {live ? 'FEED LIVE' : 'FEED PAUSED'}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 mt-3"
          aria-label="Recent balls"
        >
          {view.ballsThisOver.length === 0 ? (
            <span className="text-slate-500 text-sm">
              No balls yet this over.
            </span>
          ) : (
            view.ballsThisOver.map((b) => (
              <BallIcon key={b.key} b={b} small />
            ))
          )}
        </div>
      </div>

    </div>
  );
}

function lastOverTotal(
  balls: {
    over: number;
    legal: boolean;
    runs: number;
    wicket: unknown;
  }[],
  overIndex: number
): number | null {
  if (overIndex < 0) return null;

  const inOver = balls.filter(
    (b) => b.over === overIndex + 1
  );

  if (inOver.length === 0) return null;

  return inOver.reduce(
    (total, ball) => total + ball.runs,
    0
  );
}

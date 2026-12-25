
import { useCallback, useEffect, useState } from 'react';
import { Crown, RefreshCw } from 'lucide-react';

import { apiOrDemo } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { LeaderboardTable } from '@/components/LeaderboardTable';
import { Spinner, EmptyState, ErrorBanner } from '@/components/ui';

import type { LeaderboardRow } from '@/types';

export default function Leaderboard() {
  const { user } = useAuth();

  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    setError(null);

    try {
      const data = await apiOrDemo.leaderboard('demo');
      setRows(data);
    } catch (err) {
      console.error('Leaderboard loading error:', err);
      setError('Could not load the leaderboard. Please try again.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Initial load and automatic refresh every 10 seconds.
  useEffect(() => {
    load();

    const interval = window.setInterval(() => {
      load();
    }, 10000);

    return () => window.clearInterval(interval);
  }, [load]);

  const decorated = rows?.map((r) =>
    r.isCurrentUser ||
    (user && r.username === user.name)
      ? { ...r, isCurrentUser: true }
      : r
  );

  const mine = decorated?.find((r) => r.isCurrentUser);

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl mx-auto">

      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl flex items-center gap-2">
            <Crown className="w-6 h-6 text-gold-400" />
            Leaderboard
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            India vs Australia · prediction points this match week.
          </p>
        </div>

        <button
          onClick={load}
          className="ghost-btn text-sm"
          disabled={refreshing}
          aria-label="Refresh leaderboard"
        >
          <RefreshCw
            className={`w-4 h-4 ${
              refreshing ? 'animate-spin' : ''
            }`}
          />
          Refresh
        </button>
      </div>

      {/* Current user */}
      {mine && (
        <div className="glass-card border-neon-600/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{mine.avatar}</span>

            <div>
              <div className="font-semibold text-white">
                Your rank: #{mine.rank}
              </div>

              <div className="text-xs text-slate-400">
                {mine.correct} correct from {mine.total} predictions
              </div>
            </div>
          </div>

          <div className="font-display font-bold text-xl text-neon-400 tabular-nums">
            {mine.points.toLocaleString()} pts
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <ErrorBanner
          message={error}
          onRetry={load}
        />
      )}

      {/* Loading */}
      {!rows && !error && (
        <div className="glass-card p-6">
          <Spinner />
          <span className="ml-3 text-sm text-slate-400">
            Loading the standings…
          </span>
        </div>
      )}

      {/* Empty state */}
      {rows && rows.length === 0 && !error && (
        <EmptyState
          icon={<Crown className="w-5 h-5" />}
          title="No predictors yet"
          hint="Be the first to call an over correctly."
        />
      )}

      {/* Leaderboard */}
      {decorated && decorated.length > 0 && (
        <LeaderboardTable rows={decorated} />
      )}

    </div>
  );
}

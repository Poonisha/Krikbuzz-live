import { Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LeaderboardRow } from '@/types';

const rankStyle = (rank: number) => {
  if (rank === 1) return 'bg-gold-500/20 text-gold-400 border-gold-500/40 shadow-[0_0_14px_rgba(245,185,59,0.25)]';
  if (rank === 2) return 'bg-slate-300/15 text-slate-200 border-slate-300/30';
  if (rank === 3) return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
  return 'bg-navy-800 text-slate-400 border-white/10';
};

const medal = (rank: number) => (rank <= 3 ? '🏆' : null);

export function LeaderboardTable({ rows }: { rows: LeaderboardRow[] }) {
  return (
    <div className="glass-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-widest text-slate-500 border-b border-white/5 bg-navy-900/50">
            <th className="px-4 py-3 font-medium">Rank</th>
            <th className="px-4 py-3 font-medium">Fan</th>
            <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">Correct</th>
            <th className="px-4 py-3 font-medium text-right hidden md:table-cell">Accuracy</th>
            <th className="px-4 py-3 font-medium text-right">Points</th>
            <th className="px-4 py-3 font-medium text-right hidden lg:table-cell">Trend</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.userId}
              className={`border-b border-white/5 transition-colors last:border-0 ${
                r.isCurrentUser ? 'bg-neon-600/10' : r.rank <= 3 ? 'bg-navy-800/40' : 'hover:bg-white/[0.02]'
              }`}
            >
              <td className="px-4 py-3">
                <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full border font-display font-bold ${rankStyle(r.rank)}`}>
                  {r.rank}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-navy-700 flex items-center justify-center text-base" aria-hidden>
                    {r.avatar}
                  </span>
                  <span className={`font-medium ${r.isCurrentUser ? 'text-neon-400' : 'text-white'}`}>
                    {r.username}
                    {r.isCurrentUser && <span className="ml-2 text-[10px] bg-neon-600/20 text-neon-400 px-1.5 py-0.5 rounded-full">YOU</span>}
                    {medal(r.rank) && <span className="ml-1.5">{medal(r.rank)}</span>}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-300 hidden sm:table-cell">
                {r.correct}
                <span className="text-slate-500">/{r.total}</span>
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-400 hidden md:table-cell">
                {r.total ? Math.round((r.correct / r.total) * 100) : 0}%
              </td>
              <td className="px-4 py-3 text-right font-display font-bold tabular-nums text-neon-400">
                {r.points.toLocaleString()}
              </td>
              <td className="px-4 py-3 text-right hidden lg:table-cell">
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  {r.trend === undefined ? (
                    <Minus className="w-3.5 h-3.5" />
                  ) : r.trend > 0 ? (
                    <>
                      <TrendingUp className="w-3.5 h-3.5 text-neon-400" /> {r.trend}
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-3.5 h-3.5 text-wicket-400" /> {Math.abs(r.trend)}
                    </>
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-3 border-t border-white/5 bg-navy-900/50 flex items-center gap-2 text-xs text-slate-500">
        <Trophy className="w-3.5 h-3.5 text-gold-400" /> Top three fans win bonus points each match week.
      </div>
    </div>
  );
}

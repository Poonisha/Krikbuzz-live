import type { MatchStateView, BallEvent } from '@/types';
import { BallIcon, StatTile } from './ui';

export function Scoreboard({ view, teamFlag, teamName }: { view: MatchStateView; teamFlag: string; teamName: string }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{teamFlag}</span>
          <div>
            <div className="font-display text-2xl font-bold tabular-nums">
              {view.runs}
              <span className="text-slate-500">/</span>
              {view.wickets}
            </div>
            <div className="text-sm text-slate-400">{teamName}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-xl font-semibold text-neon-400 tabular-nums">{view.overs}</div>
          <div className="text-xs text-slate-400">overs</div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="CRR" value={view.crr} accent />
        <StatTile label="Partnership" value={`${view.partnership.runs}`} sub={`${view.partnership.balls} balls`} />
        <StatTile label="Fours / Sixes" value={`${view.batStats.reduce((a, b) => a + b.fours, 0)} / ${view.batStats.reduce((a, b) => a + b.sixes, 0)}`} />
        <StatTile label="Status" value={<span className="text-sm">{view.status}</span>} />
      </div>
    </div>
  );
}

export function BattingTable({ view }: { view: MatchStateView }) {
  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-3">Batting</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-widest text-slate-500">
            <th className="pb-2 font-medium">Batsman</th>
            <th className="pb-2 font-medium text-right">R</th>
            <th className="pb-2 font-medium text-right">B</th>
            <th className="pb-2 font-medium text-right">4s</th>
            <th className="pb-2 font-medium text-right">6s</th>
            <th className="pb-2 font-medium text-right">SR</th>
          </tr>
        </thead>
        <tbody>
          {view.batStats.map((b) => (
            <tr key={b.name} className="border-t border-white/5">
              <td className="py-2">
                <span className={b.out ? 'text-slate-500' : 'text-white font-medium'}>
                  {b.name}
                  {b.out ? '' : b.onStrike ? ' *' : ''}
                </span>
                {b.out && <span className="block text-[11px] text-slate-500">out</span>}
              </td>
              <td className="py-2 text-right tabular-nums font-semibold">{b.runs}</td>
              <td className="py-2 text-right tabular-nums text-slate-400">{b.balls}</td>
              <td className="py-2 text-right tabular-nums text-slate-400">{b.fours}</td>
              <td className="py-2 text-right tabular-nums text-slate-400">{b.sixes}</td>
              <td className="py-2 text-right tabular-nums text-slate-400">
                {b.balls ? ((b.runs / b.balls) * 100).toFixed(0) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BowlingTable({ view }: { view: MatchStateView }) {
  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-3">Bowling</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-widest text-slate-500">
            <th className="pb-2 font-medium">Bowler</th>
            <th className="pb-2 font-medium text-right">O</th>
            <th className="pb-2 font-medium text-right">R</th>
            <th className="pb-2 font-medium text-right">W</th>
            <th className="pb-2 font-medium text-right">Econ</th>
          </tr>
        </thead>
        <tbody>
          {view.bowlStats.map((b) => (
            <tr key={b.name} className="border-t border-white/5">
              <td className="py-2 text-white font-medium">
                {b.name}
                {b.current && <span className="ml-1.5 text-[10px] bg-neon-600/20 text-neon-400 px-1.5 py-0.5 rounded-full">NOW</span>}
              </td>
              <td className="py-2 text-right tabular-nums text-slate-300">
                {Math.floor(b.balls / 6)}.{b.balls % 6}
              </td>
              <td className="py-2 text-right tabular-nums text-slate-300">{b.runs}</td>
              <td className="py-2 text-right tabular-nums font-semibold text-neon-400">{b.wickets}</td>
              <td className="py-2 text-right tabular-nums text-slate-400">
                {b.balls ? ((b.runs / b.balls) * 6).toFixed(1) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BallTimeline({ balls }: { balls: BallEvent[] }) {
  if (balls.length === 0) {
    return (
      <div className="glass-card p-6 text-center text-sm text-slate-400">
        Ball-by-ball commentary will appear here once the innings begins.
      </div>
    );
  }
  return (
    <ol className="space-y-3" aria-label="Ball-by-ball commentary">
      {balls.map((b) => (
        <li key={b.key} className="glass-card px-4 py-3 flex gap-3 items-start animate-fade-up">
          <span className="font-mono text-xs text-neon-600 mt-1 shrink-0 w-8">
            {b.over}.{b.ballInOver}
          </span>
          <BallIcon b={b} small />
          <div className="min-w-0">
            <p className="text-sm text-slate-200 leading-snug">{b.commentary}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {b.batsman} v {b.bowler}
              {!b.legal && ' · extra'}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

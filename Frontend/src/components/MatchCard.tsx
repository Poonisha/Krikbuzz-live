import { Link } from 'react-router-dom';
import type { MatchSummary, MatchStateView } from '@/types';
import { LiveDot, BallIcon } from './ui';
import { Radio, ChevronRight } from 'lucide-react';

export function MatchCard({ match }: { match: MatchSummary }) {
  return (
    <Link
      to={`/live/${match.id}`}
      className="glass-card p-5 block group hover:border-neon-600/40 hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{match.format}</span>
        {match.live ? (
          <LiveDot />
        ) : (
          <span className="text-[11px] font-semibold tracking-widest text-slate-500 border border-white/10 rounded-full px-2.5 py-1">
            {match.result ? 'RESULT' : 'UPCOMING'}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <TeamBadge flag={match.teamA.flag} short={match.teamA.short} />
        <span className="font-display text-slate-500 font-bold">vs</span>
        <TeamBadge flag={match.teamB.flag} short={match.teamB.short} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-slate-400 truncate">{match.venue}</span>
        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-neon-400 group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
}

function TeamBadge({ flag, short }: { flag: string; short: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-2xl" role="img" aria-label={short}>
        {flag}
      </span>
      <span className="font-display font-bold text-lg">{short}</span>
    </div>
  );
}

export function FeaturedMatchCard({ match, view }: { match: MatchSummary; view: MatchStateView }) {
  const striker = view.batStats.filter((b) => !b.out).slice(0, 2);
  const bowler = view.bowlStats.find((b) => b.current);
  return (
    <section className="glass-card overflow-hidden">
      <div className="bg-navy-800/80 border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display font-bold text-lg tracking-wide">
              {match.teamA.short} <span className="text-slate-500">vs</span> {match.teamB.short}
            </h2>
            {match.live && <LiveDot />}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {match.format} · {match.venue}
          </p>
        </div>
        <Link to={`/live/${match.id}`} className="neon-btn text-sm">
          <Radio className="w-4 h-4" /> View Live Match
        </Link>
      </div>

      <div className="p-6 grid gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="flex items-end gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{match.teamA.flag}</span>
                <span className="text-sm text-slate-400">{match.teamA.name}</span>
              </div>
              <div className="font-display text-4xl font-bold tabular-nums">
                {view.runs}
                <span className="text-slate-500">/</span>
                {view.wickets}
              </div>
              <div className="text-sm text-slate-400 mt-0.5">
                {view.overs} overs · CRR <span className="text-neon-400 font-semibold">{view.crr}</span>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-[11px] uppercase tracking-widest text-slate-500 mb-2">This Over</div>
            <div className="flex items-center gap-1.5 flex-wrap" aria-label="Last six balls">
              {view.ballsThisOver.length === 0 && <span className="text-sm text-slate-500">Awaiting first ball…</span>}
              {view.ballsThisOver.map((b) => (
                <BallIcon key={b.key} b={b} />
              ))}
            </div>
          </div>

          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <div className="bg-navy-900/60 rounded-xl border border-white/5 p-3">
              <div className="text-[11px] uppercase tracking-widest text-slate-500 mb-1.5">At the Crease</div>
              {striker.map((b, i) => (
                <div key={b.name} className="flex justify-between text-sm py-0.5">
                  <span className={i === 0 ? 'text-white font-medium' : 'text-slate-300'}>
                    {b.name} {b.onStrike && <span className="text-neon-400">*</span>}
                  </span>
                  <span className="tabular-nums text-slate-300">
                    {b.runs} <span className="text-slate-500">({b.balls})</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="bg-navy-900/60 rounded-xl border border-white/5 p-3">
              <div className="text-[11px] uppercase tracking-widest text-slate-500 mb-1.5">Bowling Now</div>
              {bowler ? (
                <div className="flex justify-between text-sm py-0.5">
                  <span className="text-white font-medium">{bowler.name}</span>
                  <span className="tabular-nums text-slate-300">
                    {bowler.wickets}/{bowler.runs}{' '}
                    <span className="text-slate-500">
                      ({Math.floor(bowler.balls / 6)}.{bowler.balls % 6})
                    </span>
                  </span>
                </div>
              ) : (
                <span className="text-sm text-slate-500">Bowler change…</span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:w-80 lg:border-l lg:border-white/5 lg:pl-6">
          <div className="text-[11px] uppercase tracking-widest text-slate-500 mb-2">Latest Commentary</div>
          <ul className="space-y-2 max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {view.timeline.slice(0, 5).map((b) => (
              <li key={b.key} className="text-sm text-slate-300 flex gap-2">
                <span className="text-neon-600 font-mono text-xs mt-0.5 shrink-0">
                  {b.over}.{b.ballInOver}
                </span>
                <span className="leading-snug">{b.commentary}</span>
              </li>
            ))}
            {view.timeline.length === 0 && <li className="text-sm text-slate-500">Commentary will appear here.</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}

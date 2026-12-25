import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Radio, Users } from 'lucide-react';
import { useMatchFeed, useOnlineCount } from '@/services/websocket';
import { computeScore, demoMatches } from '@/demo/demoData';
import { Scoreboard, BattingTable, BowlingTable, BallTimeline } from '@/components/Scoreboard';
import { LiveDot, BallIcon, EmptyState } from '@/components/ui';
import { FeaturedMatchCard } from '@/components/MatchCard';

export default function LiveMatch() {
  const { id = 'demo' } = useParams<{ id: string }>();
  const { balls, live, status } = useMatchFeed(id);
  const view = computeScore(balls);
  const match = demoMatches.find((m) => m.id === id) ?? demoMatches[0];
  const online = useOnlineCount();

  const statusText = useMemo(() => {
    if (status === 'live') return 'Live feed connected';
    if (status === 'demo') return live ? 'Demo simulation running' : 'Demo simulation paused';
    return 'Connecting to feed…';
  }, [status, live]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display font-bold text-2xl">
              {match.teamA.short} vs {match.teamB.short}
            </h1>
            {live && <LiveDot />}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {match.format} · {match.venue}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Users className="w-4 h-4 text-neon-400" /> {online.toLocaleString()} watching
          <span className="mx-2 text-slate-600">|</span>
          <Radio className={`w-4 h-4 ${live ? 'text-neon-400' : 'text-slate-500'}`} />
          {statusText}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="space-y-6">
          <Scoreboard view={view} teamFlag={match.teamA.flag} teamName={match.teamA.name} />

          <div className="glass-card p-5">
            <h3 className="section-title mb-3">This Over</h3>
            <div className="flex items-center gap-2 flex-wrap" aria-label="Recent deliveries">
              {view.ballsThisOver.length === 0 ? (
                <span className="text-sm text-slate-500">Awaiting the first delivery…</span>
              ) : (
                view.ballsThisOver.map((b) => <BallIcon key={b.key} b={b} />)
              )}
            </div>
            {view.partnership.balls > 0 && (
              <p className="mt-3 text-sm text-slate-400">
                Partnership: <span className="text-white font-semibold">{view.partnership.batsmen}</span> —{' '}
                <span className="text-neon-400 font-semibold">{view.partnership.runs}</span> runs off{' '}
                {view.partnership.balls} balls
              </p>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <BattingTable view={view} />
            <BowlingTable view={view} />
          </div>

          <div>
            <h2 className="section-title mb-3">Ball-by-Ball Commentary</h2>
            <BallTimeline balls={view.timeline} />
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <FeaturedMatchCard match={match} view={view} />
          <div className="glass-card p-5">
            <h3 className="section-title mb-3">Recent Partnerships</h3>
            {view.partnerships.length === 0 ? (
              <EmptyState icon={<Users className="w-5 h-5" />} title="No partnerships yet" hint="They will build as the innings progresses." />
            ) : (
              <ul className="space-y-2">
                {view.partnerships.map((p, i) => (
                  <li key={i} className="flex items-center justify-between text-sm bg-navy-900/60 border border-white/5 rounded-xl px-3 py-2">
                    <span className={p.live ? 'text-neon-400 font-medium' : 'text-slate-300'}>{p.batsmen}</span>
                    <span className="tabular-nums text-slate-400">
                      {p.runs} <span className="text-slate-500">({p.balls})</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

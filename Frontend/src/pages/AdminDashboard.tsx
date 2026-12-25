import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Shield, Play, Square, SkipForward, Radio, Users, MessageSquare,
  Bot, Lock, Activity, ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMatchFeed } from '@/services/websocket';
import { computeScore, demoMatches, demoChatSeed } from '@/demo/demoData';
import { demoEngine } from '@/demo/engine';
import { BallIcon, StatTile } from '@/components/ui';
import type { SimStatus } from '@/types';
import { apiOrDemo } from '@/services/api';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const { balls, live } = useMatchFeed('demo');
  const view = computeScore(balls);
  const [sim, setSim] = useState<SimStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSim({ running: demoEngine.isRunning('demo'), mode: 'demo', balls: demoEngine.ballCount('demo') });
  }, [live]);

  if (loading) return null;
  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const control = async (action: 'start' | 'stop' | 'single-ball') => {
    setBusy(true);
    const res = await apiOrDemo.simulate('demo', action);
    setSim(res);
    setBusy(false);
  };

  const flaggedCount = demoChatSeed.filter((m) => m.text.length > 60).length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl flex items-center gap-2">
            <Shield className="w-6 h-6 text-gold-400" /> Admin Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">Match simulation, statistics and moderation controls.</p>
        </div>
        <span className="text-[11px] font-semibold tracking-widest text-gold-400 bg-gold-500/10 border border-gold-500/30 rounded-full px-3 py-1.5">
          ADMIN SESSION
        </span>
      </div>

      {/* Simulation controls */}
      <section className="glass-card p-5">
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-neon-400" /> Demo Simulation
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button className="neon-btn text-sm" disabled={busy || !!sim?.running} onClick={() => control('start')}>
            <Play className="w-4 h-4" /> Start
          </button>
          <button className="ghost-btn text-sm" disabled={busy || !sim?.running} onClick={() => control('stop')}>
            <Square className="w-4 h-4" /> Stop
          </button>
          <button className="ghost-btn text-sm" disabled={busy} onClick={() => control('single-ball')}>
            <SkipForward className="w-4 h-4" /> Single Ball
          </button>
          <span className={`ml-auto text-xs font-semibold ${sim?.running ? 'text-neon-400' : 'text-slate-500'}`}>
            {sim?.running ? 'SIMULATION RUNNING' : 'SIMULATION PAUSED'} · {sim?.balls ?? 0} balls generated
          </span>
        </div>
        <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5">
          <Lock className="w-3 h-3" /> These actions call a server-protected endpoint in production — only admin sessions are accepted.
        </p>
      </section>

      {/* Match stats */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Runs" value={view.runs} sub="India innings" accent />
        <StatTile label="Wickets" value={view.wickets} sub="of 10" />
        <StatTile label="Overs" value={view.overs} sub={`CRR ${view.crr}`} />
        <StatTile label="Feed Status" value={<span className={live ? 'text-neon-400' : 'text-slate-400'}>{live ? 'LIVE' : 'PAUSED'}</span>} sub="ball stream" />
      </section>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Match overview */}
        <section className="glass-card p-5">
          <h2 className="section-title mb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 text-neon-400" /> Match Overview
          </h2>
          <ul className="space-y-2">
            {demoMatches.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/live/${m.id}`}
                  className="flex items-center justify-between bg-navy-900/60 border border-white/5 rounded-xl px-4 py-3 hover:border-neon-600/40 transition-colors group"
                >
                  <div>
                    <span className="font-medium text-sm">
                      {m.teamA.flag} {m.teamA.short} vs {m.teamB.short} {m.teamB.flag}
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5">{m.venue}</span>
                  </div>
                  <span className={`text-xs font-semibold ${m.live ? 'text-wicket-400' : 'text-slate-500'}`}>
                    {m.live ? 'LIVE' : m.result ? 'RESULT' : 'UPCOMING'}
                    <ChevronRight className="w-3.5 h-3.5 inline ml-1 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-1.5 flex-wrap" aria-label="Recent balls">
            {view.ballsThisOver.map((b) => (
              <BallIcon key={b.key} b={b} small />
            ))}
          </div>
        </section>

        <div className="space-y-6">
          {/* User stats */}
          <section className="glass-card p-5">
            <h2 className="section-title mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-neon-400" /> User Statistics
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <StatTile label="Registered" value="12,480" sub="+312 today" />
              <StatTile label="Online" value="1,843" sub="peak 2,204" accent />
              <StatTile label="Predictions" value="38,915" sub="today" />
            </div>
          </section>

          {/* Moderation */}
          <section className="glass-card p-5">
            <h2 className="section-title mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-neon-400" /> Chat Moderation
            </h2>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <StatTile label="Messages/hr" value="642" />
              <StatTile label="Auto-filtered" value={String(flaggedCount)} sub="AI moderation" />
              <StatTile label="Reports" value="2" sub="open" />
            </div>
            <ul className="space-y-2 max-h-44 overflow-y-auto scrollbar-thin pr-1">
              {demoChatSeed.slice(0, 4).map((m, i) => (
                <li key={i} className="flex items-start justify-between gap-3 bg-navy-900/60 border border-white/5 rounded-xl px-3 py-2 text-sm">
                  <span className="text-slate-300 leading-snug">
                    <b className="text-slate-100">{m.username}:</b> {m.text}
                  </span>
                  <span className="text-[10px] shrink-0 mt-1 bg-navy-800 border border-white/10 text-slate-400 rounded-full px-2 py-0.5">
                    OK
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5">
              <Bot className="w-3 h-3" /> AI moderation flags abuse, spam and links before they reach the room.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

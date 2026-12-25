import { Link } from 'react-router-dom';
import { Radio, Trophy, TrendingUp, MessageCircle, Sparkles, ArrowRight, Flame } from 'lucide-react';
import { useMatchFeed, useOnlineCount } from '@/services/websocket';
import { computeScore, demoMatches } from '@/demo/demoData';
import { FeaturedMatchCard, MatchCard } from '@/components/MatchCard';
import { LiveDot } from '@/components/ui';

const features = [
  { icon: Radio, title: 'Live Match Centre', desc: 'Ball-by-ball feed with every run, wicket and boundary the moment it happens.', to: '/live' },
  { icon: TrendingUp, title: 'Over Predictions', desc: 'Call the next over before it locks in — 0–5, 6–10 or 11+ runs.', to: '/predictions' },
  { icon: Trophy, title: 'Leaderboard', desc: 'Climb the fan ranks with every correct call and weekly bonus points.', to: '/leaderboard' },
  { icon: MessageCircle, title: 'Fan Chat', desc: 'Debate the DRS call, celebrate the sixes — thousands of fans online.', to: '/chat' },
  { icon: Sparkles, title: 'Ask the Match', desc: 'An AI companion that answers from the live feed, not guesswork.', to: '/ask' },
];

export default function Home() {
  const { balls, live, status } = useMatchFeed('demo');
  const view = computeScore(balls);
  const featured = demoMatches[0];
  const online = useOnlineCount();

  return (
    <div className="space-y-14 animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-navy-900/60">
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 60% 50% at 70% 20%, rgba(61,255,136,0.14), transparent), radial-gradient(ellipse 40% 40% at 20% 80%, rgba(34,229,110,0.08), transparent)',
          }}
        />
        <div className="relative px-6 py-14 sm:px-12 sm:py-20 max-w-3xl">
          <div className="flex items-center gap-3 mb-5">
            {live ? <LiveDot /> : <span className="text-[11px] tracking-widest text-slate-400 border border-white/10 rounded-full px-2.5 py-1">DEMO FEED</span>}
            <span className="text-xs text-slate-400">{online.toLocaleString()} fans online now</span>
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-6xl leading-[1.1] tracking-tight">
            Every Ball.<br />
            <span className="text-neon-400">Every Moment.</span>
          </h1>
          <p className="mt-5 text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
            Live scores, over-by-over predictions, fan chat and an AI that knows the match — all in one cinematic cricket dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/live/${featured.id}`} className="neon-btn">
              <Radio className="w-4 h-4" /> Watch Live
            </Link>
            <Link to="/predictions" className="ghost-btn">
              Make a Prediction <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-8 hidden lg:flex flex-col gap-2 rotate-6 opacity-90">
          {['6', 'W', '4', '1', '2'].map((v, i) => (
            <span
              key={i}
              className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-lg ${
                v === 'W' ? 'bg-wicket-500 text-white' : v === '6' ? 'bg-neon-600 text-navy-950' : 'bg-navy-700 border border-white/10 text-slate-200'
              }`}
            >
              {v}
            </span>
          ))}
        </div>
      </section>

      {/* Featured match */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Flame className="w-4 h-4 text-wicket-400" /> Featured Match
          </h2>
          <span className="text-xs text-slate-500">
            {status === 'live' ? 'Connected to live feed' : status === 'demo' ? 'Demo simulation feed' : 'Connecting…'}
          </span>
        </div>
        <FeaturedMatchCard match={featured} view={view} />
      </section>

      {/* Feature grid */}
      <section>
        <h2 className="section-title mb-4">More Than a Scoreboard</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <Link
              key={f.title}
              to={f.to}
              className="glass-card p-5 group hover:border-neon-600/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <span className="w-10 h-10 rounded-xl bg-neon-600/12 border border-neon-600/25 flex items-center justify-center mb-3 group-hover:shadow-[0_0_16px_rgba(61,255,136,0.3)] transition-shadow">
                <f.icon className="w-5 h-5 text-neon-400" />
              </span>
              <h3 className="font-display font-semibold">{f.title}</h3>
              <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{f.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm text-neon-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Other matches */}
      <section>
        <h2 className="section-title mb-4">All Matches</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {demoMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>
    </div>
  );
}

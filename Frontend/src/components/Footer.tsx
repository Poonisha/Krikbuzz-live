import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-navy-900/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-neon-600/15 border border-neon-600/30">
                <Zap className="w-4 h-4 text-neon-400" fill="currentColor" />
              </span>
              <span className="font-display font-bold tracking-wider">
                KRIK<span className="text-neon-400">BUZZ</span> LIVE
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-400 max-w-sm">
              Every ball. Every moment. Real-time scores, fan predictions and AI-powered match insights.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm" aria-label="Footer">
            {[
              ['Live Matches', '/live'],
              ['Predictions', '/predictions'],
              ['Leaderboard', '/leaderboard'],
              ['Fan Chat', '/chat'],
              ['Ask AI', '/ask'],
              ['Login', '/login'],
            ].map(([label, to]) => (
              <Link key={to} to={to} className="text-slate-400 hover:text-neon-400 transition-colors">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {[Twitter, Instagram, Github].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label={`Social link ${i + 1}`}
                className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-neon-400 hover:border-neon-600/50 transition-colors"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-white/5 text-xs text-slate-500">
          Demo data is simulated locally until your backend is connected. © {new Date().getFullYear()} KRIKBUZZ LIVE.
        </div>
      </div>
    </footer>
  );
}

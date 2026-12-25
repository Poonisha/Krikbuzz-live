import type { ReactNode } from 'react';

export function LiveDot({ label = 'LIVE' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-wicket-500/15 border border-wicket-500/30 text-wicket-400 text-[11px] font-bold tracking-widest px-2.5 py-1 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-wicket-500 animate-pulse-dot" />
      {label}
    </span>
  );
}

export function BallIcon({ b, small = false }: { b: { runs: number; legal: boolean; wicket: unknown; boundary: number | null; extra: string | null }; small?: boolean }) {
  const size = small ? 'w-6 h-6 text-[10px]' : 'w-9 h-9 text-xs';
  const base = `flex items-center justify-center rounded-full font-bold ${size} animate-ball-pop`;
  let cls = 'bg-navy-700 text-slate-200 border border-white/10';
  if (b.wicket) cls = 'bg-wicket-500 text-white';
  else if (b.boundary === 6) cls = 'bg-neon-600 text-navy-950';
  else if (b.boundary === 4) cls = 'bg-neon-600/25 text-neon-400 border border-neon-600/50';
  else if (b.extra === 'wd' || b.extra === 'nb') cls = 'bg-gold-500/20 text-gold-400 border border-gold-500/40';
  const label = b.wicket ? 'W' : b.extra === 'wd' ? 'wd' : b.extra === 'nb' ? 'nb' : b.runs;
  return (
    <span className={`${base} ${cls}`} title={b.wicket ? 'Wicket' : `${b.runs} run${b.runs === 1 ? '' : 's'}`}>
      {label}
    </span>
  );
}

export function StatTile({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: string; accent?: boolean }) {
  return (
    <div className="glass-card px-4 py-3">
      <div className="text-[11px] uppercase tracking-widest text-slate-400">{label}</div>
      <div className={`font-display text-xl font-bold mt-0.5 ${accent ? 'text-neon-400' : 'text-white'}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}

export function Spinner({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <span
      className={`inline-block ${className} border-2 border-neon-600/30 border-t-neon-500 rounded-full animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function SkeletonRow({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 rounded bg-navy-700/60"
          style={{
            width: `${100 - i * 12}%`,
            backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
            backgroundSize: '400px 100%',
            animation: 'shimmer 1.6s linear infinite',
          }}
        />
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-up">
      <div className="w-12 h-12 rounded-2xl bg-navy-800 border border-white/5 flex items-center justify-center text-slate-500 mb-3">
        {icon}
      </div>
      <p className="text-slate-300 font-medium">{title}</p>
      {hint && <p className="text-sm text-slate-500 mt-1 max-w-xs">{hint}</p>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="glass-card border-wicket-500/30 px-4 py-3 flex items-center justify-between gap-4">
      <p className="text-sm text-wicket-400">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-semibold text-neon-400 hover:text-neon-500">
          Retry
        </button>
      )}
    </div>
  );
}

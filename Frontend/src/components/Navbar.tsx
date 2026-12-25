import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Zap, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const links = [
  { to: '/', label: 'Home' },
  { to: '/live', label: 'Live Matches' },
  { to: '/predictions', label: 'Predictions' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/chat', label: 'Fan Chat' },
  { to: '/ask', label: 'Ask AI' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-neon-400' : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-navy-950/85 backdrop-blur-lg border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5 group" aria-label="KRIKBUZZ LIVE home">
          <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-neon-600/15 border border-neon-600/30 group-hover:shadow-[0_0_18px_rgba(61,255,136,0.4)] transition-shadow">
            <Zap className="w-5 h-5 text-neon-400" fill="currentColor" />
          </span>
          <span className="font-display font-bold tracking-wider text-lg">
            KRIK<span className="text-neon-400">BUZZ</span>
            <span className="ml-1.5 text-[10px] font-semibold bg-wicket-500/20 text-wicket-400 px-1.5 py-0.5 rounded border border-wicket-500/30 align-middle tracking-widest">
              LIVE
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/'}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3" ref={menuRef}>
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/signup" className="neon-btn text-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-white/5"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/5 bg-navy-950/95 backdrop-blur-lg animate-fade-up">
          <nav className="px-4 py-4 flex flex-col gap-1" aria-label="Mobile">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/'}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 pt-3 border-t border-white/5 flex flex-col gap-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2">
                    <span className="w-8 h-8 rounded-full bg-navy-700 flex items-center justify-center text-sm">
                      {user.avatar}
                    </span>
                    <span className="text-sm text-slate-200">{user.name}</span>
                    {user.role === 'admin' && (
                      <span className="text-[10px] font-semibold bg-gold-500/15 text-gold-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Shield className="w-3 h-3" /> ADMIN
                      </span>
                    )}
                  </div>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="ghost-btn text-sm justify-start">
                      <Shield className="w-4 h-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button onClick={signOut} className="ghost-btn text-sm justify-start text-wicket-400">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="ghost-btn text-sm">
                    <User className="w-4 h-4" /> Login
                  </Link>
                  <Link to="/signup" className="neon-btn text-sm">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-xl border border-white/10 hover:border-neon-600/50 transition-colors"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="w-7 h-7 rounded-full bg-navy-700 flex items-center justify-center text-sm">{user!.avatar}</span>
        <span className="text-sm text-slate-200 max-w-[120px] truncate">{user!.name}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-52 glass-card p-1.5 animate-fade-up"
        >
          <div className="px-3 py-2 text-xs text-slate-400 border-b border-white/5">
            Signed in as <span className="text-slate-200 font-medium">{user!.email}</span>
          </div>
          {user!.role === 'admin' && (
            <Link
              to="/admin"
              role="menuitem"
              className="flex items-center gap-2 px-3 py-2 text-sm text-gold-400 hover:bg-white/5 rounded-lg"
            >
              <Shield className="w-4 h-4" /> Admin Dashboard
            </Link>
          )}
          <button
            role="menuitem"
            onClick={() => {
              signOut();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-wicket-400 hover:bg-white/5 rounded-lg"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui';

type Mode = 'login' | 'signup';

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function AuthPage({ mode }: { mode: Mode }) {
  const isSignup = mode === 'signup';
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (isSignup && name.trim().length < 2) errs.name = 'Please enter your name (at least 2 characters).';
    if (!emailOk(email)) errs.email = 'That email address does not look right.';
    if (password.length < 8) errs.password = 'Passwords need at least 8 characters.';
    if (isSignup && confirm !== password) errs.confirm = 'Passwords do not match.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    const res = isSignup ? await signup(name.trim(), email.trim(), password) : await login(email.trim(), password);
    setBusy(false);
    if (!res.ok) {
      setFormError(res.error ?? 'Something went wrong. Please try again.');
      return;
    }
    navigate('/');
  };

  const FieldError = ({ k }: { k: string }) =>
    fieldErrors[k] ? (
      <p className="mt-1 text-xs text-wicket-400 flex items-center gap-1">
        <AlertCircle className="w-3 h-3" /> {fieldErrors[k]}
      </p>
    ) : null;

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10 animate-fade-up">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-neon-600/15 border border-neon-600/30 mb-3">
            <Zap className="w-6 h-6 text-neon-400" fill="currentColor" />
          </span>
          <h1 className="font-display font-bold text-2xl">
            {isSignup ? 'Join KRIKBUZZ LIVE' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isSignup ? 'Predict, chat and climb the fan leaderboard.' : 'Log in to keep your streak alive.'}
          </p>
        </div>

        <form onSubmit={submit} className="glass-card p-6 space-y-4" noValidate>
          {formError && (
            <div className="flex items-start gap-2 text-sm text-wicket-400 bg-wicket-500/10 border border-wicket-500/25 rounded-lg px-3 py-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {formError}
            </div>
          )}

          {isSignup && (
            <div>
              <label htmlFor="name" className="block text-sm text-slate-300 mb-1.5">Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="field-input pl-10" placeholder="Your fan name" autoComplete="name" />
              </div>
              <FieldError k="name" />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field-input pl-10" placeholder="you@example.com" autoComplete="email" />
            </div>
            <FieldError k="email" />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field-input pl-10" placeholder="8+ characters" autoComplete={isSignup ? 'new-password' : 'current-password'} />
            </div>
            <FieldError k="password" />
          </div>

          {isSignup && (
            <div>
              <label htmlFor="confirm" className="block text-sm text-slate-300 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field-input pl-10" placeholder="Repeat your password" autoComplete="new-password" />
              </div>
              <FieldError k="confirm" />
            </div>
          )}

          <button type="submit" className="neon-btn w-full" disabled={busy}>
            {busy ? <Spinner className="w-4 h-4" /> : isSignup ? 'Create Account' : 'Log In'}
          </button>

          <p className="text-center text-sm text-slate-400">
            {isSignup ? 'Already a member? ' : 'New to KRIKBUZZ? '}
            <Link to={isSignup ? '/login' : '/signup'} className="text-neon-400 font-semibold hover:text-neon-500">
              {isSignup ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </form>

        <p className="mt-4 text-center text-[11px] text-slate-500">
          Fan accounts only — admin access is granted by the platform, never chosen at signup.
        </p>
      </div>
    </div>
  );
}

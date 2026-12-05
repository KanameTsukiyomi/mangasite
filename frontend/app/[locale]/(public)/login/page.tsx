'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/lib/navigation';
import { getSupabase } from '@/lib/supabase';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';

export default function LoginPage() {
  const t      = useTranslations('auth');
  const locale = useLocale();
  const isEs   = locale === 'es';
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [resetMsg, setResetMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'oauth') {
      setError(t('oauth_error'));
    }
  }, [t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = getSupabase();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });

    if (err) {
      setError(t('login_error'));
      setLoading(false);
      return;
    }

    router.push('/');
    router.refresh();
  };

  const handleForgotPassword = async () => {
    setError('');
    setResetMsg('');
    if (!email.trim()) {
      setError(isEs ? 'Escribe tu correo primero para enviarte el enlace.' : 'Enter your email first to receive a reset link.');
      return;
    }
    setLoading(true);
    const supabase = getSupabase();
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/${locale}/profile`)}`,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setResetMsg(isEs ? 'Te enviamos un correo para restablecer tu contraseña.' : 'Password reset link sent to your email.');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="/images/logo-801toons.jpg"
            alt="801toons"
            className="w-12 h-12 rounded-xl object-cover ring-1 ring-[#f7b8d5]/50 shadow-md shadow-[#e067a0]/25 mx-auto mb-3"
          />
          <h1 className="text-2xl font-bold sakura-brand-text">801toons</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{t('login')}</p>
        </div>

        <div className="bg-[var(--color-card)] border border-[var(--color-border)]
                        rounded-2xl p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3
                            text-sm text-red-400">
              {error}
            </div>
          )}
          {resetMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3
                            text-sm text-emerald-300">
              {resetMsg}
            </div>
          )}

          <SocialAuthButtons onError={setError} disabled={loading} />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[var(--color-border)] w-full" />
            <span className="bg-[var(--color-card)] px-3 text-xs text-[var(--color-text-muted)] whitespace-nowrap">
              {t('or_email')}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                {t('email')}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)]
                           text-[var(--color-text)] rounded-lg px-3 py-2.5 text-sm
                           focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                {t('password')}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)]
                           text-[var(--color-text)] rounded-lg px-3 py-2.5 text-sm
                           focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
              <div className="mt-1.5 text-right">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-xs text-[var(--color-text-muted)] hover:text-[#f7b8d5] transition-colors"
                >
                  {isEs ? '¿Olvidaste tu contraseña?' : 'Forgot password?'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--color-primary)] text-white font-semibold
                         py-2.5 rounded-lg hover:opacity-90 transition-opacity
                         disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? '...' : t('login')}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--color-text-muted)] mt-4">
          {t('no_account')}{' '}
          <Link href="/register" className="text-[var(--color-primary)] hover:opacity-80 font-medium">
            {t('register')}
          </Link>
        </p>
      </div>
    </div>
  );
}

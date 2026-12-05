'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/lib/navigation';
import { getSupabase } from '@/lib/supabase';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';

export default function RegisterPage() {
  const t      = useTranslations('auth');
  const locale = useLocale();
  const isEs   = locale === 'es';
  const router = useRouter();
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms,   setAcceptedTerms]   = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState('');
  const [success,         setSuccess]         = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError(isEs ? 'Las contraseñas no coinciden.' : 'Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError(isEs ? 'Debes aceptar los Términos de Uso y confirmar mayoría de edad.' : 'You must accept the Terms of Service and confirm your age.');
      return;
    }

    setLoading(true);

    const supabase = getSupabase();
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { language: locale },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/${locale}`)}`,
      },
    });

    if (err) {
      setError(err.message ?? t('register_error'));
      setLoading(false);
      return;
    }

    if (!data.session) {
      setSuccess(t('check_email'));
      setLoading(false);
      return;
    }

    // Redirigir al inicio; el trigger de Supabase creará el perfil automáticamente
    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img
            src="/images/logo-801toons.jpg"
            alt="801toons"
            className="w-12 h-12 rounded-xl object-cover ring-1 ring-[#f7b8d5]/50 shadow-md shadow-[#e067a0]/25 mx-auto mb-3"
          />
          <h1 className="text-2xl font-bold sakura-brand-text">801toons</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{t('register')}</p>
        </div>

        <div className="bg-[var(--color-card)] border border-[var(--color-border)]
                        rounded-2xl p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3
                            text-sm text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3
                            text-sm text-emerald-300">
              {success}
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
                {t('password')} <span className="text-[var(--color-text-muted)]">{isEs ? '(mín. 6)' : '(min. 6)'}</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)]
                           text-[var(--color-text)] rounded-lg px-3 py-2.5 text-sm
                           focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
                {isEs ? 'Confirmar contraseña' : 'Confirm password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)]
                           text-[var(--color-text)] rounded-lg px-3 py-2.5 text-sm
                           focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-[var(--color-text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={e => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded accent-[var(--color-primary)]"
              />
              <span>
                {isEs ? 'Acepto los ' : 'I agree to the '}
                <Link href={'/terms' as any} className="text-[#f7b8d5] underline">
                  {isEs ? 'Términos de Uso' : 'Terms of Service'}
                </Link>
                {isEs ? ' y la ' : ' & '}
                <Link href={'/privacy' as any} className="text-[#f7b8d5] underline">
                  {isEs ? 'Política de Privacidad' : 'Privacy Policy'}
                </Link>
                {isEs ? ' (+18).' : ' (18+).'}
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--color-primary)] text-white font-semibold
                         py-2.5 rounded-lg hover:opacity-90 transition-opacity
                         disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? '...' : t('register')}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--color-text-muted)] mt-4">
          {t('have_account')}{' '}
          <Link href="/login" className="text-[var(--color-primary)] hover:opacity-80 font-medium">
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  );
}

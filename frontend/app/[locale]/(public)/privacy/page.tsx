import { getLocale } from 'next-intl/server';
import { Link } from '@/lib/navigation';

export default async function PrivacyPage() {
  const locale = await getLocale();
  const isEs = locale === 'es';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-[var(--color-text)]">
          {isEs ? 'Política de Privacidad' : 'Privacy Policy'}
        </h1>
        <p className="text-xs text-[var(--color-text-muted)] mt-1">
          {isEs ? 'Última actualización: diciembre 2026' : 'Last updated: December 2026'}
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5 text-sm text-[var(--color-text-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '1. Datos que recopilamos' : '1. Information We Collect'}
          </h2>
          <p>
            {isEs
              ? 'Al registrarte (mediante correo electrónico, Google o Discord), almacenamos tu correo, nombre de usuario, avatar opcional, biblioteca, historial de lectura y saldo de monedas.'
              : 'When you create an account (via email, Google, or Discord), we store your email address, username, optional avatar, library, reading history, and coin balance.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '2. Pagos y seguridad' : '2. Payments & Security'}
          </h2>
          <p>
            {isEs
              ? 'Los pagos se procesan a través de proveedores externos seguros (como PayPal). 801toons nunca almacena los números de tu tarjeta ni las credenciales de tu cuenta de PayPal.'
              : 'Payments are processed through secure third-party providers (such as PayPal). 801toons never stores your card numbers or PayPal login credentials.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '3. Cookies' : '3. Cookies'}
          </h2>
          <p>
            {isEs
              ? 'Utilizamos cookies esenciales para mantener tu sesión iniciada y recordar tu idioma preferido (inglés o español).'
              : 'We use essential cookies to keep you signed in and remember your preferred language (English or Spanish).'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '4. Eliminación de cuenta y contacto' : '4. Account Deletion & Contact'}
          </h2>
          <p>
            {isEs
              ? 'Puedes solicitar la eliminación de tu cuenta y datos personales desde la página de '
              : 'You may request deletion of your account and personal data via our '}
            <Link href={'/contact' as any} className="text-[#f7b8d5] underline">
              {isEs ? 'Contacto' : 'Contact page'}
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

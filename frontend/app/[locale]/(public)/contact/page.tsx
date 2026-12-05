import { getLocale } from 'next-intl/server';
import { Mail, ShieldCheck, Coins } from 'lucide-react';

export default async function ContactPage() {
  const locale = await getLocale();
  const isEs = locale === 'es';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-[var(--color-text)]">
          {isEs ? 'Contacto y Soporte' : 'Contact & Support'}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {isEs
            ? '¿Tienes dudas sobre monedas, tu cuenta o derechos de autor? Aquí te ayudamos.'
            : 'Questions about coins, your account, or copyright? Here is how to reach us.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#f7b8d5] font-bold">
            <Coins size={18} />
            <span>{isEs ? 'Soporte de Monedas y Pagos' : 'Coins & Billing Support'}</span>
          </div>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            {isEs
              ? 'Si completaste un pago con PayPal y tus monedas no aparecen tras recargar la página, ten a mano tu correo de cuenta y el ID de transacción.'
              : 'If you completed a PayPal payment and your coins do not appear after refreshing, please have your account email and transaction ID ready.'}
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#b8a7ed] font-bold">
            <ShieldCheck size={18} />
            <span>{isEs ? 'DMCA y Privacidad' : 'DMCA & Privacy'}</span>
          </div>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            {isEs
              ? 'Para solicitudes DMCA, retirada de contenido o eliminación de cuenta, incluye la URL exacta de la serie o tu correo registrado.'
              : 'For DMCA takedowns, content removal, or account deletion requests, please include the exact series URL or your registered email.'}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 flex items-start gap-3">
        <Mail size={20} className="text-[var(--color-primary)] mt-0.5 flex-shrink-0" />
        <div className="text-sm text-[var(--color-text-muted)] space-y-1">
          <p className="font-semibold text-[var(--color-text)]">
            {isEs ? 'Correo de contacto' : 'Contact Email'}
          </p>
          <p>
            <a href="mailto:support@801toons.xyz" className="text-[#f7b8d5] hover:underline">
              support@801toons.xyz
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

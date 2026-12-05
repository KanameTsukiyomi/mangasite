import { getLocale } from 'next-intl/server';
import { Link } from '@/lib/navigation';

export default async function TermsPage() {
  const locale = await getLocale();
  const isEs = locale === 'es';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-[var(--color-text)]">
          {isEs ? 'Términos de Uso' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-[var(--color-text-muted)] mt-1">
          {isEs ? 'Última actualización: diciembre 2026' : 'Last updated: December 2026'}
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5 text-sm text-[var(--color-text-muted)] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '1. Aceptación y requisito de edad (+18)' : '1. Acceptance & Age Requirement (18+)'}
          </h2>
          <p>
            {isEs
              ? 'Al acceder o crear una cuenta en 801toons (801toons.xyz), aceptas estos Términos de Uso. Algunas series contienen contenido adulto (+18). Debes tener al menos 18 años (o la mayoría de edad legal en tu país) para acceder a dicho contenido y realizar compras.'
              : 'By accessing or creating an account on 801toons (801toons.xyz), you agree to these Terms of Service. Certain series contain mature (18+) content. You must be at least 18 years old (or the age of majority in your jurisdiction) to view mature content or purchase coins.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '2. Monedas y compras digitales' : '2. Coins & Digital Purchases'}
          </h2>
          <p>
            {isEs
              ? 'Las monedas de 801toons son créditos digitales para desbloquear capítulos anticipados o de pago. Las monedas no caducan mientras tu cuenta esté activa. Una vez que utilizas monedas para desbloquear un capítulo, la transacción es definitiva. Para problemas con un pago duplicado o error técnico, contáctanos dentro de los 7 días siguientes.'
              : '801toons Coins are digital credits used to unlock early-access or paid chapters. Coins do not expire while your account remains active. Once coins are spent to unlock a chapter, the unlock is final. For duplicate charges or technical billing issues, please contact us within 7 days.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '3. Conducta del usuario' : '3. User Conduct'}
          </h2>
          <p>
            {isEs
              ? 'No está permitido redistribuir capítulos desbloqueados, usar bots o scrapers automatizados, ni publicar comentarios abusivos o spam. Nos reservamos el derecho de suspender cuentas que incumplan estas normas.'
              : 'You may not redistribute unlocked chapters, use automated scrapers/bots, or post abusive comments or spam. We reserve the right to suspend accounts that violate these rules.'}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            {isEs ? '4. Derechos de autor (DMCA)' : '4. Copyright & DMCA'}
          </h2>
          <p>
            {isEs
              ? 'Respetamos los derechos de autor. Si eres titular de derechos y deseas solicitar la retirada de algún contenido, visita nuestra página de '
              : 'We respect intellectual property rights. If you are a rights holder and wish to submit a takedown request, please visit our '}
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

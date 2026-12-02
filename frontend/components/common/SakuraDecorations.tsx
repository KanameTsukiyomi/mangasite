'use client';

import { usePathname } from '@/lib/navigation';

/**
 * Flor de cerezo (sakura) de 5 pétalos en SVG nítido — reutilizable en títulos y acentos.
 */
export function SakuraBlossom({
  size = 18,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sakuraPetalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe4f1" />
          <stop offset="65%" stopColor="#f5a8cb" />
          <stop offset="100%" stopColor="#c7b2f5" />
        </linearGradient>
      </defs>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M16 15 C12.2 10.5 11.4 5.2 14.3 3.2 C15.1 2.7 15.6 3.7 16 4.7 C16.4 3.7 16.9 2.7 17.7 3.2 C20.6 5.2 19.8 10.5 16 15 Z"
          fill="url(#sakuraPetalGrad)"
          stroke="#f8cfe2"
          strokeOpacity="0.65"
          strokeWidth="0.6"
          transform={`rotate(${angle} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="2.2" fill="#f7c88d" />
      <circle cx="16" cy="16" r="1" fill="#e067a0" />
    </svg>
  );
}

const PETALS = [
  { left: '6%',  size: 13, duration: '15s', delay: '0s',    sway: '4.8s', drift: '65px',  opacity: 0.55 },
  { left: '16%', size: 10, duration: '19s', delay: '-4s',   sway: '5.5s', drift: '-40px', opacity: 0.42 },
  { left: '28%', size: 15, duration: '17s', delay: '-9s',   sway: '4.4s', drift: '85px',  opacity: 0.5 },
  { left: '41%', size: 11, duration: '21s', delay: '-2s',   sway: '6.1s', drift: '-55px', opacity: 0.38 },
  { left: '54%', size: 14, duration: '16s', delay: '-11s',  sway: '5.0s', drift: '75px',  opacity: 0.48 },
  { left: '67%', size: 10, duration: '20s', delay: '-6s',   sway: '5.8s', drift: '-45px', opacity: 0.42 },
  { left: '79%', size: 15, duration: '18s', delay: '-13s',  sway: '4.6s', drift: '60px',  opacity: 0.52 },
  { left: '91%', size: 12, duration: '16s', delay: '-3s',   sway: '5.2s', drift: '-70px', opacity: 0.46 },
];

/**
 * Decoración ambiental de cerezos:
 * - Ramas de sakura delicadas en las esquinas superiores
 * - Pétalos suaves cayendo lentamente
 * Se oculta automáticamente dentro del lector de capítulos (/read) para no distraer.
 */
export function SakuraDecorations() {
  const pathname = usePathname();
  if (pathname?.includes('/chapter/') || pathname?.includes('/read')) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* ── Rama de cerezo esquina superior izquierda ── */}
      <svg
        className="absolute top-14 -left-4 w-56 sm:w-72 opacity-40"
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-10 18 C45 26, 98 48, 165 44 C198 42, 224 28, 255 12"
          stroke="#8a6889"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M72 34 C96 58, 118 82, 146 98"
          stroke="#8a6889"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M150 44 C172 62, 192 70, 214 68"
          stroke="#8a6889"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Flores en la rama */}
        <g transform="translate(34, 18) scale(1.15)"><BlossomNode /></g>
        <g transform="translate(96, 40) scale(0.9)"><BlossomNode /></g>
        <g transform="translate(148, 42) scale(1.05)"><BlossomNode /></g>
        <g transform="translate(132, 86) scale(0.85)"><BlossomNode /></g>
        <g transform="translate(212, 26) scale(0.95)"><BlossomNode /></g>
        <g transform="translate(198, 66) scale(0.75)"><BlossomNode /></g>
        {/* Destellos */}
        <path d="M68 78 L70 83 L75 85 L70 87 L68 92 L66 87 L61 85 L66 83 Z" fill="#ffe6f2" fillOpacity="0.6" />
        <path d="M178 18 L179.5 22 L183.5 23.5 L179.5 25 L178 29 L176.5 25 L172.5 23.5 L176.5 22 Z" fill="#dcd0ff" fillOpacity="0.65" />
      </svg>

      {/* ── Rama de cerezo esquina superior derecha (espejo) ── */}
      <svg
        className="absolute top-14 -right-4 w-56 sm:w-72 opacity-40 -scale-x-100"
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-10 18 C45 26, 98 48, 165 44 C198 42, 224 28, 255 12"
          stroke="#8a6889"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M72 34 C96 58, 118 82, 146 98"
          stroke="#8a6889"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <g transform="translate(38, 20) scale(1.1)"><BlossomNode /></g>
        <g transform="translate(104, 42) scale(0.95)"><BlossomNode /></g>
        <g transform="translate(158, 40) scale(1.0)"><BlossomNode /></g>
        <g transform="translate(136, 90) scale(0.8)"><BlossomNode /></g>
        <g transform="translate(216, 24) scale(0.85)"><BlossomNode /></g>
        <path d="M84 82 L85.5 86 L89.5 87.5 L85.5 89 L84 93 L82.5 89 L78.5 87.5 L82.5 86 Z" fill="#ffe6f2" fillOpacity="0.6" />
      </svg>

      {/* ── Pétalos suaves cayendo ── */}
      {PETALS.map((p, idx) => (
        <span
          key={idx}
          className="sakura-petal"
          style={{
            left: p.left,
            ['--petal-duration' as any]: p.duration,
            ['--petal-delay' as any]: p.delay,
            ['--sway-duration' as any]: p.sway,
            ['--petal-drift' as any]: p.drift,
            ['--petal-opacity' as any]: p.opacity,
          }}
        >
          <svg
            width={p.size}
            height={p.size}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 18 C4.5 14 2.5 8.5 5.5 4.2 C7.2 1.8 9.2 3.2 10 5.4 C10.8 3.2 12.8 1.8 14.5 4.2 C17.5 8.5 15.5 14 10 18 Z"
              fill={idx % 2 === 0 ? '#f9bdd8' : '#d8c7ff'}
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

function BlossomNode() {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -1 C-4.2 -6 -4.8 -12.2 -1.6 -14.2 C-0.8 -14.7 -0.3 -13.5 0 -12.4 C0.3 -13.5 0.8 -14.7 1.6 -14.2 C4.8 -12.2 4.2 -6 0 -1 Z"
          fill="#f9c7df"
          fillOpacity="0.88"
          stroke="#ffeaf4"
          strokeWidth="0.6"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="2.4" fill="#f6c48a" />
      <circle cx="0" cy="0" r="1.1" fill="#d95b96" />
    </g>
  );
}

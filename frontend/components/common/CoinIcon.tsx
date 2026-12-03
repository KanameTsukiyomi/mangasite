/**
 * Ícono SVG de moneda dorada — se ve nítido en cualquier sistema operativo (Windows 10/11, Mac, móvil)
 * sin depender de emojis del sistema.
 */
export function CoinIcon({
  size = 15,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block flex-shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="coinGoldGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#coinGoldGrad)" stroke="#fef3c7" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="7.2" fill="none" stroke="#92400e" strokeOpacity="0.45" strokeWidth="1.2" />
      <path
        d="M12 7.2L13.15 10.1L16.2 10.35L13.85 12.35L14.6 15.35L12 13.7L9.4 15.35L10.15 12.35L7.8 10.35L10.85 10.1L12 7.2Z"
        fill="#fffbeb"
        fillOpacity="0.92"
      />
    </svg>
  );
}

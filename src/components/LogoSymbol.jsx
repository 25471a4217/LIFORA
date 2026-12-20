export default function LogoSymbol({ id = 'lifora', size = 40 }) {
  const bgId = `liforaBg_${id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6c8b73" />
          <stop offset="100%" stopColor="#465f4c" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="26" fill={`url(#${bgId})`} />
      <path
        d="M32 25 L32 72 Q32 76 36 76 L69 76"
        fill="none"
        stroke="#FBF8F3"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="67" cy="33" r="8" fill="#D9B08C" />
      <circle cx="52" cy="52" r="4" fill="#B8CBB9" opacity="0.9" />
    </svg>
  );
}

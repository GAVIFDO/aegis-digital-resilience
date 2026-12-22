export default function ShieldMark({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aegis-mark-shell" x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26262D" />
          <stop offset="50%" stopColor="#141416" />
          <stop offset="100%" stopColor="#0A0A0B" />
        </linearGradient>
        <linearGradient id="aegis-mark-edge" x1="6" y1="4" x2="30" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF7A3D" />
          <stop offset="48%" stopColor="#FF4D00" />
          <stop offset="100%" stopColor="#5C1F04" />
        </linearGradient>
      </defs>
      <path
        d="M18 3L30 8.2V17.4C30 24.4 24.9 30.1 18 32.5C11.1 30.1 6 24.4 6 17.4V8.2L18 3Z"
        fill="url(#aegis-mark-shell)"
        stroke="url(#aegis-mark-edge)"
        strokeWidth="1.5"
      />
      <path
        d="M18 7.5L26 11V17.2C26 22.1 22.6 26.2 18 28.1V7.5Z"
        fill="rgba(255, 77, 0, 0.08)"
      />
      <path
        d="M18 10.2L23.2 21.8H20.4L18 16L15.6 21.8H12.8L18 10.2Z"
        fill="#F4F4F5"
      />
      <path
        d="M15.8 18.7H20.2L19.4 20.5H16.6L15.8 18.7Z"
        fill="#FF4D00"
      />
    </svg>
  );
}

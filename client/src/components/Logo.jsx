// src/components/Logo.jsx
// Reusable Sweety logo with rounded teal/blue blood-drop & pulse icon.

export default function Logo({ size = 34, showText = true }) {
  return (
    <span className="sweety-logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sweety-drop-grad" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
        </defs>
        <path
          d="M32 6C32 6 12 27.5 12 40C12 51.0457 20.9543 60 32 60C43.0457 60 52 51.0457 52 40C52 27.5 32 6 32 6Z"
          fill="url(#sweety-drop-grad)"
        />
        <path
          d="M19 41H25L28 33L33 47L37 37L40 41H45"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && <span className="sweety-logo-text">Sweety</span>}
    </span>
  );
}

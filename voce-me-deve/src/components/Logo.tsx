export function Logo() {
  return (
    <svg className="hero-logo" viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#f25c54" />
      <path d="M32 50 C18 40 12 33 12 25 a10 10 0 0 1 20-3 a10 10 0 0 1 20 3 c0 8-6 15-20 25z" fill="#fff7ef" />
      <text x="32" y="36" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="900" fill="#f25c54" textAnchor="middle">
        $
      </text>
    </svg>
  );
}

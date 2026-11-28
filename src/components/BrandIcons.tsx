type IconProps = { className?: string };

export function InstagramIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zM17.75 6a1.25 1.25 0 1 1-1.25 1.25A1.25 1.25 0 0 1 17.75 6z" />
    </svg>
  );
}

export function GoogleMapsIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M12 2c-3.9 0-7 3.1-7 7 0 5.25 7 13 7 13s7-7.75 7-13c0-3.9-3.1-7-7-7z"
      />
      <circle cx="12" cy="9" r="2.6" fill="#fff" />
      <path fill="#34A853" d="M5.2 20.2 9.8 9.4l2.2 5.3z" opacity=".9" />
      <path fill="#FBBC04" d="m12 14.7 2.1-5.1 4.7 10.6z" opacity=".95" />
      <path fill="#EA4335" d="M12 2v7.2L9.4 6.8A6.9 6.9 0 0 1 12 2z" opacity=".9" />
    </svg>
  );
}

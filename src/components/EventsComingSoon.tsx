/** Shown wherever events would appear when there are none. */
export function EventsComingSoon({ className = "" }: { className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      <p className="font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
        Events coming soon
      </p>
      <p className="mt-2 text-sm font-semibold tracking-wide text-white/55">Stay tuned</p>
    </div>
  );
}

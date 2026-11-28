import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  accent?: "pink" | "orange" | "blue" | "green";
};

export function SoftBorder({ children, className = "", accent = "pink" }: Props) {
  return (
    <div className={`soft-border relative p-[1.5px] ${className}`} data-accent={accent}>
      <div className="soft-border-spin absolute inset-0 overflow-hidden rounded-[1.75rem]" aria-hidden>
        <div className="soft-border-conic absolute inset-[-50%]" />
      </div>
      <div className="soft-border-haze absolute -inset-3 rounded-[2rem] opacity-60 blur-xl" aria-hidden />
      <div className="relative overflow-hidden rounded-[1.65rem] bg-bg-2/95">{children}</div>
    </div>
  );
}

import Image from "next/image";
import { brand } from "@/lib/brand";

type Props = {
  variant?: "white" | "black";
  className?: string;
  priority?: boolean;
  /** Full lockup (oval + wordmark in the PNG). */
  full?: boolean;
};

/** Nav mark: oval icon with small all-caps TRIBECA under it. */
export function BrandMark({
  variant = "white",
  priority,
  className = "",
}: {
  variant?: "white" | "black";
  priority?: boolean;
  className?: string;
}) {
  const src = variant === "white" ? brand.logoMarkWhite : brand.logoMarkBlack;
  const label =
    variant === "white" ? "text-white/90" : "text-ink/90";
  return (
    <span className={`relative inline-flex flex-col items-center gap-0.5 ${className}`}>
      <Image
        src={src}
        alt="Tribeca Cafe"
        width={40}
        height={66}
        priority={priority}
        className="h-9 w-auto md:h-10"
      />
      <span
        className={`text-[8px] font-extrabold leading-none tracking-[0.22em] uppercase ${label}`}
      >
        Tribeca
      </span>
    </span>
  );
}

export function BrandLogo({
  variant = "white",
  className = "h-10 w-auto",
  priority,
  full = true,
}: Props) {
  if (!full) {
    return <BrandMark variant={variant} priority={priority} className={className} />;
  }
  const src = variant === "white" ? brand.logoWhite : brand.logoBlack;
  return (
    <Image
      src={src}
      alt="Tribeca Cafe"
      width={220}
      height={320}
      priority={priority}
      className={className}
    />
  );
}

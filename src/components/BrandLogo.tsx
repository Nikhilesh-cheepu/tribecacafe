import Image from "next/image";
import { brand } from "@/lib/brand";

type Props = {
  variant?: "white" | "black";
  className?: string;
  priority?: boolean;
};

export function BrandLogo({ variant = "white", className = "h-10 w-auto", priority }: Props) {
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

/**
 * Railway: private DATABASE_URL (*.railway.internal) vs public DATABASE_PUBLIC_URL.
 * Vercel / local must use the public proxy URL.
 */
/** Railway proxy certs need libpq-compat SSL (same idea as Bassik/Firefly). */
function withRailwaySsl(url: string): string {
  if (!url) return url;
  if (!/\.rlwy\.net|railway\.internal/i.test(url)) return url;
  let next = url
    .replace(/([?&])sslmode=[^&]*/gi, "")
    .replace(/([?&])uselibpqcompat=[^&]*/gi, "")
    .replace(/\?&/g, "?")
    .replace(/[?&]$/g, "");
  const join = next.includes("?") ? "&" : "?";
  return `${next}${join}uselibpqcompat=true&sslmode=require`;
}

export function resolveDatabaseUrl(): string {
  const privateUrl = process.env.DATABASE_URL?.trim() ?? "";
  const publicUrl = process.env.DATABASE_PUBLIC_URL?.trim() ?? "";
  const onRailwayRuntime = Boolean(process.env.RAILWAY_ENVIRONMENT);

  const looksLikeInternalOnly =
    privateUrl.includes("railway.internal") || /\.internal(?::|\/)?/i.test(privateUrl);

  if (process.env.VERCEL && publicUrl) {
    return withRailwaySsl(publicUrl);
  }

  if (looksLikeInternalOnly && publicUrl && !onRailwayRuntime) {
    return withRailwaySsl(publicUrl);
  }

  if (privateUrl) {
    return withRailwaySsl(privateUrl);
  }

  return withRailwaySsl(publicUrl);
}

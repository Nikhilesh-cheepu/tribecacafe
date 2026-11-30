/** Web Share API with clipboard fallback. */
export async function shareOrCopy(input: {
  title: string;
  text?: string;
  url: string;
}): Promise<"shared" | "copied"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: input.title,
        text: input.text,
        url: input.url,
      });
      return "shared";
    } catch (e) {
      // User cancel — don't fall through as error noise if AbortError
      if (e instanceof DOMException && e.name === "AbortError") throw e;
    }
  }
  await navigator.clipboard.writeText(input.url);
  return "copied";
}

export function absoluteUrl(path: string) {
  if (typeof window === "undefined") return path;
  try {
    return new URL(path, window.location.origin).toString();
  } catch {
    return path;
  }
}

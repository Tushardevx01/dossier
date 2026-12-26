/**
 * Pure credential utilities safe for both client and server components.
 */

/**
 * Convert a credential title into a clean, URL-safe slug.
 *
 * Example:
 * "Agentic AI Certified Foundations Associate" -> "agentic-ai-certified-foundations-associate"
 */
export function slugifyTitle(title: string): string {
  if (!title) return "";
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Format a date in uppercase editorial style: "23 AUG 2026".
 * Uses UTC to avoid timezone shifts and React hydration mismatches.
 */
export function formatEditorialDate(dateInput: Date | string): string {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = d
      .toLocaleString("en-US", { month: "short", timeZone: "UTC" })
      .toUpperCase();
    const year = d.getUTCFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return String(dateInput);
  }
}

/**
 * Format a date in standard full style: "August 23, 2026".
 * Uses UTC to avoid timezone shifts and React hydration mismatches.
 */
export function formatFullDate(dateInput: Date | string): string {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return String(dateInput);
  }
}

/**
 * Format validity expiration style: "August 2028".
 * Uses UTC to avoid timezone shifts and React hydration mismatches.
 */
export function formatValidityDate(dateInput: Date | string): string {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return String(dateInput);
  }
}

/**
 * Format a date in card style: "Aug 26, 2026".
 * Uses UTC to avoid timezone shifts and React hydration mismatches.
 */
export function formatCardDate(dateInput: Date | string): string {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return String(dateInput);
  }
}

export function isImageCredentialAsset(
  url: string | null | undefined,
): boolean {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return (
    clean.endsWith(".png") ||
    clean.endsWith(".jpg") ||
    clean.endsWith(".jpeg") ||
    clean.endsWith(".webp") ||
    clean.endsWith(".gif") ||
    clean.endsWith(".svg")
  );
}

/**
 * Resolve a credential objectLink (external URL or relative R2 key) to a safe
 * browser-accessible URL, routing relative R2 keys through the download API.
 */
export function resolveCredentialAssetUrl(
  credentialId: number,
  objectLink: string | null | undefined,
  inline = false,
): string | null {
  if (!objectLink?.trim()) return null;
  const trimmed = objectLink.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const suffix = inline ? "?inline=true" : "";
  return `/api/credentials/${credentialId}/download${suffix}`;
}

/**
 * Validate and normalize an external verification link to an HTTP(S) URL.
 * Rejects dangerous URI schemes such as javascript: or data:.
 */
export function toSafeHttpUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const trimmed = url.trim();

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

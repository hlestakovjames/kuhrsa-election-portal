/**
 * Format institutional timestamps consistently in the KUHRSA timezone.
 * API instants remain UTC; this helper is presentation-only.
 */
export function formatInstitutionalDate(value?: string | Date | null): string {
  if (!value) return "Not recorded";
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(date);
}

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function guestEmail(username: string, eventId: string): string {
  return `${normalizeUsername(username)}@guests.${eventId}.local`;
}

export function adminEmail(username: string, eventId: string): string {
  return `${normalizeUsername(username)}@admin.${eventId}.local`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

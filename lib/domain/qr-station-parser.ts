const STATION_ID_PATTERN = /^[A-Za-z0-9_-]{3,40}$/;

function extractFromPathname(pathname: string): string | null {
  const segments = pathname.split("/").filter(Boolean);
  const chargerIdx = segments.findIndex(
    (seg) => seg.toLowerCase() === "charger"
  );
  if (chargerIdx === -1) return null;

  const candidate = decodeURIComponent(segments[chargerIdx + 1] ?? "").trim();
  if (!STATION_ID_PATTERN.test(candidate)) return null;
  return candidate.toUpperCase();
}

export function parseStationIdFromQrPayload(rawPayload: string): string | null {
  const trimmed = rawPayload.trim();
  if (!trimmed) return null;

  if (STATION_ID_PATTERN.test(trimmed)) {
    return trimmed.toUpperCase();
  }

  if (trimmed.startsWith("/")) {
    const withoutQuery = trimmed.split("?")[0]?.split("#")[0] ?? "";
    return extractFromPathname(withoutQuery);
  }

  try {
    const parsedUrl = new URL(trimmed);
    return extractFromPathname(parsedUrl.pathname);
  } catch {
    return null;
  }
}

export function buildStationQrUrl(origin: string, stationId: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/charger/${encodeURIComponent(stationId.trim())}`;
}

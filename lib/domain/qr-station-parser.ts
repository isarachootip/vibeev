const STATION_ID_PATTERN = /^[A-Za-z0-9_-]{3,40}$/;
const CONNECTOR_ID_PATTERN = /^[A-Za-z0-9_-]{1,16}$/;

export interface ParsedQrStationTarget {
  stationId: string;
  connectorId?: string;
}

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

function sanitizeConnectorParam(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!CONNECTOR_ID_PATTERN.test(trimmed)) return undefined;
  return trimmed.toUpperCase();
}

export function parseQrStationTarget(
  rawPayload: string
): ParsedQrStationTarget | null {
  const trimmed = rawPayload.trim();
  if (!trimmed) return null;

  if (STATION_ID_PATTERN.test(trimmed)) {
    return { stationId: trimmed.toUpperCase() };
  }

  if (trimmed.startsWith("/")) {
    const [pathPart, queryPart] = trimmed.split("#")[0]?.split("?") ?? [""];
    const stationId = extractFromPathname(pathPart ?? "");
    if (!stationId) return null;
    const params = new URLSearchParams(queryPart ?? "");
    const connectorId = sanitizeConnectorParam(params.get("connector"));
    return connectorId ? { stationId, connectorId } : { stationId };
  }

  try {
    const parsedUrl = new URL(trimmed);
    const stationId = extractFromPathname(parsedUrl.pathname);
    if (!stationId) return null;
    const connectorId = sanitizeConnectorParam(
      parsedUrl.searchParams.get("connector")
    );
    return connectorId ? { stationId, connectorId } : { stationId };
  } catch {
    return null;
  }
}

export function parseStationIdFromQrPayload(rawPayload: string): string | null {
  return parseQrStationTarget(rawPayload)?.stationId ?? null;
}

export function buildStationQrUrl(
  origin: string,
  stationId: string,
  connectorId?: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const baseUrl = `${cleanOrigin}/charger/${encodeURIComponent(stationId.trim())}`;
  const cleanConn = connectorId?.trim();
  if (!cleanConn) return baseUrl;
  return `${baseUrl}?connector=${encodeURIComponent(cleanConn)}`;
}

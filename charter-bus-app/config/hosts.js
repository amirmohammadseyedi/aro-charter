/** Host/domain allowlist — http, https, IP, localhost. */

export const SERVER_IP = "194.5.192.244";

export const FRONTEND_HOST = "charter.arobus.net";
export const BACKEND_HOST = "api-charter.arobus.net";

export const ALLOWED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  FRONTEND_HOST,
  BACKEND_HOST,
  SERVER_IP,
];

const SCHEMES = ["http", "https"];

function origin(host, scheme, port) {
  if (port && !((scheme === "http" && port === 80) || (scheme === "https" && port === 443))) {
    return `${scheme}://${host}:${port}`;
  }
  return `${scheme}://${host}`;
}

export function frontendOrigins() {
  const origins = [];
  for (const scheme of SCHEMES) {
    origins.push(origin(FRONTEND_HOST, scheme));
    origins.push(origin(SERVER_IP, scheme, 8083));
    origins.push(origin("localhost", scheme, 8083));
    origins.push(origin("127.0.0.1", scheme, 8083));
  }
  return origins;
}

export function backendOrigins() {
  const origins = [];
  for (const scheme of SCHEMES) {
    origins.push(origin(BACKEND_HOST, scheme));
    origins.push(origin(SERVER_IP, scheme, 8082));
    origins.push(origin("localhost", scheme, 8082));
    origins.push(origin("127.0.0.1", scheme, 8082));
  }
  return origins;
}

export function mergeAllowedHosts(extra = "") {
  const hosts = new Set(ALLOWED_HOSTNAMES);
  for (const host of extra.split(",")) {
    const trimmed = host.trim();
    if (trimmed) hosts.add(trimmed);
  }
  return [...hosts];
}

/** Pick API base URL from env or current page host/protocol. */
export function resolveBackendUrl(env = import.meta.env) {
  const fromEnv = (env.VITE_BACKEND_DOMAIN || env.VITE_BACKEND_URL || "").replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  if (typeof window === "undefined") {
    return `https://${BACKEND_HOST}`;
  }

  const { hostname, protocol } = window.location;

  if (hostname === FRONTEND_HOST || hostname === BACKEND_HOST) {
    return `${protocol}//${BACKEND_HOST}`;
  }

  if (hostname === SERVER_IP) {
    return `${protocol}//${SERVER_IP}:8082`;
  }

  return "http://localhost:8082";
}

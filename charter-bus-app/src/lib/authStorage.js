const KEYS = {
  passenger: {
    access: "passenger_access",
    refresh: "passenger_refresh",
    user: "passenger_user",
  },
  supplier: {
    access: "supplier_access",
    refresh: "supplier_refresh",
    user: "supplier_user",
  },
};

export function saveAuth(role, data) {
  const k = KEYS[role];
  localStorage.setItem(k.access, data.access);
  localStorage.setItem(k.refresh, data.refresh);
  localStorage.setItem(k.user, JSON.stringify(data.user));
}

export function getAccessToken(role) {
  return localStorage.getItem(KEYS[role].access);
}

export function getUser(role) {
  const raw = localStorage.getItem(KEYS[role].user);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuth(role) {
  const k = KEYS[role];
  localStorage.removeItem(k.access);
  localStorage.removeItem(k.refresh);
  localStorage.removeItem(k.user);
}

export function isAuthed(role) {
  return Boolean(getAccessToken(role));
}

import { apiRequest } from "./client.js";
import { getAccessToken } from "../lib/authStorage.js";
import { normalizeJalaliDate } from "../utils/persian.js";

function authHeaders(role) {
  const token = getAccessToken(role);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function mapRequest(r) {
  return {
    ...r,
    jDate: normalizeJalaliDate(r.jDate) || r.jDate,
    returnDate: r.returnDate ? (normalizeJalaliDate(r.returnDate) || r.returnDate) : null,
  };
}

function mapRequests(data) {
  return Array.isArray(data) ? data.map(mapRequest) : data;
}

export function fetchPassengerRequests() {
  return apiRequest("/demand/requests/", { headers: authHeaders("passenger") }).then(mapRequests);
}

export function createPassengerRequest(body) {
  return apiRequest("/demand/requests/", {
    method: "POST",
    body: JSON.stringify(body),
    headers: authHeaders("passenger"),
  }).then(mapRequest);
}

export function updatePassengerRequest(id, body) {
  return apiRequest(`/demand/requests/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
    headers: authHeaders("passenger"),
  }).then(mapRequest);
}

export function fetchSupplierRequests() {
  return apiRequest("/supply/requests/", { headers: authHeaders("supplier") }).then(mapRequests);
}

export function updateSupplierRequest(id, body) {
  return apiRequest(`/supply/requests/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
    headers: authHeaders("supplier"),
  }).then(mapRequest);
}

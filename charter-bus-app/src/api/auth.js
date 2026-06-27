import { apiRequest } from "./client.js";

export function passengerSignup(phone, password) {
  return apiRequest("/demand/auth/signup/", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

export function passengerLogin(phone, password) {
  return apiRequest("/demand/auth/login/", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

export function supplierSignup(phone, password) {
  return apiRequest("/supply/auth/signup/", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

export function supplierLogin(phone, password) {
  return apiRequest("/supply/auth/login/", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
}

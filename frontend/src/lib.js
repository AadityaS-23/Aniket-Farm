/* ===================================================================
   Central api() helper + the exact helpers/validators from the original.
   The base URL comes from VITE_API_BASE_URL; empty => demo mode.
=================================================================== */

export const API_ENDPOINT = import.meta.env.VITE_API_BASE_URL || "";
export const LIVE = !!API_ENDPOINT;

/* POST JSON to the backend (text/plain body avoids a CORS preflight) */
export function api(action, payload) {
  return fetch(API_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(Object.assign({ action: action }, payload)),
  }).then(function (r) {
    return r.json();
  });
}

export function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
export function validPhone(v) {
  return v.replace(/\D/g, "").length >= 10;
}
export function money(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

export const PAGES = [
  "home",
  "overview",
  "pricing",
  "contact",
  "login",
  "signup",
  "book",
  "admin",
];
export const GATED = { book: "client", admin: "admin" };

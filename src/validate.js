/** Input validation for the region search box. */
const ALLOWED = /^[\p{L}\p{M}\s.,'-]{2,60}$/u;

export function validateQuery(query) {
  const value = String(query ?? "").trim();
  return ALLOWED.test(value) ? { ok: true, value } : { ok: false, value: "" };
}

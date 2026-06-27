const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizePhone(input) {
  let s = String(input).trim().replace(/\s/g, "");
  s = s.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  s = s.replace(/\D/g, "");
  if (s.startsWith("98") && s.length === 12) s = "0" + s.slice(2);
  return s;
}

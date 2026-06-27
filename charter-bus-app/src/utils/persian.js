import { fromGregorian } from "./jalali.js";

export const FA = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
export const toFa = (s) => String(s).replace(/[0-9]/g, (d) => FA[+d]);
export const J_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
export const WD_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
export const pad2 = (n) => String(n).padStart(2, "0");

/** تبدیل آبجکت/API به { jy, jm, jd } با عدد معتبر */
export function normalizeJalaliDate(d) {
  if (!d || typeof d !== "object") return null;
  const jy = Number(d.jy);
  const jm = Number(d.jm);
  const jd = Number(d.jd);
  if (!Number.isFinite(jy) || !Number.isFinite(jm) || !Number.isFinite(jd)) return null;
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;
  return { jy, jm, jd };
}

export function jalaliMonthName(jm) {
  if (jm >= 1 && jm <= 12) return J_MONTHS[jm - 1];
  return null;
}

export const fmtDateLong = (d) => {
  const j = normalizeJalaliDate(d);
  if (!j) return "—";
  const month = jalaliMonthName(j.jm);
  if (!month) return toFa(`${j.jy}/${pad2(j.jm)}/${pad2(j.jd)}`);
  return `${toFa(j.jd)} ${month} ${toFa(j.jy)}`;
};

export const fmtDateShort = (d) => {
  const j = normalizeJalaliDate(d);
  if (!j) return "—";
  return toFa(`${j.jy}/${pad2(j.jm)}/${pad2(j.jd)}`);
};

export const fmtTime = (t) => (t ? toFa(t) : "—");
export const fmtToman = (n) => (n || n === 0)
  ? `${toFa(Number(n).toLocaleString("en-US"))} تومان` : "—";

export function nowStamp() {
  const d = new Date();
  const j = fromGregorian(d);
  return toFa(`${j.jy}/${pad2(j.jm)}/${pad2(j.jd)} • ${pad2(d.getHours())}:${pad2(d.getMinutes())}`);
}

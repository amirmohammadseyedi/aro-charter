import { monthLen } from "../utils/jalali.js";
import { normalizeJalaliDate, pad2 } from "../utils/persian.js";

const TIME_RE = /^(\d{2}):(\d{2})(?::\d{2})?$/;

export function normalizeTimeForApi(time) {
  if (!time || typeof time !== "string") {
    throw new Error("ساعت را از لیست انتخاب کنید.");
  }
  const match = TIME_RE.exec(time.trim());
  if (!match) {
    throw new Error("فرمت ساعت نامعتبر است — ساعت و دقیقه را انتخاب کنید.");
  }
  return `${match[1]}:${match[2]}:00`;
}

export function isValidTimeValue(time) {
  return typeof time === "string" && TIME_RE.test(time.trim());
}

export function formatJalaliForApi(date) {
  const j = normalizeJalaliDate(date);
  if (!j) {
    throw new Error("تاریخ نامعتبر است — دوباره از تقویم انتخاب کنید.");
  }
  const maxDay = monthLen(j.jy, j.jm);
  if (j.jd > maxDay) {
    throw new Error(`روز انتخاب‌شده برای این ماه نامعتبر است (۱ تا ${maxDay}).`);
  }
  return `${j.jy}-${pad2(j.jm)}-${pad2(j.jd)}`;
}

export function formToApiPayload(form) {
  const needsReturn = form.charterType === "roundtrip" || form.charterType === "disposal";

  const payload = {
    origin: form.origin.trim(),
    destination: form.destination.trim(),
    departure_date_jalali: formatJalaliForApi(form.jDate),
    departure_time: normalizeTimeForApi(form.departureTime),
    charter_type: form.charterType,
    boarding_place: form.boardingPlace.trim(),
    bus_type: form.busType,
    trip_purpose: form.purpose,
    passenger_count: Number(form.passengerCount) || 1,
    service_count: Number(form.serviceCount) || 1,
    notes: form.notes || "",
  };

  if (needsReturn) {
    if (!form.returnDate) {
      throw new Error("تاریخ برگشت را از تقویم انتخاب کنید.");
    }
    if (!isValidTimeValue(form.returnTime)) {
      throw new Error("ساعت برگشت را انتخاب کنید (ساعت و دقیقه).");
    }
    payload.return_date_jalali = formatJalaliForApi(form.returnDate);
    payload.return_time = normalizeTimeForApi(form.returnTime);
  }

  if (form.proposedPrice) {
    payload.proposed_price_toman = Number(form.proposedPrice);
  }

  return payload;
}

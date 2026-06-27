import {
  j2d as jalaaliJ2d,
  jalaaliMonthLength,
  toGregorian as jalaaliToGregorian,
  toJalaali,
} from "jalaali-js";

export function j2d(jy, jm, jd) {
  return jalaaliJ2d(jy, jm, jd);
}

export function monthLen(jy, jm) {
  return jalaaliMonthLength(jy, jm);
}

export function toGregorian(jy, jm, jd) {
  const g = jalaaliToGregorian(jy, jm, jd);
  return { gy: g.gy, gm: g.gm, gd: g.gd };
}

export function fromGregorian(date) {
  return toJalaali(date);
}

export function todayJalali() {
  return toJalaali(new Date());
}

import fs from "fs";
import path from "path";

const src = fs.readFileSync("src/App.jsx", "utf8");
const lines = src.split("\n");

function slice(startMarker, endMarker) {
  const start = lines.findIndex((l) => l.includes(startMarker));
  const end = lines.findIndex((l, i) => i > start && l.includes(endMarker));
  return lines.slice(start, end).join("\n");
}

const jalali = slice("1) Jalali", "2) Persian");
const persian = slice("2) Persian", "3) Domain");
const constants = slice("3) Domain", "4) Seed");
const seed = slice("4) Seed data", "5) Stylesheet");
const components = slice("6) Small shared", "9) Passenger console");
const passenger = slice("9) Passenger console", "10) Supplier console");
const supplier = slice("10) Supplier console", "11) Standalone logins");

fs.mkdirSync("src/utils", { recursive: true });
fs.mkdirSync("src/constants", { recursive: true });
fs.mkdirSync("src/data", { recursive: true });
fs.mkdirSync("src/components/charter", { recursive: true });
fs.mkdirSync("src/features/passenger", { recursive: true });
fs.mkdirSync("src/features/supplier", { recursive: true });

fs.writeFileSync(
  "src/utils/jalali.js",
  `${jalali}\nexport { j2d, monthLen, toGregorian, fromGregorian, todayJalali };\n`
);
fs.writeFileSync(
  "src/utils/persian.js",
  `import { fromGregorian } from "./jalali.js";
import { pad2 } from "./persianCore.js";
${persian.replace("function nowStamp", "export function nowStamp")}
`
);

// fix persian - need FA, toFa, etc exported
const persianFixed = `import { fromGregorian } from "./jalali.js";

const FA = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
export const toFa = (s) => String(s).replace(/[0-9]/g, (d) => FA[+d]);
export const J_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
export const WD_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
export const pad2 = (n) => String(n).padStart(2, "0");
export const fmtDateLong = (d) => d ? \`\${toFa(d.jd)} \${J_MONTHS[d.jm - 1]} \${toFa(d.jy)}\` : "—";
export const fmtDateShort = (d) => d ? toFa(\`\${d.jy}/\${pad2(d.jm)}/\${pad2(d.jd)}\`) : "—";
export const fmtTime = (t) => (t ? toFa(t) : "—");
export const fmtToman = (n) => (n || n === 0)
  ? \`\${toFa(Number(n).toLocaleString("en-US"))} تومان\` : "—";
export function nowStamp() {
  const d = new Date(); const j = fromGregorian(d);
  return toFa(\`\${j.jy}/\${pad2(j.jm)}/\${pad2(j.jd)} • \${pad2(d.getHours())}:\${pad2(d.getMinutes())}\`);
}
`;
fs.writeFileSync("src/utils/persian.js", persianFixed);

const jalaliFixed = `const div = (a, b) => Math.floor(a / b);
const mod = (a, b) => a - Math.floor(a / b) * b;
function jalCal(jy) {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
    1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14, jp = breaks[0], jm, jump = 0, leap, leapG, march, n, i;
  for (i = 1; i < bl; i += 1) {
    jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}
function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}
export function j2d(jy, jm, jd) {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}
function d2j(jdn) {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f, jm, jd;
  if (k >= 0) {
    if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy, jm, jd }; }
    k -= 186;
  } else { jy -= 1; k += 179; if (r.leap === 1) k += 1; }
  jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}
const isLeap = (jy) => jalCal(jy).leap === 0;
export function monthLen(jy, jm) => (jm <= 6 ? 31 : jm <= 11 ? 30 : (isLeap(jy) ? 30 : 29));
export function toGregorian(jy, jm, jd) { return d2g(j2d(jy, jm, jd)); }
export function fromGregorian(date) { return d2j(g2d(date.getFullYear(), date.getMonth() + 1, date.getDate())); }
export function todayJalali() { return fromGregorian(new Date()); }
`;
fs.writeFileSync("src/utils/jalali.js", jalaliFixed);

const constantsBody = constants.replace(/^\/\*[\s\S]*?\*\/\n/, "");
fs.writeFileSync(
  "src/constants/domain.js",
  `${constantsBody}\nexport { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS };\n`
);

fs.writeFileSync(
  "src/data/seed.js",
  `${seed.replace(/^\/\*[\s\S]*?\*\/\n/, "")}\nexport { SEED };\n`
);

console.log("split utils/constants/seed done");
console.log("components lines", components.split("\n").length);
console.log("passenger lines", passenger.split("\n").length);
console.log("supplier lines", supplier.split("\n").length);

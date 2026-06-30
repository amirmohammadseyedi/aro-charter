export const CHARTER_TYPES = [
  { value: "oneway", label: "رفت" },
  { value: "roundtrip", label: "رفت و برگشت" },
  { value: "disposal", label: "در اختیار" },
];

export const BUS_TYPES = [
  { value: "vip25", label: "VIP", sub: "۲۵ نفره", cap: 25 },
  { value: "single32", label: "تک‌صندلی", sub: "۳۲ نفره", cap: 32 },
  { value: "classic44", label: "کلاسیک", sub: "۴۴ نفره", cap: 44 },
];

export const PURPOSES = [
  { value: "pilgrimage", label: "زیارتی" },
  { value: "tour", label: "تور" },
  { value: "business", label: "کاری" },
  { value: "other", label: "سایر" },
];

export const labelOf = (list, v) => (list.find((x) => x.value === v) || {}).label || "—";
export const busLabel = (v) => {
  const b = BUS_TYPES.find((x) => x.value === v);
  return b ? `${b.label} • ${b.sub}` : "—";
};

export const STATUS = {
  new: { label: "جدید", tone: "wait" },
  in_progress: { label: "در حال بررسی", tone: "review" },
  wait_for_passenger: { label: "منتظر مسافر", tone: "quote" },
  accept_passenger: { label: "تأیید مسافر", tone: "ok" },
  done: { label: "قطعی شد", tone: "done" },
  decline: { label: "رد شده", tone: "bad" },
  cancelled: { label: "لغو شده", tone: "bad" },
};

export const CANCELLED_BY = {
  passenger: "مسافر",
  supplier: "تأمین‌کننده",
};
export const cancelledByLabel = (v) => CANCELLED_BY[v] || "—";

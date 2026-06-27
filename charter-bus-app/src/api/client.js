const backendUrl = (
  import.meta.env.VITE_BACKEND_DOMAIN ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:8082"
).replace(/\/$/, "");

const API_BASE = `${backendUrl}/api`;

function formatApiError(data) {
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) return data.detail.map(String).join(" ");

  const fieldLabels = {
    departure_date_jalali: "تاریخ حرکت",
    departure_time: "ساعت حرکت",
    return_date_jalali: "تاریخ برگشت",
    return_time: "ساعت برگشت",
    passenger_count: "تعداد مسافر",
    service_count: "تعداد سرویس",
    origin: "مبدا",
    destination: "مقصد",
    charter_type: "نوع دربستی",
    boarding_place: "محل سوار شدن",
    bus_type: "نوع اتوبوس",
    trip_purpose: "هدف سفر",
    proposed_price_toman: "قیمت پیشنهادی",
    notes: "توضیحات",
    phone: "شماره",
    password: "گذرواژه",
  };

  const parts = Object.entries(data)
    .filter(([key]) => key !== "detail")
    .map(([key, val]) => {
      const label = fieldLabels[key] || key;
      const text = Array.isArray(val) ? val.map(String).join(" ") : String(val);
      return `${label}: ${text}`;
    });

  if (parts.length) return parts.join(" — ");
  if (data.message) return data.message;
  return "خطایی رخ داد.";
}

export async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(formatApiError(data));
    err.status = res.status;
    throw err;
  }

  return data;
}

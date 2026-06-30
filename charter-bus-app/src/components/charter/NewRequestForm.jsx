import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, normalizeJalaliDate, FA } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";

import Stepper from "./Stepper.jsx";
import JalaliCalendar from "./JalaliCalendar.jsx";
import { isValidTimeValue } from "../../lib/requestForm.js";

const HOURS = Array.from({ length: 24 }, (_, i) => pad2(i));
const MINS = ["00", "15", "30", "45"];
const splitTime = (t) => (t ? t.split(":") : ["", ""]);

function TimePicker({ value, onChange }) {
  const [h, m] = splitTime(value);
  const hour = h || "";
  const minute = m || "";
  const setHour = (nh) => {
    if (!minute) onChange(`${nh}:00`);
    else onChange(`${nh}:${minute}`);
  };
  const setMinute = (nm) => {
    if (!hour) onChange(`00:${nm}`);
    else onChange(`${hour}:${nm}`);
  };
  return (
    <div className="cb-grid2" style={{ gap: 8 }}>
      <select className="cb-select" value={hour} onChange={(e) => setHour(e.target.value)}>
        <option value="" disabled>ساعت</option>
        {HOURS.map((x) => <option key={x} value={x}>{toFa(x)}</option>)}
      </select>
      <select className="cb-select" value={minute} onChange={(e) => setMinute(e.target.value)}>
        <option value="" disabled>دقیقه</option>
        {MINS.map((x) => <option key={x} value={x}>{toFa(x)}</option>)}
      </select>
    </div>
  );
}

export default function NewRequestForm({ onSubmit }) {
  const [f, setF] = useState({
    jDate: null, departureTime: "", returnDate: null, returnTime: "", origin: "", destination: "",
    charterType: "", boardingPlace: "", busType: "", purpose: "", notes: "",
    proposedPrice: "", passengerCount: 25, serviceCount: 1,
  });
  const [showCal, setShowCal] = useState(false);
  const [showRetCal, setShowRetCal] = useState(false);
  const [errs, setErrs] = useState({});
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); if (errs[k]) setErrs((e) => ({ ...e, [k]: false })); };

  // return date/time are only relevant for round-trip ("رفت و برگشت") and disposal ("در اختیار")
  const needsReturn = f.charterType === "roundtrip" || f.charterType === "disposal";
  const pickCharter = (v) => {
    setF((p) => ({ ...p, charterType: v, ...(v === "oneway" ? { returnDate: null, returnTime: "" } : {}) }));
    setErrs((e) => ({ ...e, charterType: false, returnDate: false, returnTime: false }));
  };

  // jdn (Julian day number) of a Jalali date, or null if invalid
  const jdnOf = (d) => {
    const n = normalizeJalaliDate(d);
    return n ? j2d(n.jy, n.jm, n.jd) : null;
  };

  const pickDeparture = (d) => {
    const dep = jdnOf(d);
    setF((p) => {
      const ret = jdnOf(p.returnDate);
      // clear a previously chosen return date if it now falls before the new departure date
      const keepReturn = ret != null && dep != null && ret >= dep;
      return { ...p, jDate: d, ...(keepReturn ? {} : { returnDate: null }) };
    });
    setErrs((e) => ({ ...e, jDate: false }));
  };

  const validate = () => {
    const e = {};
    if (!f.jDate) e.jDate = true;
    if (!f.departureTime || !isValidTimeValue(f.departureTime)) e.departureTime = true;
    if (!f.origin.trim()) e.origin = true;
    if (!f.destination.trim()) e.destination = true;
    if (!f.charterType) e.charterType = true;
    if (needsReturn && !normalizeJalaliDate(f.returnDate)) e.returnDate = true;
    // return date must not be earlier than the departure date
    if (needsReturn && !e.returnDate && !e.jDate) {
      const dep = jdnOf(f.jDate);
      const ret = jdnOf(f.returnDate);
      if (dep != null && ret != null && ret < dep) e.returnDate = "before";
    }
    if (needsReturn && !isValidTimeValue(f.returnTime)) e.returnTime = true;
    if (!f.boardingPlace.trim()) e.boardingPlace = true;
    if (!f.busType) e.busType = true;
    if (!f.purpose) e.purpose = true;
    setErrs(e);
    return Object.keys(e).length === 0;
  };
  const submit = () => { if (validate()) onSubmit(f); };

  return (
    <div className="cb-pad">
      <div className="cb-card" style={{ background: "linear-gradient(150deg,#16264a,#1f3460)", border: "none", color: "#fff", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--yellow)", display: "grid", placeItems: "center", flex: "none" }}>
            <Ticket size={20} color="#16264a" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>درخواست اتوبوس دربستی</div>
            <div style={{ fontSize: 11.5, color: "#aab6d6", marginTop: 2 }}>فیلدهای ستاره‌دار الزامی هستند</div>
          </div>
        </div>
      </div>

      {/* charter type */}
      <div className="cb-field">
        <label className="cb-label"><Ticket size={15} />نوع دربستی <span className="cb-req">*</span></label>
        <div className="cb-seg">
          {CHARTER_TYPES.map((c) => (
            <button key={c.value} className={f.charterType === c.value ? "on" : ""} onClick={() => pickCharter(c.value)}>{c.label}</button>
          ))}
        </div>
        {errs.charterType && <div className="cb-err-text"><AlertCircle size={12} />نوع دربستی را انتخاب کنید</div>}
      </div>

      {/* origin */}
      <div className="cb-field">
        <label className="cb-label"><MapPin size={15} />مبدأ <span className="cb-req">*</span></label>
        <input className={`cb-input${errs.origin ? " err" : ""}`} placeholder="مثلاً تهران"
          value={f.origin} onChange={(e) => set("origin", e.target.value)} />
      </div>

      {/* departure date */}
      <div className="cb-field">
        <label className="cb-label"><Calendar size={15} />تاریخ حرکت <span className="cb-req">*</span></label>
        <button className={`cb-pickbtn${f.jDate ? " set" : ""}${errs.jDate ? " err" : ""}`} onClick={() => setShowCal(true)}>
          <Calendar size={18} />
          {f.jDate ? <span>{fmtDateLong(f.jDate)}</span> : <span className="ph">از تقویم هجری شمسی انتخاب کنید</span>}
          <ChevronLeft className="chev" size={16} />
        </button>
        {errs.jDate && <div className="cb-err-text"><AlertCircle size={12} />انتخاب تاریخ الزامی است</div>}
      </div>

      {/* departure time */}
      <div className="cb-field">
        <label className="cb-label"><Clock size={15} />ساعت حرکت <span className="cb-req">*</span></label>
        <TimePicker value={f.departureTime} onChange={(v) => set("departureTime", v)} />
        {errs.departureTime && <div className="cb-err-text"><AlertCircle size={12} />ساعت حرکت را مشخص کنید</div>}
      </div>

      {/* destination */}
      <div className="cb-field">
        <label className="cb-label"><MapPin size={15} />مقصد <span className="cb-req">*</span></label>
        <input className={`cb-input${errs.destination ? " err" : ""}`} placeholder="مثلاً مشهد"
          value={f.destination} onChange={(e) => set("destination", e.target.value)} />
      </div>

      {/* return date + time — only for round-trip ("رفت و برگشت") and disposal ("در اختیار") */}
      {needsReturn && (
        <>
          <div className="cb-field">
            <label className="cb-label"><Calendar size={15} />تاریخ برگشت <span className="cb-req">*</span></label>
            <button className={`cb-pickbtn${f.returnDate ? " set" : ""}${errs.returnDate ? " err" : ""}`} onClick={() => setShowRetCal(true)}>
              <Calendar size={18} />
              {normalizeJalaliDate(f.returnDate) ? <span>{fmtDateLong(f.returnDate)}</span> : <span className="ph">از تقویم هجری شمسی انتخاب کنید</span>}
              <ChevronLeft className="chev" size={16} />
            </button>
            {errs.returnDate && <div className="cb-err-text"><AlertCircle size={12} />{errs.returnDate === "before" ? "تاریخ برگشت نمی‌تواند قبل از تاریخ حرکت باشد" : "انتخاب تاریخ برگشت الزامی است"}</div>}
          </div>
          <div className="cb-field">
            <label className="cb-label"><Clock size={15} />ساعت برگشت <span className="cb-req">*</span></label>
            <TimePicker value={f.returnTime} onChange={(v) => set("returnTime", v)} />
            {errs.returnTime && <div className="cb-err-text"><AlertCircle size={12} />ساعت برگشت را مشخص کنید</div>}
          </div>
        </>
      )}

      {/* boarding place */}
      <div className="cb-field">
        <label className="cb-label"><MapPin size={15} />محل سوار شدن <span className="cb-req">*</span></label>
        <input className={`cb-input${errs.boardingPlace ? " err" : ""}`} placeholder="آدرس دقیق محل سوار شدن مسافران"
          value={f.boardingPlace} onChange={(e) => set("boardingPlace", e.target.value)} />
      </div>

      {/* bus type */}
      <div className="cb-field">
        <label className="cb-label"><Bus size={15} />نوع اتوبوس <span className="cb-req">*</span></label>
        <div className="cb-bus-opts">
          {BUS_TYPES.map((b) => (
            <div key={b.value} className={`cb-bus${f.busType === b.value ? " on" : ""}`} onClick={() => set("busType", b.value)}>
              <div className="cb-bus-ic"><Bus size={20} /></div>
              <div>
                <div className="cb-bus-t">{b.label}</div>
                <div className="cb-bus-s">ظرفیت {b.sub}</div>
              </div>
              <div className="cb-bus-check">{f.busType === b.value && <Check size={14} />}</div>
            </div>
          ))}
        </div>
        {errs.busType && <div className="cb-err-text"><AlertCircle size={12} />نوع اتوبوس را انتخاب کنید</div>}
      </div>

      {/* purpose */}
      <div className="cb-field">
        <label className="cb-label"><FileText size={15} />هدف از سفر <span className="cb-req">*</span></label>
        <div className="cb-chips">
          {PURPOSES.map((p) => (
            <button key={p.value} className={`cb-chip${f.purpose === p.value ? " on" : ""}`} onClick={() => set("purpose", p.value)}>{p.label}</button>
          ))}
        </div>
        {errs.purpose && <div className="cb-err-text"><AlertCircle size={12} />هدف سفر را انتخاب کنید</div>}
      </div>

      {/* counts */}
      <div className="cb-grid2">
        <div className="cb-field">
          <label className="cb-label"><Users size={15} />تعداد مسافر</label>
          <Stepper value={f.passengerCount} onChange={(v) => set("passengerCount", v)} min={1} max={99} />
        </div>
        <div className="cb-field">
          <label className="cb-label"><Bus size={15} />تعداد سرویس</label>
          <Stepper value={f.serviceCount} onChange={(v) => set("serviceCount", v)} min={1} max={30} />
        </div>
      </div>

      {/* proposed price */}
      <div className="cb-field">
        <label className="cb-label"><Wallet size={15} />قیمت پیشنهادی شما <span className="cb-opt">(اختیاری)</span></label>
        <div className="cb-input-ico" style={{ position: "relative" }}>
          <input className="cb-input" inputMode="numeric" placeholder="مبلغ مدنظر خود را وارد کنید"
            value={f.proposedPrice ? toFa(Number(f.proposedPrice).toLocaleString("en-US")) : ""}
            onChange={(e) => set("proposedPrice", e.target.value.replace(/[^\d۰-۹]/g, "").replace(/[۰-۹]/g, (d) => FA.indexOf(d)))} />
          <span className="cb-suffix">تومان</span>
        </div>
      </div>

      {/* notes (optional — kept at the end) */}
      <div className="cb-field">
        <label className="cb-label"><FileText size={15} />سایر توضیحات <span className="cb-opt">(اختیاری)</span></label>
        <textarea className="cb-area" placeholder="هر توضیح دیگری که لازم می‌دانید بنویسید…"
          value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>

      <button className="cb-btn primary" onClick={submit} style={{ marginTop: 6 }}>
        <Send size={18} />ثبت و ارسال درخواست
      </button>

      {showCal && <JalaliCalendar value={f.jDate} onPick={pickDeparture} onClose={() => setShowCal(false)} />}
      {showRetCal && <JalaliCalendar value={f.returnDate} minDate={f.jDate} title="انتخاب تاریخ برگشت" onPick={(d) => set("returnDate", d)} onClose={() => setShowRetCal(false)} />}
    </div>
  );
}

/* ============================================================
   8) Request detail (shared, role-aware)
   ============================================================ */
function DetailRows({ r, role }) {
  return (
    <div className="cb-dl">
      <div className="cell"><div className="k"><Calendar size={12} />تاریخ حرکت</div><div className="v">{fmtDateLong(r.jDate)}</div></div>
      <div className="cell"><div className="k"><Clock size={12} />ساعت حرکت</div><div className="v">{fmtTime(r.departureTime)}</div></div>
      <div className="cell"><div className="k"><Ticket size={12} />نوع دربستی</div><div className="v">{labelOf(CHARTER_TYPES, r.charterType)}</div></div>
      {r.returnDate && <div className="cell"><div className="k"><Calendar size={12} />تاریخ برگشت</div><div className="v">{fmtDateLong(r.returnDate)}</div></div>}
      {r.returnTime && <div className="cell"><div className="k"><Clock size={12} />ساعت برگشت</div><div className="v">{fmtTime(r.returnTime)}</div></div>}
      <div className="cell"><div className="k"><Bus size={12} />نوع اتوبوس</div><div className="v">{busLabel(r.busType)}</div></div>
      <div className="cell"><div className="k"><FileText size={12} />هدف سفر</div><div className="v">{labelOf(PURPOSES, r.purpose)}</div></div>
      <div className="cell"><div className="k"><Users size={12} />تعداد مسافر</div><div className="v">{toFa(r.passengerCount)} نفر</div></div>
      <div className="cell"><div className="k"><Bus size={12} />تعداد سرویس</div><div className="v">{toFa(r.serviceCount)} سرویس</div></div>
      <div className="cell full"><div className="k"><MapPin size={12} />محل سوار شدن</div><div className="v">{r.boardingPlace}</div></div>
      <div className="cell full"><div className="k"><Wallet size={12} />قیمت پیشنهادی مسافر</div><div className="v">{fmtToman(r.proposedPrice)}</div></div>
      {role === "supplier" && (
        <div className="cell full"><div className="k"><User size={12} />مسافر / تماس</div>
          <div className="v">{r.passengerName} — <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{r.passengerPhone}</span></div></div>
      )}
      {r.notes ? <div className="cell full"><div className="k"><FileText size={12} />توضیحات</div><div className="v" style={{ fontWeight: 500, lineHeight: 1.8 }}>{r.notes}</div></div> : null}
    </div>
  );
}

function Timeline({ history }) {
  return (
    <div className="cb-tl">
      {history.map((h, i) => {
        const tone = (STATUS[h.key] || {}).tone || "wait";
        const dotColor = { wait: "var(--yellow-deep)", review: "var(--blue)", quote: "var(--yellow-deep)", ok: "var(--green)", bad: "var(--red)", done: "var(--green)" }[tone];
        return (
          <div key={i} className={`cb-tl-item${i === 0 ? " head" : ""}`}>
            <div className="cb-tl-dot" style={{ background: i === 0 ? dotColor : "#fff", boxShadow: i === 0 ? `0 0 0 3px #fff, 0 0 0 4.5px ${dotColor}` : undefined }} />
            <div className="cb-tl-lbl" style={{ color: i === 0 ? "var(--navy)" : "var(--muted)" }}>{h.label}</div>
            <div className="cb-tl-time">{h.time}</div>
          </div>
        );
      })}
    </div>
  );
}



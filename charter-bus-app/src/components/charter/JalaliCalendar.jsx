import React, { useState, useMemo } from "react";
import {
  Bus, Calendar, Clock, MapPin, ArrowLeft, ChevronLeft, ChevronRight,
  Check, X, Plus, Minus, Send, Wallet, Users, Ticket, CheckCircle2, XCircle,
  Search, User, FileText, AlertCircle, History,
} from "lucide-react";
import { j2d, monthLen, toGregorian, todayJalali } from "../../utils/jalali.js";
import { toFa, J_MONTHS, WD_SHORT, pad2, fmtDateLong, normalizeJalaliDate, jalaliMonthName } from "../../utils/persian.js";
import { CHARTER_TYPES, BUS_TYPES, PURPOSES, labelOf, busLabel, STATUS } from "../../constants/domain.js";

import Sheet from "./Sheet.jsx";
export default function JalaliCalendar({ value, onPick, onClose, minDate, title = "انتخاب تاریخ حرکت" }) {
  const today = normalizeJalaliDate(todayJalali()) || todayJalali();
  const min = normalizeJalaliDate(minDate) || today;
  const init = normalizeJalaliDate(value) || min;
  const [view, setView] = useState({ jy: init.jy, jm: init.jm });
  const todayJdn = j2d(today.jy, today.jm, today.jd);
  const minJdn = j2d(min.jy, min.jm, min.jd);

  const cells = useMemo(() => {
    const len = monthLen(view.jy, view.jm);
    const g = toGregorian(view.jy, view.jm, 1);
    const wd = (new Date(g.gy, g.gm - 1, g.gd).getDay() + 1) % 7;
    const arr = [];
    for (let i = 0; i < wd; i++) arr.push(null);
    for (let d = 1; d <= len; d++) arr.push(d);
    return arr;
  }, [view]);

  const prev = () => setView((v) => (v.jm === 1 ? { jy: v.jy - 1, jm: 12 } : { jy: v.jy, jm: v.jm - 1 }));
  const next = () => setView((v) => (v.jm === 12 ? { jy: v.jy + 1, jm: 1 } : { jy: v.jy, jm: v.jm + 1 }));

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="cb-card" style={{ padding: 14 }}>
        <div className="cb-cal-h">
          <button className="cb-cal-nav" onClick={prev}><ChevronRight size={18} /></button>
          <div className="cb-cal-title">
            {jalaliMonthName(view.jm) || toFa(view.jm)} {toFa(view.jy)}
          </div>
          <button className="cb-cal-nav" onClick={next}><ChevronLeft size={18} /></button>
        </div>
        <div className="cb-cal-wd">{WD_SHORT.map((w, i) => <span key={i}>{w}</span>)}</div>
        <div className="cb-cal-grid">
          {cells.map((d, i) => {
            if (d === null) return <div key={i} className="cb-cal-cell empty" />;
            const jdn = j2d(view.jy, view.jm, d);
            const disabled = jdn < minJdn;
            const isToday = view.jy === today.jy && view.jm === today.jm && d === today.jd;
            const sel = normalizeJalaliDate(value);
            const isSel = sel && sel.jy === view.jy && sel.jm === view.jm && sel.jd === d;
            return (
              <button key={i} disabled={disabled}
                className={`cb-cal-cell${isToday ? " today" : ""}${isSel ? " sel" : ""}`}
                onClick={() => { onPick({ jy: view.jy, jm: view.jm, jd: d }); onClose(); }}>
                {toFa(d)}
              </button>
            );
          })}
        </div>
        <div className="cb-cal-foot">
          {minJdn > todayJdn
            ? <>تاریخ برگشت باید از {fmtDateLong(min)} (تاریخ حرکت) به بعد باشد</>
            : <>امروز: {fmtDateLong(today)} — تاریخ‌های گذشته قابل انتخاب نیستند</>}
        </div>
      </div>
    </Sheet>
  );
}

/* ============================================================
   7) New-request form (passenger)
   ============================================================ */

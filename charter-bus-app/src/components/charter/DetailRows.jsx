import {
  Bus, Calendar, Clock, MapPin, Ticket, Users, Wallet, User, FileText,
} from "lucide-react";
import { toFa, fmtDateLong, fmtTime, fmtToman } from "../../utils/persian.js";
import { CHARTER_TYPES, PURPOSES, labelOf, busLabel } from "../../constants/domain.js";

export default function DetailRows({ r, role }) {
  return (
    <div className="cb-dl">
      <div className="cell"><div className="k"><Calendar size={12} />تاریخ حرکت</div><div className="v">{fmtDateLong(r.jDate)}</div></div>
      <div className="cell"><div className="k"><Clock size={12} />ساعت حرکت</div><div className="v">{fmtTime(r.departureTime)}</div></div>
      <div className="cell"><div className="k"><Ticket size={12} />نوع دربستی</div><div className="v">{labelOf(CHARTER_TYPES, r.charterType)}</div></div>
      {r.returnDate && (
        <>
          <div className="cell"><div className="k"><Calendar size={12} />تاریخ برگشت</div><div className="v">{fmtDateLong(r.returnDate)}</div></div>
          {r.returnTime && (
            <div className="cell"><div className="k"><Clock size={12} />ساعت برگشت</div><div className="v">{fmtTime(r.returnTime)}</div></div>
          )}
        </>
      )}
      <div className="cell"><div className="k"><Bus size={12} />نوع اتوبوس</div><div className="v">{busLabel(r.busType)}</div></div>
      <div className="cell"><div className="k"><FileText size={12} />هدف سفر</div><div className="v">{labelOf(PURPOSES, r.purpose)}</div></div>
      <div className="cell"><div className="k"><Users size={12} />تعداد مسافر</div><div className="v">{toFa(r.passengerCount ?? 1)} نفر</div></div>
      <div className="cell"><div className="k"><Bus size={12} />تعداد سرویس</div><div className="v">{toFa(r.serviceCount ?? 1)} سرویس</div></div>
      <div className="cell full"><div className="k"><MapPin size={12} />محل سوار شدن</div><div className="v">{r.boardingPlace}</div></div>
      <div className="cell full"><div className="k"><Wallet size={12} />قیمت پیشنهادی</div><div className="v">{fmtToman(r.proposedPrice)}</div></div>
      {r.previousProposedPrice != null && (
        <div className="cell full"><div className="k"><Wallet size={12} />قیمت پیشنهادی قبلی</div>
          <div className="v" style={{ textDecoration: "line-through", color: "var(--muted)" }}>{fmtToman(r.previousProposedPrice)}</div></div>
      )}
      {role === "supplier" && (
        <div className="cell full"><div className="k"><User size={12} />مسافر / تماس</div>
          <div className="v">{r.passengerName} — <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{r.passengerPhone}</span></div></div>
      )}
      {r.notes ? <div className="cell full"><div className="k"><FileText size={12} />توضیحات</div><div className="v" style={{ fontWeight: 500, lineHeight: 1.8 }}>{r.notes}</div></div> : null}
    </div>
  );
}

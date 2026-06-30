import { useState } from "react";
import {
  Calendar, Clock, Ticket, Check, X, Search, Wallet, CheckCircle2, XCircle, FileText, History, Ban, AlertCircle,
} from "lucide-react";
import { fmtDateShort, fmtTime, fmtToman } from "../../utils/persian.js";
import { CHARTER_TYPES, labelOf, cancelledByLabel } from "../../constants/domain.js";
import Badge from "./Badge.jsx";
import RoutePass from "./RoutePass.jsx";
import DetailRows from "./DetailRows.jsx";
import Timeline from "./Timeline.jsx";
import Sheet from "./Sheet.jsx";

export default function RequestDetail({ r, role, onBack, actions, onOpenPrice }) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  const CancelButton = () => (
    <button className="cb-btn danger" style={{ width: "100%" }} onClick={() => setConfirmCancel(true)}>
      <Ban size={17} />لغو سفر
    </button>
  );

  const Action = () => {
    if (role === "passenger") {
      if (r.status === "wait_for_passenger") return (
        <>
          {r.proposedPrice != null && (
            <div className="cb-quote-banner">
              <div className="q-lbl">قیمت پیشنهادی تأمین‌کننده</div>
              <div className="q-num">{fmtToman(r.proposedPrice)}</div>
              <PrevPrice r={r} />
              <div style={{ fontSize: 11.5, color: "#aeb9d8" }}>برای نهایی شدن سفر، پیشنهاد را تأیید کنید</div>
            </div>
          )}
          <div className="cb-btn-row" style={{ marginTop: 12 }}>
            <button className="cb-btn danger" onClick={() => actions.passengerDecline(r)}><X size={17} />رد پیشنهاد</button>
            <button className="cb-btn success" onClick={() => actions.passengerAccept(r)}><Check size={17} />تأیید و رزرو</button>
          </div>
        </>
      );
      if (r.status === "new") return <div className="cb-info-strip"><Clock size={18} color="#f4b400" />درخواست شما ثبت شد و در صف بررسی تأمین‌کننده قرار دارد.</div>;
      if (r.status === "in_progress") return <div className="cb-info-strip"><Search size={18} color="#3a5fb0" />تأمین‌کننده در حال بررسی درخواست شماست. منتظر اعلام قیمت بمانید.</div>;
      if (r.status === "accept_passenger") return (
        <>
          {r.proposedPrice != null && (
            <div className="cb-quote-banner"><div className="q-lbl">مبلغ تأییدشده</div><div className="q-num">{fmtToman(r.proposedPrice)}</div><PrevPrice r={r} /></div>
          )}
          <div className="cb-info-strip" style={{ marginTop: 12 }}><Check size={18} color="#1f9d6b" />پیشنهاد را تأیید کردید. در انتظار قطعی‌سازی نهایی توسط تأمین‌کننده.</div>
        </>
      );
      if (r.status === "done") return (
        <div style={{ textAlign: "center", padding: "6px 0" }}>
          <div className="cb-stamp done"><CheckCircle2 size={18} />سفر شما قطعی شد</div>
          {r.proposedPrice != null && (
            <div className="cb-info-strip" style={{ marginTop: 14 }}><Wallet size={18} color="#1f9d6b" />مبلغ نهایی: {fmtToman(r.proposedPrice)}</div>
          )}
          {r.previousProposedPrice != null && (
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6, textDecoration: "line-through" }}>قیمت قبلی: {fmtToman(r.previousProposedPrice)}</div>
          )}
          <div style={{ marginTop: 14 }}><CancelButton /></div>
        </div>
      );
      if (r.status === "decline") return <div style={{ textAlign: "center" }}><div className="cb-stamp bad"><XCircle size={18} />درخواست یا پیشنهاد رد شد</div></div>;
      if (r.status === "cancelled") return <CancelledView r={r} />;
    }

    if (r.status === "new") return <button className="cb-btn navy" onClick={() => actions.startReview(r)}><Search size={17} />شروع بررسی درخواست</button>;
    if (r.status === "in_progress") return (
      <>
        <div className="cb-btn-row">
          <button className="cb-btn danger" onClick={() => actions.reject(r)}><X size={17} />رد درخواست</button>
          <button className="cb-btn primary" onClick={() => onOpenPrice(r)}><Wallet size={17} />ارسال پیشنهاد قیمت</button>
        </div>
        <button className="cb-btn success" style={{ width: "100%", marginTop: 10 }} onClick={() => actions.confirm(r)}>
          <CheckCircle2 size={17} />قبول سفر و قطعی‌سازی
        </button>
      </>
    );
    if (r.status === "wait_for_passenger") return (
      <>
        {r.proposedPrice != null && (
          <div className="cb-quote-banner"><div className="q-lbl">پیشنهاد ارسال‌شده</div><div className="q-num">{fmtToman(r.proposedPrice)}</div><PrevPrice r={r} /></div>
        )}
        <div className="cb-info-strip" style={{ marginTop: 12 }}><Clock size={18} color="#f4b400" />در انتظار پاسخ مسافر به پیشنهاد قیمت.</div>
      </>
    );
    if (r.status === "accept_passenger") return (
      <>
        <div className="cb-info-strip" style={{ marginBottom: 12 }}><Check size={18} color="#1f9d6b" />مسافر پیشنهاد را تأیید کرد.</div>
        <button className="cb-btn success" onClick={() => actions.confirm(r)}><CheckCircle2 size={17} />قطعی‌سازی سفر</button>
      </>
    );
    if (r.status === "done") return (
      <div style={{ textAlign: "center" }}>
        <div className="cb-stamp done"><CheckCircle2 size={18} />قطعی شد</div>
        <div style={{ marginTop: 14 }}><CancelButton /></div>
      </div>
    );
    if (r.status === "decline") return <div className="cb-info-strip"><X size={18} color="#df5236" />درخواست رد شد.</div>;
    if (r.status === "cancelled") return <CancelledView r={r} />;
    return null;
  };

  return (
    <div className="cb-pad">
      <div className="cb-pass" style={{ cursor: "default", animation: "none" }}>
        <div className="cb-pass-top">
          <span className="cb-code">{r.code}</span>
          <Badge status={r.status} />
        </div>
        <RoutePass r={r} />
        <div className="cb-perf" />
        <div className="cb-meta">
          <span><Calendar size={14} />{fmtDateShort(r.jDate)}</span>
          <span><Clock size={14} />{fmtTime(r.departureTime)}</span>
          {r.returnDate && (
            <span><Calendar size={14} />برگشت {fmtDateShort(r.returnDate)}{r.returnTime ? ` ${fmtTime(r.returnTime)}` : ""}</span>
          )}
          <span><Ticket size={14} />{labelOf(CHARTER_TYPES, r.charterType)}</span>
        </div>
      </div>

      <div style={{ margin: "16px 0" }}><Action /></div>

      <div className="cb-sec-title"><FileText size={15} />جزئیات درخواست<span className="ln" /></div>
      <DetailRows r={r} role={role} />

      <div className="cb-sec-title"><History size={15} />روند درخواست<span className="ln" /></div>
      <div className="cb-card"><Timeline history={r.history} /></div>

      {confirmCancel && (
        <Sheet title="لغو سفر" onClose={() => setConfirmCancel(false)}>
          <div className="cb-info-strip" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} color="#df5236" />
            آیا از لغو این سفر مطمئن هستید؟ این کار قابل بازگشت نیست.
          </div>
          <div className="cb-btn-row">
            <button className="cb-btn" onClick={() => setConfirmCancel(false)}><X size={17} />انصراف</button>
            <button className="cb-btn danger" onClick={() => { setConfirmCancel(false); actions.cancel(r); }}>
              <Ban size={17} />بله، لغو کن
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function PrevPrice({ r }) {
  if (r.previousProposedPrice == null) return null;
  return (
    <div style={{ fontSize: 11.5, color: "#aeb9d8", marginTop: 4, textDecoration: "line-through" }}>
      قیمت قبلی: {fmtToman(r.previousProposedPrice)}
    </div>
  );
}

function CancelledView({ r }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div className="cb-stamp bad"><Ban size={18} />سفر لغو شد</div>
      {r.cancelledBy && (
        <div className="cb-info-strip" style={{ marginTop: 14 }}>
          <AlertCircle size={18} color="#df5236" />
          این سفر توسط {cancelledByLabel(r.cancelledBy)} لغو شده است.
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bus, ChevronRight, User, LogOut, Plus, ClipboardList, History, Home, Inbox, Wallet,
} from "lucide-react";
import { toFa } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";

const ACTIVE_STATUSES = ["new", "in_progress", "wait_for_passenger", "accept_passenger"];
const PAST_STATUSES = ["done", "decline", "cancelled"];

export default function PassengerApp({ requests, loading, actions, onExit }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState("home");
  const [sel, setSel] = useState(null);

  const active = requests.filter((r) => ACTIVE_STATUSES.includes(r.status));
  const past = requests.filter((r) => PAST_STATUSES.includes(r.status));
  const needAction = requests.filter((r) => r.status === "wait_for_passenger").length;
  const current = sel ? requests.find((r) => r.id === sel) : null;

  let body;
  if (current) {
    body = (
      <RequestDetail
        r={current}
        role="passenger"
        onBack={() => setSel(null)}
        actions={{
          passengerAccept: (r) => actions.passengerAccept(r),
          passengerDecline: (r) => actions.passengerDecline(r),
          cancel: (r) => actions.passengerCancel(r),
        }}
      />
    );
  } else if (tab === "history") {
    body = (
      <div className="cb-pad">
        <div className="cb-sec-title"><History size={15} />تاریخچه سفرها<span className="ln" /></div>
        {past.length ? past.map((r) => <PassCard key={r.id} r={r} onClick={() => setSel(r.id)} />)
          : <Empty icon={History} title="تاریخچه‌ای وجود ندارد" text="سفرهای قطعی‌شده یا رد‌شده شما اینجا نمایش داده می‌شوند." />}
      </div>
    );
  } else {
    body = (
      <div className="cb-pad">
        {needAction > 0 && (
          <div className="cb-card" style={{ background: "var(--yellow)", border: "none", marginBottom: 14, display: "flex", alignItems: "center", gap: 11 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: "var(--navy)", display: "grid", placeItems: "center", flex: "none" }}><Wallet size={18} color="#ffd23f" /></div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)", lineHeight: 1.6 }}>
              {toFa(needAction)} پیشنهاد قیمت منتظر تأیید شماست
            </div>
          </div>
        )}
        <button className="cb-btn primary" onClick={() => navigate("/passenger/requests/new")} style={{ marginBottom: 18 }}>
          <Plus size={19} />ثبت درخواست جدید
        </button>
        {loading && <div className="cb-info-strip">در حال بارگذاری درخواست‌ها…</div>}
        <div className="cb-sec-title"><ClipboardList size={15} />درخواست‌های جاری<span className="ln" /></div>
        {active.length ? active.map((r) => <PassCard key={r.id} r={r} onClick={() => setSel(r.id)} />)
          : !loading && <Empty icon={Inbox} title="درخواست فعالی ندارید" text="برای رزرو اتوبوس دربستی، یک درخواست جدید ثبت کنید." />}
      </div>
    );
  }

  return (
    <>
      <div className="cb-head">
        <div className="cb-head-row">
          {current ? (
            <button className="cb-iconbtn" onClick={() => setSel(null)}><ChevronRight size={20} /></button>
          ) : (
            <div className="cb-logo"><Bus size={20} /></div>
          )}
          <div className="cb-brand">
            {current ? (
              <div><div style={{ fontSize: 15, fontWeight: 800 }}>جزئیات درخواست</div>
                <div className="cb-sub" style={{ direction: "ltr", textAlign: "right" }}>{current.code}</div></div>
            ) : (
              <div><div className="cb-wordmark"><b>اتوبوس</b> دربستی</div>
                <div className="cb-sub">پنل مسافر</div></div>
            )}
          </div>
          {!current && <span className="cb-tag"><User size={13} />مسافر</span>}
          <button className="cb-iconbtn" onClick={onExit} title="خروج از پنل"><LogOut size={18} /></button>
        </div>
      </div>

      <div className="cb-body">{body}</div>

      {!current && (
        <div className="cb-nav">
          {[
            { id: "home", icon: Home, label: "خانه", badge: needAction },
            { id: "history", icon: History, label: "تاریخچه" },
          ].map((n) => (
            <button key={n.id} className={`cb-nav-item${tab === n.id ? " active" : ""}`} onClick={() => setTab(n.id)}>
              <div className="cb-nav-ico"><n.icon size={20} /></div>{n.label}
              {n.badge ? <span className="cb-nav-badge">{toFa(n.badge)}</span> : null}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

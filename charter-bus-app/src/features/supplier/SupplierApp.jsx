import { useState } from "react";
import {
  LayoutGrid, ChevronRight, ClipboardList, LogOut, Inbox, TrendingUp, History,
  Wallet, Send,
} from "lucide-react";
import { toFa, fmtToman, FA } from "../../utils/persian.js";
import PassCard from "../../components/charter/PassCard.jsx";
import Empty from "../../components/charter/Empty.jsx";
import RequestDetail from "../../components/charter/RequestDetail.jsx";
import Sheet from "../../components/charter/Sheet.jsx";

const SUP_FILTERS = [
  { id: "all", label: "همه", match: () => true },
  { id: "new", label: "جدید", match: (r) => r.status === "new" },
  { id: "in_progress", label: "در حال بررسی", match: (r) => r.status === "in_progress" },
  { id: "wait_for_passenger", label: "منتظر مسافر", match: (r) => r.status === "wait_for_passenger" },
  { id: "accept_passenger", label: "تأیید مسافر", match: (r) => r.status === "accept_passenger" },
  { id: "done", label: "قطعی", match: (r) => r.status === "done" },
  { id: "decline", label: "رد‌شده", match: (r) => r.status === "decline" },
  { id: "cancelled", label: "لغو‌شده", match: (r) => r.status === "cancelled" },
];

export default function SupplierApp({ requests, loading, actions, onExit }) {
  const [tab, setTab] = useState("inbox");
  const [sel, setSel] = useState(null);
  const [filter, setFilter] = useState("all");
  const [priceFor, setPriceFor] = useState(null);
  const [priceVal, setPriceVal] = useState("");

  const current = sel ? requests.find((r) => r.id === sel) : null;
  const pendingCount = requests.filter((r) => r.status === "new").length;
  const countFor = (id) => requests.filter(SUP_FILTERS.find((x) => x.id === id).match).length;
  const list = requests.filter(SUP_FILTERS.find((x) => x.id === filter).match);

  const sendPrice = () => {
    if (!priceFor) return;
    if (!priceVal || Number(priceVal) <= 0) return;
    actions.sendQuote(priceFor, Number(priceVal));
    setPriceFor(null);
    setPriceVal("");
  };

  const total = requests.length;
  const confirmedReqs = requests.filter((r) => r.status === "done");
  const revenue = confirmedReqs.reduce((s, r) => s + (r.quotedPrice || r.proposedPrice || 0), 0);
  const dist = [
    { k: "جدید", n: requests.filter((r) => r.status === "new").length, c: "var(--yellow-deep)" },
    { k: "در حال بررسی", n: requests.filter((r) => r.status === "in_progress").length, c: "var(--blue)" },
    { k: "منتظر مسافر", n: requests.filter((r) => r.status === "wait_for_passenger").length, c: "var(--navy)" },
    { k: "قطعی‌شده", n: confirmedReqs.length, c: "var(--green)" },
    { k: "رد‌شده", n: requests.filter((r) => r.status === "decline").length, c: "var(--red)" },
  ];
  const maxN = Math.max(1, ...dist.map((d) => d.n));

  let body;
  if (current) {
    body = (
      <RequestDetail
        r={current}
        role="supplier"
        onBack={() => setSel(null)}
        onOpenPrice={(r) => { setPriceFor(r.id); setPriceVal(r.proposedPrice ? String(r.proposedPrice) : ""); }}
        actions={{
          startReview: (r) => actions.startReview(r),
          reject: (r) => actions.reject(r),
          confirm: (r) => actions.confirm(r),
          cancel: (r) => actions.supplierCancel(r),
        }}
      />
    );
  } else if (tab === "dashboard") {
    body = (
      <div className="cb-pad">
        <div className="cb-sec-title"><TrendingUp size={15} />آمار کلی<span className="ln" /></div>
        <div className="cb-stat-grid">
          <div className="cb-stat cb-stat--navy"><span className="cb-stat-num">{toFa(total)}</span><span className="cb-stat-lbl">کل درخواست‌ها</span></div>
          <div className="cb-stat cb-stat--yellow"><span className="cb-stat-num">{toFa(pendingCount)}</span><span className="cb-stat-lbl">در انتظار بررسی</span></div>
          <div className="cb-stat"><span className="cb-stat-num" style={{ color: "var(--green)" }}>{toFa(confirmedReqs.length)}</span><span className="cb-stat-lbl">سفر قطعی‌شده</span></div>
          <div className="cb-stat"><span className="cb-stat-num" style={{ color: "var(--navy)" }}>{toFa(requests.filter((r) => r.status === "wait_for_passenger").length)}</span><span className="cb-stat-lbl">منتظر پاسخ مسافر</span></div>
        </div>

        <div className="cb-card" style={{ marginTop: 14, background: "linear-gradient(150deg,#16264a,#1f3460)", border: "none", color: "#fff" }}>
          <div style={{ fontSize: 12, color: "#aab6d6" }}>درآمد سفرهای قطعی‌شده</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "var(--yellow)", marginTop: 6 }}>{fmtToman(revenue)}</div>
        </div>

        <div className="cb-sec-title"><LayoutGrid size={15} />وضعیت درخواست‌ها<span className="ln" /></div>
        <div className="cb-card">
          {dist.map((d, i) => (
            <div key={i} style={{ marginBottom: i === dist.length - 1 ? 0 : 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
                <span style={{ color: "var(--ink)" }}>{d.k}</span><span style={{ color: "var(--muted)" }}>{toFa(d.n)}</span>
              </div>
              <div style={{ height: 8, background: "#eef1fa", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${(d.n / maxN) * 100}%`, height: "100%", background: d.c, borderRadius: 999, transition: "width .4s" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (tab === "history") {
    const archive = requests.filter((r) => ["done", "decline", "cancelled"].includes(r.status));
    body = (
      <div className="cb-pad">
        <div className="cb-sec-title"><History size={15} />آرشیو درخواست‌ها<span className="ln" /></div>
        {archive.length ? archive.map((r) => <PassCard key={r.id} r={r} onClick={() => setSel(r.id)} />)
          : <Empty icon={History} title="آرشیو خالی است" text="درخواست‌های بسته‌شده اینجا بایگانی می‌شوند." />}
      </div>
    );
  } else {
    body = (
      <div className="cb-pad">
        <div className="cb-filters">
          {SUP_FILTERS.map((ff) => (
            <button key={ff.id} className={`cb-fchip${filter === ff.id ? " on" : ""}`} onClick={() => setFilter(ff.id)}>
              {ff.label}<span className="cnt">{toFa(countFor(ff.id))}</span>
            </button>
          ))}
        </div>
        {loading && <div className="cb-info-strip">در حال بارگذاری درخواست‌ها…</div>}
        {list.length ? list.map((r) => (
          <div key={r.id}>
            <PassCard r={r} onClick={() => setSel(r.id)} />
          </div>
        )) : !loading && <Empty icon={Inbox} title="درخواستی در این دسته نیست" text="با تغییر فیلتر، سایر درخواست‌ها را ببینید." />}
      </div>
    );
  }

  return (
    <>
      <div className="cb-head cb-head--sup">
        <div className="cb-head-row">
          {current ? (
            <button className="cb-iconbtn" onClick={() => setSel(null)}><ChevronRight size={20} /></button>
          ) : (
            <div className="cb-logo" style={{ background: "var(--navy-700)", color: "var(--yellow)" }}><LayoutGrid size={19} /></div>
          )}
          <div className="cb-brand">
            {current ? (
              <div><div style={{ fontSize: 15, fontWeight: 800 }}>مدیریت درخواست</div>
                <div className="cb-sub" style={{ direction: "ltr", textAlign: "right" }}>{current.code}</div></div>
            ) : (
              <div><div className="cb-wordmark">پنل <b>تأمین‌کننده</b></div>
                <div className="cb-sub">مدیریت درخواست‌های دربستی</div></div>
            )}
          </div>
          {!current && <span className="cb-tag"><LayoutGrid size={13} />تأمین‌کننده</span>}
          <button className="cb-iconbtn" onClick={onExit} title="خروج از پنل"><LogOut size={18} /></button>
        </div>
      </div>

      <div className="cb-body">{body}</div>

      {!current && (
        <div className="cb-nav">
          {[
            { id: "inbox", icon: Inbox, label: "درخواست‌ها", badge: pendingCount },
            { id: "dashboard", icon: TrendingUp, label: "داشبورد" },
            { id: "history", icon: History, label: "آرشیو" },
          ].map((n) => (
            <button key={n.id} className={`cb-nav-item${tab === n.id ? " active" : ""}`} onClick={() => setTab(n.id)}>
              <div className="cb-nav-ico"><n.icon size={20} /></div>{n.label}
              {n.badge ? <span className="cb-nav-badge">{toFa(n.badge)}</span> : null}
            </button>
          ))}
        </div>
      )}

      {priceFor !== null && (
        <Sheet title="ارسال پیشنهاد قیمت" onClose={() => setPriceFor(null)}>
          <div className="cb-info-strip" style={{ marginBottom: 14 }}>
            <Wallet size={18} color="#f4b400" />مبلغ نهایی این سفر را برای مسافر ارسال کنید.
          </div>
          <div className="cb-field">
            <label className="cb-label"><Wallet size={15} />مبلغ پیشنهادی (تومان)</label>
            <div style={{ position: "relative" }}>
              <input className="cb-input" inputMode="numeric" autoFocus placeholder="مثلاً ۴۸٬۰۰۰٬۰۰۰"
                value={priceVal ? toFa(Number(priceVal).toLocaleString("en-US")) : ""}
                onChange={(e) => setPriceVal(e.target.value.replace(/[^\d۰-۹]/g, "").replace(/[۰-۹]/g, (d) => FA.indexOf(d)))} />
              <span className="cb-suffix">تومان</span>
            </div>
          </div>
          <button className="cb-btn primary" onClick={sendPrice}><Send size={17} />ارسال پیشنهاد به مسافر</button>
        </Sheet>
      )}
    </>
  );
}

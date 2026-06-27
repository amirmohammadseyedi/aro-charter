import { Link } from "react-router-dom";
import { Bus, LayoutGrid, User, ClipboardList } from "lucide-react";

export default function AuthScreen({
  variant,
  title,
  hint,
  linkTo,
  linkLabel,
  children,
  foot,
}) {
  const isPax = variant === "pax";

  return (
    <div className={`cb-auth ${isPax ? "pax" : "sup"}`}>
      <div className="cb-auth-hero">
        <div className="cb-auth-logo">
          {isPax ? <Bus size={36} /> : <LayoutGrid size={32} />}
        </div>
        <div className="cb-auth-brand">
          {isPax ? <><b>اتوبوس</b> دربستی</> : <>پنل <b>تأمین‌کننده</b></>}
        </div>
        <div className="cb-auth-role">
          {isPax ? <><User size={13} /> اپلیکیشن مسافر</> : <><ClipboardList size={13} /> سامانهٔ مدیریت ناوگان</>}
        </div>
        <div className="cb-auth-sub">
          {isPax
            ? "سفر گروهی‌ات را ثبت کن و بهترین قیمت را بگیر."
            : "درخواست‌های دربستی را بررسی و مدیریت کن."}
        </div>
      </div>
      <div className="cb-auth-card">
        <h3>{title}</h3>
        <div className="hint">{hint}</div>
        {children}
        {linkTo && (
          <div className="cb-auth-demo">
            <Link to={linkTo}>{linkLabel}</Link>
          </div>
        )}
      </div>
      <div className="cb-auth-foot">{foot}</div>
    </div>
  );
}

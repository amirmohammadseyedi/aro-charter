import { Bus, ArrowLeft } from "lucide-react";

export default function RoutePass({ r }) {
  return (
    <div className="cb-route">
      <div className="cb-route-end">
        <span className="cb-route-city">{r.origin}</span>
        <span className="cb-route-lbl">مبدأ</span>
      </div>
      <div className="cb-path">
        <span className="dot s" />
        <span className="bus"><Bus size={17} /></span>
        <ArrowLeft className="arr" size={14} />
        <span className="dot e" />
      </div>
      <div className="cb-route-end dest">
        <span className="cb-route-city">{r.destination}</span>
        <span className="cb-route-lbl">مقصد</span>
      </div>
    </div>
  );
}

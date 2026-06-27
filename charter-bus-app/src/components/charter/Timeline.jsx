import { STATUS } from "../../constants/domain.js";

export default function Timeline({ history }) {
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

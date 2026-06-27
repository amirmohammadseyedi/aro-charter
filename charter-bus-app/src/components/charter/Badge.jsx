import { STATUS } from "../../constants/domain.js";

export default function Badge({ status }) {
  const s = STATUS[status] || { label: status, tone: "wait" };
  return <span className={`cb-badge ${s.tone}`}><i className="pip" />{s.label}</span>;
}

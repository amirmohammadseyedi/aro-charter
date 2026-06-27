export default function Empty({ icon: Ico, title, text }) {
  return (
    <div className="cb-empty">
      <div className="ico"><Ico size={28} /></div>
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  );
}

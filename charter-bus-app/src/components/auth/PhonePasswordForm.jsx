import { useState } from "react";
import { Phone, ChevronLeft } from "lucide-react";

export default function PhonePasswordForm({
  submitLabel,
  onSubmit,
  loading = false,
  error = "",
}) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ phone, password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="cb-fieldset">
        <div className="cb-field">
          <label>شماره موبایل</label>
          <div className="cb-input-wrap">
            <Phone size={16} />
            <input
              inputMode="tel"
              placeholder="0912 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="cb-field">
          <label>گذرواژه</label>
          <div className="cb-input-wrap">
            <input
              type="password"
              placeholder="حداقل ۸ کاراکتر"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>
      </div>
      {error && <div className="cb-err-text" style={{ marginBottom: 12 }}>{error}</div>}
      <button className="cb-auth-btn" type="submit" disabled={loading}>
        {submitLabel} <ChevronLeft size={18} />
      </button>
    </form>
  );
}

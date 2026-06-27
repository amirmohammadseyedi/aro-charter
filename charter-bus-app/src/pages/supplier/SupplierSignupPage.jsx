import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import AuthScreen from "../../components/auth/AuthScreen.jsx";
import PhonePasswordForm from "../../components/auth/PhonePasswordForm.jsx";
import { supplierSignup } from "../../api/auth.js";
import { saveAuth } from "../../lib/authStorage.js";
import { normalizePhone } from "../../lib/phone.js";
import { Toasts } from "../../context/RequestsContext.jsx";

export default function SupplierSignupPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ phone, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await supplierSignup(normalizePhone(phone), password);
      saveAuth("supplier", data);
      navigate("/supplier/panel", { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DeviceLayout>
      <AuthScreen
        variant="sup"
        title="ثبت‌نام تأمین‌کننده"
        hint="شماره موبایل و گذرواژه اپراتور را وارد کنید."
        linkTo="/supplier/login"
        linkLabel="قبلاً ثبت‌نام کردید؟ وارد شوید"
        foot="دسترسی ویژهٔ اپراتورهای مجاز."
      >
        <PhonePasswordForm
          submitLabel={loading ? "در حال ثبت‌نام..." : "ثبت‌نام و ورود"}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
      </AuthScreen>
      <Toasts />
    </DeviceLayout>
  );
}

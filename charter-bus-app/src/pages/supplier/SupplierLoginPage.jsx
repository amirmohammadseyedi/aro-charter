import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import AuthScreen from "../../components/auth/AuthScreen.jsx";
import PhonePasswordForm from "../../components/auth/PhonePasswordForm.jsx";
import { supplierLogin } from "../../api/auth.js";
import { saveAuth } from "../../lib/authStorage.js";
import { normalizePhone } from "../../lib/phone.js";
import { Toasts } from "../../context/RequestsContext.jsx";

export default function SupplierLoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ phone, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await supplierLogin(normalizePhone(phone), password);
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
        title="ورود اپراتور"
        hint="با شماره موبایل و گذرواژه وارد پنل شوید."
        linkTo="/supplier/signup"
        linkLabel="حساب ندارید؟ ثبت‌نام کنید"
        foot="دسترسی ویژهٔ اپراتورهای مجاز."
      >
        <PhonePasswordForm
          submitLabel={loading ? "در حال ورود..." : "ورود به پنل"}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
      </AuthScreen>
      <Toasts />
    </DeviceLayout>
  );
}

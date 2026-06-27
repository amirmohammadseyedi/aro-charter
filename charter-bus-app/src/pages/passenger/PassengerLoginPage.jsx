import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import AuthScreen from "../../components/auth/AuthScreen.jsx";
import PhonePasswordForm from "../../components/auth/PhonePasswordForm.jsx";
import { passengerLogin } from "../../api/auth.js";
import { saveAuth } from "../../lib/authStorage.js";
import { normalizePhone } from "../../lib/phone.js";
import { Toasts } from "../../context/RequestsContext.jsx";

export default function PassengerLoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ phone, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await passengerLogin(normalizePhone(phone), password);
      saveAuth("passenger", data);
      navigate("/passenger/panel", { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DeviceLayout>
      <AuthScreen
        variant="pax"
        title="ورود"
        hint="با شماره موبایل و گذرواژه وارد حساب خود شوید."
        linkTo="/passenger/signup"
        linkLabel="حساب ندارید؟ ثبت‌نام کنید"
        foot="با ورود، شرایط استفاده را می‌پذیرید."
      >
        <PhonePasswordForm
          submitLabel={loading ? "در حال ورود..." : "ورود به حساب"}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
      </AuthScreen>
      <Toasts />
    </DeviceLayout>
  );
}

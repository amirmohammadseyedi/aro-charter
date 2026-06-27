import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import AuthScreen from "../../components/auth/AuthScreen.jsx";
import PhonePasswordForm from "../../components/auth/PhonePasswordForm.jsx";
import { passengerSignup } from "../../api/auth.js";
import { saveAuth } from "../../lib/authStorage.js";
import { normalizePhone } from "../../lib/phone.js";
import { Toasts } from "../../context/RequestsContext.jsx";

export default function PassengerSignupPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ phone, password }) => {
    setLoading(true);
    setError("");
    try {
      const data = await passengerSignup(normalizePhone(phone), password);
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
        title="ثبت‌نام"
        hint="شماره موبایل و گذرواژه خود را وارد کنید."
        linkTo="/passenger/login"
        linkLabel="قبلاً ثبت‌نام کردید؟ وارد شوید"
        foot="اطلاعات شما محرمانه نگه داشته می‌شود."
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

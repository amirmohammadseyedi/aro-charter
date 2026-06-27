import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import NewRequestForm from "../../components/charter/NewRequestForm.jsx";
import { useRequests, Toasts } from "../../context/RequestsContext.jsx";
import { clearAuth, isAuthed } from "../../lib/authStorage.js";

function PassengerNewRequest() {
  const navigate = useNavigate();
  const { actions } = useRequests();

  useEffect(() => {
    if (!isAuthed("passenger")) {
      navigate("/passenger/login", { replace: true });
    }
  }, [navigate]);

  const onSubmit = async (data) => {
    try {
      await actions.addRequest(data);
      navigate("/passenger/panel", { replace: true });
    } catch {
      // toast shown in context
    }
  };

  if (!isAuthed("passenger")) return null;

  return (
    <>
      <div className="cb-head">
        <div className="cb-head-row">
          <button className="cb-iconbtn" onClick={() => navigate("/passenger/panel")} title="بازگشت">
            <ChevronRight size={20} />
          </button>
          <div className="cb-brand">
            <div style={{ fontSize: 15, fontWeight: 800 }}>ثبت درخواست جدید</div>
            <div className="cb-sub">اتوبوس دربستی</div>
          </div>
        </div>
      </div>
      <div className="cb-body">
        <NewRequestForm onSubmit={onSubmit} />
      </div>
      <Toasts />
    </>
  );
}

export default function PassengerNewRequestPage() {
  return (
    <DeviceLayout>
      <PassengerNewRequest />
    </DeviceLayout>
  );
}

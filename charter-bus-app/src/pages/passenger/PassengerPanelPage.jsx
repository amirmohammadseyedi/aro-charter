import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import PassengerApp from "../../features/passenger/PassengerApp.jsx";
import { useRequests, Toasts } from "../../context/RequestsContext.jsx";
import { clearAuth, isAuthed } from "../../lib/authStorage.js";

function PassengerPanel() {
  const navigate = useNavigate();
  const { requests, loading, actions, loadPassengerRequests } = useRequests();

  useEffect(() => {
    if (!isAuthed("passenger")) {
      navigate("/passenger/login", { replace: true });
      return;
    }
    loadPassengerRequests();
  }, [navigate, loadPassengerRequests]);

  const onExit = () => {
    clearAuth("passenger");
    navigate("/passenger/login", { replace: true });
  };

  if (!isAuthed("passenger")) return null;

  return (
    <>
      <PassengerApp requests={requests} loading={loading} actions={actions} onExit={onExit} />
      <Toasts />
    </>
  );
}

export default function PassengerPanelPage() {
  return (
    <DeviceLayout>
      <PassengerPanel />
    </DeviceLayout>
  );
}

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DeviceLayout from "../../layouts/DeviceLayout.jsx";
import SupplierApp from "../../features/supplier/SupplierApp.jsx";
import { useRequests, Toasts } from "../../context/RequestsContext.jsx";
import { clearAuth, isAuthed } from "../../lib/authStorage.js";

function SupplierPanel() {
  const navigate = useNavigate();
  const { requests, loading, actions, loadSupplierRequests } = useRequests();

  useEffect(() => {
    if (!isAuthed("supplier")) {
      navigate("/supplier/login", { replace: true });
      return;
    }
    loadSupplierRequests();
    const id = setInterval(() => {
      if (isAuthed("supplier")) loadSupplierRequests({ silent: true });
    }, 10000);
    return () => clearInterval(id);
  }, [navigate, loadSupplierRequests]);

  const onExit = () => {
    clearAuth("supplier");
    navigate("/supplier/login", { replace: true });
  };

  if (!isAuthed("supplier")) return null;

  return (
    <>
      <SupplierApp requests={requests} loading={loading} actions={actions} onExit={onExit} />
      <Toasts />
    </>
  );
}

export default function SupplierPanelPage() {
  return (
    <DeviceLayout>
      <SupplierPanel />
    </DeviceLayout>
  );
}

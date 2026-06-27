import { createContext, useCallback, useContext, useState } from "react";
import { Check, X, AlertCircle } from "lucide-react";
import {
  createPassengerRequest,
  fetchPassengerRequests,
  fetchSupplierRequests,
  updatePassengerRequest,
  updateSupplierRequest,
} from "../api/requests.js";
import { formToApiPayload } from "../lib/requestForm.js";
import { clearAuth, getAccessToken } from "../lib/authStorage.js";

const RequestsContext = createContext(null);

export function RequestsProvider({ children }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (text, kind = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  };

  const handleApiError = (err, role) => {
    if (err.status === 401) {
      clearAuth(role);
      toast("نشست منقضی شده — لطفاً دوباره وارد شوید", "bad");
      const loginPath = role === "passenger" ? "/passenger/login" : "/supplier/login";
      setTimeout(() => { window.location.href = loginPath; }, 600);
      return;
    }
    toast(err.message, "bad");
  };

  const loadPassengerRequests = useCallback(async () => {
    if (!getAccessToken("passenger")) {
      toast("توکن ورود پیدا نشد — دوباره وارد شوید", "bad");
      return;
    }
    setLoading(true);
    try {
      const data = await fetchPassengerRequests();
      setRequests(data);
    } catch (err) {
      handleApiError(err, "passenger");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSupplierRequests = useCallback(async () => {
    if (!getAccessToken("supplier")) {
      toast("توکن ورود پیدا نشد — دوباره وارد شوید", "bad");
      return;
    }
    setLoading(true);
    try {
      const data = await fetchSupplierRequests();
      setRequests(data);
    } catch (err) {
      handleApiError(err, "supplier");
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = async (role) => {
    if (role === "passenger") return loadPassengerRequests();
    return loadSupplierRequests();
  };

  const actions = {
    addRequest: async (form) => {
      try {
        await createPassengerRequest(formToApiPayload(form));
        await loadPassengerRequests();
        toast("درخواست شما ثبت و برای تأمین‌کننده ارسال شد", "ok");
      } catch (err) {
        toast(err.message, "bad");
        throw err;
      }
    },
    startReview: async (r) => {
      try {
        await updateSupplierRequest(r.id, { status: "in_progress" });
        await loadSupplierRequests();
        toast("درخواست به حالت «در حال بررسی» رفت", "info");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    reject: async (r) => {
      try {
        await updateSupplierRequest(r.id, { status: "decline" });
        await loadSupplierRequests();
        toast("درخواست رد شد", "bad");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    sendQuote: async (id) => {
      try {
        await updateSupplierRequest(id, { status: "wait_for_passenger" });
        await loadSupplierRequests();
        toast("پیشنهاد قیمت برای مسافر ارسال شد", "ok");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    passengerAccept: async (r) => {
      try {
        await updatePassengerRequest(r.id, { status: "accept_passenger" });
        await loadPassengerRequests();
        toast("پیشنهاد را تأیید کردید", "ok");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    passengerDecline: async (r) => {
      try {
        await updatePassengerRequest(r.id, { status: "decline" });
        await loadPassengerRequests();
        toast("پیشنهاد را رد کردید", "bad");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    confirm: async (r) => {
      try {
        await updateSupplierRequest(r.id, { status: "done" });
        await loadSupplierRequests();
        toast("سفر با موفقیت قطعی شد", "ok");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
  };

  return (
    <RequestsContext.Provider
      value={{
        requests,
        loading,
        actions,
        toasts,
        loadPassengerRequests,
        loadSupplierRequests,
        refresh,
      }}
    >
      {children}
    </RequestsContext.Provider>
  );
}

export function useRequests() {
  return useContext(RequestsContext);
}

export function Toasts() {
  const { toasts } = useRequests();
  return (
    <div className="cb-toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`cb-toast ${t.kind}`}>
          <span className="tic">
            {t.kind === "ok" ? <Check size={15} /> : t.kind === "bad" ? <X size={15} /> : <AlertCircle size={15} />}
          </span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

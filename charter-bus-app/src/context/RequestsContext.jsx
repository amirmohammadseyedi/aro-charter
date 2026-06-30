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

  // merge freshly fetched data into state and surface a toast when brand-new requests appear
  const applyData = (data, { silent } = {}) => {
    setRequests((prev) => {
      if (silent && Array.isArray(data) && Array.isArray(prev)) {
        const prevIds = new Set(prev.map((r) => r.id));
        const added = data.filter((r) => !prevIds.has(r.id));
        if (added.length) {
          toast(added.length === 1 ? "یک درخواست جدید دریافت شد" : `${added.length} درخواست جدید دریافت شد`, "info");
        }
      }
      return data;
    });
  };

  const loadPassengerRequests = useCallback(async ({ silent = false } = {}) => {
    if (!getAccessToken("passenger")) {
      if (!silent) toast("توکن ورود پیدا نشد — دوباره وارد شوید", "bad");
      return;
    }
    if (!silent) setLoading(true);
    try {
      const data = await fetchPassengerRequests();
      applyData(data, { silent });
    } catch (err) {
      if (!silent) handleApiError(err, "passenger");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const loadSupplierRequests = useCallback(async ({ silent = false } = {}) => {
    if (!getAccessToken("supplier")) {
      if (!silent) toast("توکن ورود پیدا نشد — دوباره وارد شوید", "bad");
      return;
    }
    if (!silent) setLoading(true);
    try {
      const data = await fetchSupplierRequests();
      applyData(data, { silent });
    } catch (err) {
      if (!silent) handleApiError(err, "supplier");
    } finally {
      if (!silent) setLoading(false);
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
    sendQuote: async (id, price) => {
      try {
        const body = { status: "wait_for_passenger" };
        if (price != null && price !== "") body.proposed_price_toman = Number(price);
        await updateSupplierRequest(id, body);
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
    supplierCancel: async (r) => {
      try {
        await updateSupplierRequest(r.id, { status: "cancelled", cancelled_by: "supplier" });
        await loadSupplierRequests();
        toast("سفر لغو شد", "bad");
      } catch (err) {
        toast(err.message, "bad");
      }
    },
    passengerCancel: async (r) => {
      try {
        await updatePassengerRequest(r.id, { status: "cancelled", cancelled_by: "passenger" });
        await loadPassengerRequests();
        toast("سفر لغو شد", "bad");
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

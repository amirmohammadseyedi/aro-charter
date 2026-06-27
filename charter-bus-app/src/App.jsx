import { Navigate, Route, Routes } from "react-router-dom";
import { RequestsProvider } from "./context/RequestsContext.jsx";
import PassengerLoginPage from "./pages/passenger/PassengerLoginPage.jsx";
import PassengerSignupPage from "./pages/passenger/PassengerSignupPage.jsx";
import PassengerPanelPage from "./pages/passenger/PassengerPanelPage.jsx";
import PassengerNewRequestPage from "./pages/passenger/PassengerNewRequestPage.jsx";
import SupplierLoginPage from "./pages/supplier/SupplierLoginPage.jsx";
import SupplierSignupPage from "./pages/supplier/SupplierSignupPage.jsx";
import SupplierPanelPage from "./pages/supplier/SupplierPanelPage.jsx";

export default function App() {
  return (
    <RequestsProvider>
      <Routes>
      <Route path="/" element={<Navigate to="/passenger/login" replace />} />

      <Route path="/passenger/login" element={<PassengerLoginPage />} />
      <Route path="/passenger/signup" element={<PassengerSignupPage />} />
      <Route path="/passenger/panel" element={<PassengerPanelPage />} />
      <Route path="/passenger/requests/new" element={<PassengerNewRequestPage />} />

      <Route path="/supplier/login" element={<SupplierLoginPage />} />
      <Route path="/supplier/signup" element={<SupplierSignupPage />} />
      <Route path="/supplier/panel" element={<SupplierPanelPage />} />

      <Route path="*" element={<Navigate to="/passenger/login" replace />} />
      </Routes>
    </RequestsProvider>
  );
}

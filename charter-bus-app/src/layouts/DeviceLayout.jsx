export default function DeviceLayout({ children }) {
  return (
    <div className="cb">
      <div className="cb-backdrop">
        <div className="cb-device">
          <div className="cb-screen">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

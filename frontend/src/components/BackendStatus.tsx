
import { useBackendMonitor } from "../hooks/useBackendMonitor";
import "./css/BackendStatus.css";

function BackendStatus() {
  const { status } = useBackendMonitor();

  const statusDetails = {
    checking: {
      label: "Checking...",
      className: "checking",
    },
    waking: {
      label: "Waking up...",
      className: "waking",
    },
    online: {
      label: "Backend Online",
      className: "online",
    },
    offline: {
      label: "Backend Offline",
      className: "offline",
    },
  };

  const current = statusDetails[status];

  return (
    <div
      className={`backend-status ${current.className}`}
      title="Live backend connection status"
      role="status"
      aria-live="polite"
    >
      <span className="backend-status-dot" />
      <span>{current.label}</span>
    </div>
  );
}

export default BackendStatus;


import { useEffect, useState } from "react";
import {
  checkBackendHealth,
  type BackendStatus,
} from "../services/backendMonitor";

export function useBackendMonitor() {
  const [status, setStatus] = useState<BackendStatus>("checking");

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    let retryCount = 0;

    const check = async () => {
      if (active) {
        setStatus((current) =>
          current === "online" ? "online" : "waking"
        );
      }

      const isOnline = await checkBackendHealth();

      if (!active) return;

      if (isOnline) {
        setStatus("online");
        retryCount = 0;

        // Check again after 60 seconds.
        timer = window.setTimeout(check, 60000);
      } else {
        retryCount += 1;
        setStatus(retryCount >= 12 ? "offline" : "waking");

        // Retry every 5 seconds while waking up.
        // After 12 failures, continue checking every 30 seconds.
        timer = window.setTimeout(
          check,
          retryCount >= 12 ? 30000 : 5000
        );
      }
    };

    void check();

    return () => {
      active = false;
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  return { status };
}

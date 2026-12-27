import { useEffect, useRef, useState } from "react";
import { API_BASE } from "@/lib/api";

export function useOrderLiveUpdates(refetch: (quiet?: boolean) => void | Promise<void>) {
  const [status, setStatus] = useState<"Live" | "Reconnecting">("Reconnecting");
  const refetchRef = useRef(refetch);

  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    let stopped = false;
    const source = new EventSource(`${API_BASE}/live/orders`, { withCredentials: true });

    const refresh = () => {
      if (!stopped) void refetchRef.current(true);
    };
    const onOpen = () => {
      setStatus("Live");
      refresh();
    };
    const onError = () => setStatus("Reconnecting");
    source.addEventListener("open", onOpen);
    source.addEventListener("error", onError);
    source.addEventListener("order", refresh);
    source.addEventListener("payment", refresh);

    const interval = window.setInterval(refresh, 30_000);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      source.removeEventListener("open", onOpen);
      source.removeEventListener("error", onError);
      source.removeEventListener("order", refresh);
      source.removeEventListener("payment", refresh);
      source.close();
    };
  }, []);

  return status;
}

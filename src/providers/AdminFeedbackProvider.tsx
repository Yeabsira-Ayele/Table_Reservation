"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

type ConfirmationOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: "default" | "destructive";
};

type NotificationKind = "success" | "error";
type Notification = { id: number; kind: NotificationKind; message: string };

type AdminFeedbackContextValue = {
  confirm: (options: ConfirmationOptions) => Promise<boolean>;
  notify: (kind: NotificationKind, message: string) => void;
};

const AdminFeedbackContext = createContext<AdminFeedbackContextValue | null>(null);

export function AdminFeedbackProvider({ children }: { children: ReactNode }) {
  const [confirmation, setConfirmation] = useState<ConfirmationOptions | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const pendingConfirmation = useRef<((confirmed: boolean) => void) | null>(null);
  const notificationId = useRef(0);
  const notificationTimers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const confirm = useCallback((options: ConfirmationOptions) => new Promise<boolean>((resolve) => {
    pendingConfirmation.current?.(false);
    pendingConfirmation.current = resolve;
    setConfirmation(options);
  }), []);

  const finishConfirmation = useCallback((confirmed: boolean) => {
    const resolve = pendingConfirmation.current;
    pendingConfirmation.current = null;
    setConfirmation(null);
    resolve?.(confirmed);
  }, []);

  const dismissNotification = useCallback((id: number) => {
    const timer = notificationTimers.current.get(id);
    if (timer) clearTimeout(timer);
    notificationTimers.current.delete(id);
    setNotifications((current) => current.filter((notification) => notification.id !== id));
  }, []);

  const notify = useCallback((kind: NotificationKind, message: string) => {
    const id = ++notificationId.current;
    setNotifications((current) => [...current, { id, kind, message }]);
    if (kind === "success") {
      notificationTimers.current.set(id, setTimeout(() => dismissNotification(id), 4500));
    }
  }, [dismissNotification]);
  const contextValue = useMemo(() => ({ confirm, notify }), [confirm, notify]);

  useEffect(() => () => {
    pendingConfirmation.current?.(false);
    notificationTimers.current.forEach(clearTimeout);
  }, []);

  return (
    <AdminFeedbackContext.Provider value={contextValue}>
      {children}
      <Dialog
        open={confirmation !== null}
        onClose={() => finishConfirmation(false)}
        title={confirmation?.title ?? ""}
        description={confirmation?.message}
        contentClassName="mt-6 flex justify-end gap-3"
      >
        <Button type="button" variant="outline" onClick={() => finishConfirmation(false)}>Cancel</Button>
        <Button
          type="button"
          variant={confirmation?.variant ?? "default"}
          onClick={() => finishConfirmation(true)}
        >
          {confirmation?.confirmLabel ?? "Confirm"}
        </Button>
      </Dialog>
      <div className="fixed bottom-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
        {notifications.map(({ id, kind, message }) => {
          const Icon = kind === "success" ? CheckCircle2 : XCircle;
          return (
            <div
              key={id}
              role={kind === "error" ? "alert" : "status"}
              aria-live={kind === "error" ? "assertive" : "polite"}
              className={`flex items-start gap-3 rounded-xl border bg-card p-4 text-sm text-foreground shadow-lg ${
                kind === "success" ? "border-success/50" : "border-danger/50"
              }`}
            >
              <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${kind === "success" ? "text-success" : "text-danger"}`} />
              <p className="min-w-0 flex-1">{message}</p>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissNotification(id)}
                className="rounded p-1 text-muted-foreground hover:bg-soft hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback() {
  const context = useContext(AdminFeedbackContext);
  if (!context) throw new Error("useAdminFeedback must be used within AdminFeedbackProvider.");
  return context;
}

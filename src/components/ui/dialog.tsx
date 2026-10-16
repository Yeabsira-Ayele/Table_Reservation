"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

// Built on the native <dialog>: focus trapping and Esc come from the browser.
export function Dialog({
  open, onClose, title, description, children,
}: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-border bg-card p-6 text-foreground backdrop:bg-black/50"
    >
      <h2 id={titleId} className="font-serif text-xl font-semibold">{title}</h2>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      <div className="mt-6 flex justify-end gap-3">{children}</div>
    </dialog>
  );
}

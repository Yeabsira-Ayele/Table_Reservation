import clsx from "clsx";
import type { ReactNode } from "react";

// Always pair colour with a text label.
export function Badge({ tone = "muted", children }: { tone?: "success" | "danger" | "muted"; children: ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tone === "success" && "bg-success/15 text-success",
        tone === "danger" && "bg-danger/15 text-danger",
        tone === "muted" && "bg-soft text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

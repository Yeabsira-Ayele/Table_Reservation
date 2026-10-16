import type { ReactNode } from "react";

// Shared layout for empty, error and not-found states.
export function StateMessage({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <h1 className="font-serif text-2xl font-semibold">{title}</h1>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

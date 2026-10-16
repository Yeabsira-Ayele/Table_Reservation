import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

type Opts = {
  variant?: "primary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  full?: boolean;
};

// Also used to style <Link> as a button: <Link className={buttonVariants({ size: "lg" })}>
export function buttonVariants({ variant = "primary", size = "md", full = false }: Opts = {}) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
    size === "lg" && "h-12 px-6 text-base",
    size === "md" && "h-10 px-4 text-sm",
    size === "sm" && "h-9 px-3 text-sm",
    full && "w-full",
    variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90",
    variant === "outline" && "border border-border text-foreground hover:bg-soft",
    variant === "danger" && "bg-danger text-primary-foreground hover:opacity-90",
  );
}

export function Button({
  variant, size, full, className, type = "button", ...props
}: Opts & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={clsx(buttonVariants({ variant, size, full }), className)} {...props} />;
}

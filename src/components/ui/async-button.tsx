"use client";

import { useRef, useState } from "react";
import { Button, type ButtonProps } from "./button";

type AsyncButtonProps = Omit<ButtonProps, "loading" | "onClick"> & {
  onAction: () => Promise<unknown>;
};

export function AsyncButton({ onAction, type = "button", ...props }: AsyncButtonProps) {
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);

  async function runAction() {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      await onAction();
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  return <Button {...props} type={type} loading={loading} onClick={() => void runAction()} />;
}

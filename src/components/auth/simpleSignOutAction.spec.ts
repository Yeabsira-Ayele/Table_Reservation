import { describe, expect, it, vi } from "vitest";
import {
  INITIAL_SIMPLE_SIGN_OUT_BUSY,
  runSimpleSignOut,
} from "./simpleSignOutAction";

describe("runSimpleSignOut", () => {
  it("clears busy and redirects after sign-out finishes", async () => {
    let resolveSignOut!: () => void;
    const signOutRequest = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSignOut = resolve;
        }),
    );
    const states: boolean[] = [];
    const redirect = vi.fn();

    const pending = runSimpleSignOut(signOutRequest, (busy) => states.push(busy), redirect);
    expect(states).toEqual([true]);
    expect(redirect).not.toHaveBeenCalled();

    resolveSignOut();
    await pending;

    expect(states).toEqual([true, false]);
    expect(redirect).toHaveBeenCalledOnce();
  });

  it("starts a fresh sign-in session with the button idle and clickable", async () => {
    const freshButtonBusy = INITIAL_SIMPLE_SIGN_OUT_BUSY;
    const buttonDisabled = freshButtonBusy;
    expect(freshButtonBusy).toBe(false);
    expect(buttonDisabled).toBe(false);
  });
});

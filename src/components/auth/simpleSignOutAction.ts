export const INITIAL_SIMPLE_SIGN_OUT_BUSY = false;

export async function runSimpleSignOut(
  signOutRequest: () => Promise<unknown>,
  setBusy: (busy: boolean) => void,
  redirect: () => void,
) {
  setBusy(true);
  try {
    await signOutRequest();
  } finally {
    setBusy(false);
    redirect();
  }
}

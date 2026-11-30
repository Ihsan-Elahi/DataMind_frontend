import { useCallback, useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../auth/authContext";

export default function ConfirmSignOutModal() {
  const {
    isSignOutConfirmationOpen,
    isSigningOut,
    cancelSignOut,
    confirmSignOut,
  } = useAuth();
  const dialogRef = useRef(null);
  const cancelButtonRef = useRef(null);
  const [error, setError] = useState("");

  const handleCancel = useCallback(() => {
    setError("");
    cancelSignOut();
  }, [cancelSignOut]);

  useEffect(() => {
    if (!isSignOutConfirmationOpen) return undefined;

    const previousFocus = document.activeElement;
    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        handleCancel();
        return;
      }

      if (event.key !== "Tab") return;
      const buttons = dialogRef.current?.querySelectorAll(
        "button:not([disabled])",
      );
      if (!buttons?.length) return;

      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [handleCancel, isSignOutConfirmationOpen]);

  if (!isSignOutConfirmationOpen) return null;

  async function handleConfirm() {
    setError("");
    try {
      await confirmSignOut();
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isSigningOut) {
      handleCancel();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={handleBackdropClick}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-out-title"
        aria-describedby="sign-out-description"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
          <LogOut size={22} aria-hidden="true" />
        </div>
        <h2
          id="sign-out-title"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          Are you sure you want to sign out?
        </h2>
        <p id="sign-out-description" className="mt-2 text-sm leading-6 text-slate-500">
          Your session will end and you will need to sign in again.
        </p>
        {error && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={handleCancel}
            disabled={isSigningOut}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSigningOut}
            className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSigningOut ? "Signing out…" : "Sign Out"}
          </button>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/authContext";
import AuthFrame from "../components/AuthFrame";
import PasswordInput from "../components/PasswordInput";

function ForgotPassword() {
  const { requestPasswordReset, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  useEffect(() => {
    if (step !== "code" || secondsRemaining <= 0) return undefined;

    const timer = window.setTimeout(() => {
      setSecondsRemaining((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsRemaining, step]);

  async function handleRequestCode(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await requestPasswordReset({ email: email.trim() });
      setEmail(response.email || email.trim());
      setOtp("");
      setNewPassword("");
      setSecondsRemaining(
        Math.max(0, Number(response.resend_after) || 0),
      );
      setStep("code");
    } catch (requestError) {
      setError(requestError.message || "Unable to send a reset code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await resetPassword({ email, otp, newPassword });
      navigate("/login", {
        replace: true,
        state: { message: "Password updated. Please sign in." },
      });
    } catch (resetError) {
      setError(resetError.message || "Unable to reset the password.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError("");
    setSubmitting(true);

    try {
      const response = await requestPasswordReset({ email });
      setSecondsRemaining(
        Math.max(0, Number(response.resend_after) || 0),
      );
      setOtp("");
      setNewPassword("");
    } catch (resendError) {
      setError(resendError.message || "Unable to resend the reset code.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDifferentEmail() {
    setStep("email");
    setOtp("");
    setNewPassword("");
    setError("");
    setSecondsRemaining(0);
  }

  return (
    <AuthFrame
      title={step === "email" ? "Forgot your password?" : "Reset your password"}
      description={
        step === "email"
          ? "Enter your email to receive a password reset code."
          : `If an account exists for ${email}, we sent a 6-digit code.`
      }
    >
      {step === "email" ? (
        <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {submitting ? "Sending code…" : "Send reset code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Reset code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 tracking-[0.3em] outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <PasswordInput
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              wrapperClassName="mt-2"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
            <span className="mt-1 block text-xs text-slate-400">
              Use at least 8 characters.
            </span>
          </label>
          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {submitting ? "Resetting…" : "Reset password"}
          </button>
          <button
            type="button"
            onClick={handleResendCode}
            disabled={submitting || secondsRemaining > 0}
            className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {secondsRemaining > 0
              ? `Resend code in ${secondsRemaining}s`
              : "Resend code"}
          </button>
          <button
            type="button"
            onClick={handleDifferentEmail}
            disabled={submitting}
            className="w-full text-sm font-medium text-slate-500 hover:text-slate-800 disabled:opacity-60"
          >
            Use a different email
          </button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-slate-500">
        Remember your password?{" "}
        <Link
          to="/login"
          className="font-semibold text-violet-600 hover:text-violet-800"
        >
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}

export default ForgotPassword;

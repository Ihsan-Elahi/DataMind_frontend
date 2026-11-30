import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthFrame from "../components/AuthFrame";
import { useAuth } from "../auth/authContext";
import PasswordInput from "../components/PasswordInput";

const REGISTERED_ACCOUNT_MESSAGE =
  "This account is already registered. Please sign in.";

function RegisterError({ message, loginState }) {
  if (message === REGISTERED_ACCOUNT_MESSAGE) {
    return (
      <p className="text-sm text-red-700" role="alert">
        This account is already registered. Please{" "}
        <Link
          to="/login"
          state={loginState}
          className="font-semibold underline hover:text-red-900"
        >
          sign in
        </Link>
        .
      </p>
    );
  }

  return message ? (
    <p className="text-sm text-red-700" role="alert">
      {message}
    </p>
  ) : null;
}

function Register() {
  const {
    requestRegistrationOtp,
    verifyRegistrationOtp,
    resendRegistrationOtp,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("details");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  useEffect(() => {
    if (step !== "verification" || secondsRemaining <= 0) return undefined;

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
      const response = await requestRegistrationOtp({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setEmail(response.email || email.trim());
      setOtp("");
      setSecondsRemaining(Math.max(0, Number(response.resend_after) || 0));
      setStep("verification");
    } catch (requestError) {
      setError(requestError.message || "Unable to send a verification code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await verifyRegistrationOtp({ email, otp });
      const returnTo = location.state?.from;
      navigate(
        returnTo?.pathname
          ? {
              pathname: returnTo.pathname,
              search: returnTo.search || "",
              hash: returnTo.hash || "",
            }
          : "/dashboard",
        {
          replace: true,
          state: returnTo?.state,
        },
      );
    } catch (verificationError) {
      setError(verificationError.message || "Unable to verify the code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError("");
    setSubmitting(true);

    try {
      const response = await resendRegistrationOtp({ email });
      setSecondsRemaining(Math.max(0, Number(response.resend_after) || 0));
      setOtp("");
    } catch (resendError) {
      setError(resendError.message || "Unable to resend the verification code.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDifferentEmail() {
    setStep("details");
    setOtp("");
    setError("");
    setSecondsRemaining(0);
  }

  return (
    <AuthFrame
      title={step === "details" ? "Create your account" : "Verify your email"}
      description={
        step === "details"
          ? "Register to upload datasets and run inference jobs."
          : `Enter the 6-digit code sent to ${email}.`
      }
    >
      {step === "details" ? (
        <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              type="text"
              autoComplete="name"
              maxLength={80}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </label>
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
          <label className="block text-sm font-medium text-slate-700">
            Password
            <PasswordInput
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              wrapperClassName="mt-2"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
            <span className="mt-1 block text-xs text-slate-400">
              Use at least 8 characters.
            </span>
          </label>
          <RegisterError message={error} loginState={location.state} />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {submitting ? "Sending code…" : "Send verification code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Verification code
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
          <RegisterError message={error} loginState={location.state} />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {submitting ? "Verifying…" : "Verify and create account"}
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
        Already have an account?{" "}
        <Link
          to="/login"
          state={location.state}
          className="font-semibold text-violet-600 hover:text-violet-800"
        >
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}

export default Register;

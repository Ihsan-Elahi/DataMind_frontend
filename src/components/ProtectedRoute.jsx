import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/authContext";
import SignInRequired from "./SignInRequired";

export default function ProtectedRoute() {
  const { session, authLoading, isSigningOut } = useAuth();
  const location = useLocation();

  if (authLoading || isSigningOut) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#f8f9fc] px-4"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm text-slate-500">Checking your session…</p>
      </main>
    );
  }

  if (session) return <Outlet />;
  if (location.pathname === "/jobs/new") return <SignInRequired />;

  return <Navigate to="/login" replace state={{ from: location }} />;
}

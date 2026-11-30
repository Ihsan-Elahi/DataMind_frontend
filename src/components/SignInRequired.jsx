import { ArrowRight, LockKeyhole, UserPlus } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

export default function SignInRequired() {
  const location = useLocation();
  const returnState = { from: location };

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-800">
      <Navbar />
      <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12">
        <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <LockKeyhole size={26} aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
            Sign in to continue
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
            Create an account or sign in to upload datasets and run AI
            inference.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/login"
              state={returnState}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              Sign In
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              state={returnState}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 px-5 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              <UserPlus size={17} aria-hidden="true" />
              Create Account
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

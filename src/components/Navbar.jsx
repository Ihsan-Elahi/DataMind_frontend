import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/authContext";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/jobs/new": "New Job",
  "/jobs": "Jobs History",
  "/models": "AI Models",
};

function Navbar({ setMobileOpen }) {
  const { user, authLoading, requestSignOut } = useAuth();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const triggerRef = useRef(null);
  const title =
    location.pathname.startsWith("/jobs/") && location.pathname !== "/jobs/new"
      ? "Job Details"
      : pageTitles[location.pathname] || "AI Dataset Processing Platform";
  const displayName = user?.name || "User";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (!profileOpen) return undefined;

    function handlePointerDown(event) {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  function handleSignOutClick() {
    setProfileOpen(false);
    requestSignOut();
  }

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        {setMobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <p className="hidden text-xs text-slate-400 sm:block">
            AI Dataset Processing Platform
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {user ? (
          <>
            {/* <span className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500">
              <Bell size={19} aria-hidden="true" />
            </span> */}
            <div className="relative" ref={profileRef}>
              <button
                ref={triggerRef}
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-controls="navbar-profile-menu"
                aria-label={`Profile options for ${displayName}`}
                className="flex max-w-48 items-center gap-2 rounded-xl p-1.5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 sm:gap-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                  {initials || "U"}
                </span>
                <span className="max-w-32 truncate text-sm font-semibold text-slate-800">
                  {displayName}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`shrink-0 text-slate-400 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {profileOpen && (
                <div
                  id="navbar-profile-menu"
                  role="region"
                  aria-label="Profile options"
                  className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {displayName}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOutClick}
                    className="mt-1 flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-600"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : authLoading ? (
          <span
            className="text-sm text-slate-500"
            role="status"
            aria-live="polite"
          >
            Checking session…
          </span>
        ) : (
          <nav aria-label="Account" className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              state={{ from: location }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              state={{ from: location }}
              className="rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700 sm:px-4"
            >
              Sign Up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;

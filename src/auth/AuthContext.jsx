import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { USE_MOCK_AUTH } from "../config";
import {
  clearSession,
  getSession,
  invalidateSession,
  saveSession,
  subscribeToSessionInvalidation,
} from "../services/authService";
import { AuthContext } from "./authContext";

function sessionFromResponse(response, email) {
  const normalizedEmail = email.trim().toLowerCase();
  const nextSession = {
    token: response.access_token || response.token,
    user: response.user || {
      id: response.user_id || normalizedEmail,
      email: normalizedEmail,
      name: response.name || normalizedEmail.split("@")[0],
    },
  };

  if (!nextSession.token) {
    throw new Error("The service returned an invalid sign-in response.");
  }
  return nextSession;
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSignOutConfirmationOpen, setSignOutConfirmationOpen] =
    useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function initializeSession() {
      const storedSession = getSession();
      if (!storedSession?.token) {
        clearSession();
        if (active) {
          setSession(null);
          setAuthLoading(false);
        }
        return;
      }

      if (USE_MOCK_AUTH) {
        if (active) {
          setSession(storedSession);
          setAuthLoading(false);
        }
        return;
      }

      try {
        const user = await api.getCurrentUser();
        if (!user?.id || !user?.email || !user?.name) {
          throw new Error("The service returned invalid user data.");
        }
        const validatedSession = { ...storedSession, user };
        if (active) {
          saveSession(validatedSession);
          setSession(validatedSession);
        }
      } catch (error) {
        if (active && error?.status === 401) invalidateSession();
        if (active) setSession(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void initializeSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () => subscribeToSessionInvalidation(() => setSession(null)),
    [],
  );

  const requestRegistrationOtp = useCallback((details) => {
    return api.requestRegistrationOtp(details);
  }, []);

  const verifyRegistrationOtp = useCallback(async (credentials) => {
    const response = await api.verifyRegistrationOtp(credentials);
    const nextSession = sessionFromResponse(response, credentials.email);
    saveSession(nextSession);
    setSession(nextSession);
    return response;
  }, []);

  const resendRegistrationOtp = useCallback((credentials) => {
    return api.resendRegistrationOtp(credentials);
  }, []);

  const requestPasswordReset = useCallback((credentials) => {
    return api.requestPasswordReset(credentials);
  }, []);

  const resetPassword = useCallback((credentials) => {
    return api.resetPassword(credentials);
  }, []);

  const signIn = useCallback(async (credentials) => {
    const response = await api.login(credentials);
    const nextSession = sessionFromResponse(response, credentials.email);
    saveSession(nextSession);
    setSession(nextSession);
  }, []);

  const requestSignOut = useCallback(() => {
    setSignOutConfirmationOpen(true);
  }, []);

  const cancelSignOut = useCallback(() => {
    if (!isSigningOut) setSignOutConfirmationOpen(false);
  }, [isSigningOut]);

  const confirmSignOut = useCallback(async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      clearSession();
      setSession(null);
      setSignOutConfirmationOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  }, [isSigningOut, navigate]);

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      authLoading,
      isSignOutConfirmationOpen,
      isSigningOut,
      requestRegistrationOtp,
      verifyRegistrationOtp,
      resendRegistrationOtp,
      requestPasswordReset,
      resetPassword,
      signIn,
      requestSignOut,
      cancelSignOut,
      confirmSignOut,
    }),
    [
      authLoading,
      cancelSignOut,
      confirmSignOut,
      isSignOutConfirmationOpen,
      isSigningOut,
      requestRegistrationOtp,
      requestSignOut,
      resendRegistrationOtp,
      requestPasswordReset,
      resetPassword,
      session,
      signIn,
      verifyRegistrationOtp,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

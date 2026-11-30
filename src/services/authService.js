const SESSION_KEY = "ai-dataset-session";
const sessionInvalidationListeners = new Set();

export function getSession() {
  try {
    const storedSession = localStorage.getItem(SESSION_KEY);
    return storedSession ? JSON.parse(storedSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function subscribeToSessionInvalidation(listener) {
  sessionInvalidationListeners.add(listener);
  return () => sessionInvalidationListeners.delete(listener);
}

export function invalidateSession() {
  clearSession();
  sessionInvalidationListeners.forEach((listener) => listener());
}

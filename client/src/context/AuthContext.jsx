// src/context/AuthContext.jsx
import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

/** Reads the stored auth state from localStorage (safe – returns null if absent). */
function loadAuth() {
  try {
    const raw = localStorage.getItem('sweety_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth); // { token, user }

  const login = useCallback((data) => {
    localStorage.setItem('sweety_auth', JSON.stringify(data));
    setAuth(data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sweety_auth');
    setAuth(null);
  }, []);

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Convenience hook – use inside any component. */
export function useAuth() {
  return useContext(AuthContext);
}

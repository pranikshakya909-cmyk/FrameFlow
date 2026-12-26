import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { AuthContext } from "./auth-context";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ask the backend who we are when the app opens (the cookie decides).
  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    await api.login(credentials);
    const data = await api.me();
    setUser(data.user);
    return data.user;
  }, []);

  const adminLogin = useCallback(async (credentials) => {
    await api.adminLogin(credentials);
    const data = await api.me();
    setUser(data.user);
    return data.user;
  }, []);

  // Registering does not log the person in. They log in on the next page.
  const register = useCallback((formData) => api.register(formData), []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, adminLogin, register, logout, setUser }),
    [user, loading, login, adminLogin, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

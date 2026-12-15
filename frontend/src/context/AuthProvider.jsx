import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { AuthContext } from "./auth-context";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the app opens, ask the backend "who am I?" using the login cookie.
  useEffect(() => {
    let active = true;
    api
      .me()
      .then((data) => active && setUser(data.user))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    await api.login(credentials);
    // /login only returns a few fields, /me also has created_at for the dashboard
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

  const register = useCallback((details) => api.register(details), []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, adminLogin, register, logout }),
    [user, loading, login, adminLogin, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

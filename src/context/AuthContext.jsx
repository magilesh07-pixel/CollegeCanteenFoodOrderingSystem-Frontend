import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextValue";
import {
  apiRequest,
  clearAuthStorage,
  decodeJwt,
  getStoredTokens,
  saveAuthStorage,
} from "../utils/api";

export function AuthProvider({ children }) {
  const initial = getStoredTokens();
  const [user, setUser] = useState(initial.user);
  const [accessToken, setAccessToken] = useState(initial.accessToken);
  const [loading, setLoading] = useState(Boolean(initial.accessToken));

  const applySession = useCallback((authResponse) => {
    saveAuthStorage({
      accessToken: authResponse.accessToken,
      refreshToken: authResponse.refreshToken,
      user: authResponse.user,
    });
    setAccessToken(authResponse.accessToken);
    setUser(authResponse.user);
    return authResponse.user;
  }, []);

  const clearSession = useCallback(() => {
    clearAuthStorage();
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifyStoredSession() {
      const { accessToken: token } = getStoredTokens();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await apiRequest("/api/auth/me", { auth: true });
        if (!active) return;
        const latest = getStoredTokens();
        setAccessToken(latest.accessToken);
        setUser(res.user);
        saveAuthStorage({ user: res.user });
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    verifyStoredSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const loginUser = useCallback(
    async ({ email, password }) => {
      const res = await apiRequest("/api/auth/user/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      return applySession(res);
    },
    [applySession]
  );

  const signupUser = useCallback(
    async ({ name, email, rollNumber, phone, password }) => {
      const res = await apiRequest("/api/auth/user/signup", {
        method: "POST",
        body: { name, email, rollNumber, phone, password },
        auth: false,
      });
      return applySession(res);
    },
    [applySession]
  );

  const loginAdmin = useCallback(
    async ({ email, password }) => {
      const res = await apiRequest("/api/auth/admin/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      return applySession(res);
    },
    [applySession]
  );

  const signupAdmin = useCallback(
    async ({ name, email, department, adminCode, password }) => {
      const res = await apiRequest("/api/auth/admin/signup", {
        method: "POST",
        body: { name, email, department, adminCode, password },
        auth: false,
      });
      return applySession(res);
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST", auth: true });
    } catch {
      // Ignore network/expired errors during logout
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const tokenInfo = useMemo(() => decodeJwt(accessToken), [accessToken]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      tokenInfo,
      loading,
      isAuthenticated: Boolean(user && accessToken),
      isAdmin: user?.role === "admin",
      isUser: user?.role === "user",
      loginUser,
      signupUser,
      loginAdmin,
      signupAdmin,
      logout,
    }),
    [
      user,
      accessToken,
      tokenInfo,
      loading,
      loginUser,
      signupUser,
      loginAdmin,
      signupAdmin,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

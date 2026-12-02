import { createContext, useContext, useState } from "react";
import { loginUser, updateCurrentUser } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("promora_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("promora_user");
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("promora_token") || null,
  );

  // INICIAR SESIÓN
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    localStorage.setItem("promora_token", data.token);
    localStorage.setItem("promora_user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // ACTUALIZAR INFORMACIÓN DEL USUARIO
  const updateUser = async (userData) => {
    if (!token) {
      throw new Error("Debes iniciar sesión para actualizar tu perfil.");
    }

    const data = await updateCurrentUser(userData, token);

    const updatedUser = data.user || data;

    localStorage.setItem("promora_user", JSON.stringify(updatedUser));

    setUser(updatedUser);

    return updatedUser;
  };

  // CERRAR SESIÓN
  const logout = () => {
    localStorage.removeItem("promora_token");
    localStorage.removeItem("promora_user");

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

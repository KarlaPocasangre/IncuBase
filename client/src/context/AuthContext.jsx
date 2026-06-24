import { createContext, useContext, useEffect, useState } from "react";
import { perfilRequest, logoutRequest } from "../services/auth.service";

const AuthContext = createContext(null);

const PUBLIC_PATHS = [
  "/login",
  "/forgot-password",
  "/verify-code",
  "/reset-password",
];

function getUsuarioFromResponse(response) {
  return (
    response?.data?.usuario ||
    response?.data?.user ||
    response?.usuario ||
    response?.user ||
    null
  );
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const cargarPerfil = async () => {
    try {
      setLoadingAuth(true);

      const response = await perfilRequest();
      const usuarioPerfil = getUsuarioFromResponse(response);

      if (!usuarioPerfil) {
        setUsuario(null);
        return null;
      }

      setUsuario(usuarioPerfil);
      return usuarioPerfil;
    } catch (error) {
      setUsuario(null);
      return null;
    } finally {
      setLoadingAuth(false);
    }
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.error("Error cerrando sesión:", error);
    } finally {
      setUsuario(null);
      setLoadingAuth(false);

      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
    }
  };

  useEffect(() => {
    const currentPath = window.location.pathname;

    if (PUBLIC_PATHS.includes(currentPath)) {
      setUsuario(null);
      setLoadingAuth(false);
      return;
    }

    cargarPerfil();
  }, []);

  const value = {
    usuario,
    loadingAuth,
    autenticado: Boolean(usuario),
    cargarPerfil,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}

import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function ProtectedRoute({ children, merchantOnly = false, adminOnly = false }) {
  const { user, isAuthenticated } = useAuth();

  // Verificar autenticación
  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  // Acceso exclusivo para administradores
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // Acceso para comercios y administradores
  if (merchantOnly && user?.role !== "merchant" && user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;

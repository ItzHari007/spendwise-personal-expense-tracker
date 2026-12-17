import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingState from "./LoadingState";

function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingState message="Checking login..." />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
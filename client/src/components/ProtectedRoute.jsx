import { Navigate, Outlet } from "react-router-dom";
import LoadingState from "./LoadingState";
import { useAuth } from "../context/useAuth";

function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingState message="Checking login..." />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
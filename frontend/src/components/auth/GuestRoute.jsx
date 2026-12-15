import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Spinner from "../ui/Spinner";

// Wraps login and register. People who are already logged in are sent on:
// admins to the users page, everyone else to the dashboard.
export default function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Spinner />;
  if (user) return <Navigate to={user.role === "admin" ? "/admin/users" : "/dashboard"} replace />;
  return <Outlet />;
}

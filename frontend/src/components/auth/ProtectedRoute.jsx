import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Spinner from "../ui/Spinner";

// Wraps pages that need a logged-in user. Everyone else is sent to /login.
// Members and mentors must have a profile picture. If an older account has none,
// they are sent to the profile page to add one. Admins can skip it.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== "admin" && !user.avatar_url && location.pathname !== "/profile") {
    return <Navigate to="/profile" replace state={{ needAvatar: true }} />;
  }
  return <Outlet />;
}

import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";
import Shell from "../layout/Shell";

// Use inside <ProtectedRoute>. Only the listed roles can see the nested pages.
export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth();

  if (!allowedRoles.includes(user.role)) {
    return (
      <Shell className="py-24">
        <p className="label text-bad!">Error 403 · Forbidden</p>
        <h1 className="mt-3 text-[clamp(3rem,9vw,8rem)]">Access denied</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-2">
          Your role ({user.role}) is not allowed to open this page.
        </p>
        <div className="mt-8">
          <Button to="/dashboard">Back to your studio</Button>
        </div>
      </Shell>
    );
  }
  return <Outlet />;
}

import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Container from "../layout/Container";
import Button from "../ui/Button";

// Use inside <ProtectedRoute>. Only the listed roles can see the nested pages.
export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth();

  if (!allowedRoles.includes(user.role)) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sm font-medium tracking-wide text-danger uppercase">403 Forbidden</p>
        <h1 className="mt-3 text-4xl font-semibold text-paper-100">Access denied</h1>
        <p className="mt-3 text-paper-300">
          Your role ({user.role}) is not allowed to open this page.
        </p>
        <div className="mt-8 flex justify-center">
          <Button to="/dashboard">Back to dashboard</Button>
        </div>
      </Container>
    );
  }
  return <Outlet />;
}

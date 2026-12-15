import { useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });
}

function Detail({ label, children }) {
  return (
    <Card>
      <p className="text-xs font-medium tracking-wide text-ink-400 uppercase">{label}</p>
      <div className="mt-2 text-lg font-semibold text-paper-100">{children}</div>
    </Card>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  const firstName = user.name.split(" ")[0];

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-gold-400 uppercase">Dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold text-paper-100">Welcome back, {firstName}</h1>
          <p className="mt-2 text-paper-300">Here are the details of your Frameflow account.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/posts">Browse frames</Button>
          {user.role === "admin" && (
            <Button to="/admin/users" variant="outline">
              Manage users
            </Button>
          )}
          <Button variant="outline" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Name">{user.name}</Detail>
        <Detail label="Role">
          <span className="inline-block rounded-full bg-gold-400/15 px-3 py-1 text-sm font-semibold text-gold-400 capitalize">
            {user.role}
          </span>
        </Detail>
        <Detail label="Member since">
          <span className="text-base">{formatDateTime(user.created_at)}</span>
        </Detail>
        <Detail label="Email">
          <span className="text-base break-all">{user.email}</span>
        </Detail>
        <Detail label="User ID">#{user.id}</Detail>
      </div>
    </Container>
  );
}

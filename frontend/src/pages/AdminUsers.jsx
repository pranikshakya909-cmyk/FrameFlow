import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { ROLES } from "../utils/roles";

function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

// Admin only: list users and change their roles.
export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api
      .listUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleRoleChange(target, role) {
    setError("");
    setNotice("");
    try {
      const data = await api.changeUserRole(target.id, role);
      setUsers((list) => list.map((u) => (u.id === target.id ? data.user : u)));
      setNotice(`${data.user.name} is now ${data.user.role}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE a user (their frames are removed too)
  async function handleRemove(target) {
    const ok = window.confirm(
      `Remove ${target.name}? Their account and all their frames will be deleted. This cannot be undone.`,
    );
    if (!ok) return;
    setError("");
    setNotice("");
    try {
      await api.removeUser(target.id);
      setUsers((list) => list.filter((u) => u.id !== target.id));
      setNotice(`${target.name} was removed.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Container className="py-12 sm:py-16">
      <p className="text-sm font-medium tracking-wide text-gold-400 uppercase">Admin</p>
      <h1 className="mt-2 text-4xl font-semibold text-paper-100">Users</h1>
      <p className="mt-2 text-paper-300">Change what each person is allowed to do.</p>

      <div className="mt-6 flex flex-col gap-3">
        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-ink-700">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ink-800 text-xs tracking-wide text-ink-400 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-ink-700 text-paper-100">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-paper-300">{u.email}</td>
                  <td className="px-4 py-3 text-paper-300">{formatDateTime(u.created_at)}</td>
                  <td className="px-4 py-3">
                    {u.id === currentUser.id ? (
                      <span className="rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold text-gold-400 capitalize">
                        {u.role} (you)
                      </span>
                    ) : (
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="rounded-lg border border-ink-600 bg-ink-950 px-2.5 py-1.5 text-sm capitalize focus:border-gold-400 focus:outline-none"
                      >
                        {Object.values(ROLES).map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() => handleRemove(u)}
                        className="rounded-lg border border-ink-600 px-3 py-1.5 text-xs font-semibold text-paper-100 transition-colors hover:border-danger hover:text-danger"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}

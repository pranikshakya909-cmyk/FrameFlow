import { useState } from "react";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import PageHeader from "../../components/ui/PageHeader";
import Spinner from "../../components/ui/Spinner";
import Shell from "../../components/layout/Shell";
import { api } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import { useFetch } from "../../lib/useFetch";
import { formatDateTime } from "../../lib/format";
import { ROLE_LABELS, ROLES } from "../../utils/roles";

// Admin only: list users, change roles, remove accounts.
export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { data, error, loading, setData } = useFetch(() => api.listUsers(), "users");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleRoleChange(target, role) {
    setActionError("");
    setNotice("");
    try {
      const res = await api.changeUserRole(target.id, role);
      setData((current) => ({
        users: current.users.map((u) => (u.id === target.id ? { ...u, role: res.user.role } : u)),
      }));
      setNotice(`${target.name} is now ${ROLE_LABELS[res.user.role]}.`);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleRemove(target) {
    const ok = window.confirm(
      `Remove ${target.name}? Their account, frames, comments and pictures will be deleted. This cannot be undone.`,
    );
    if (!ok) return;
    setActionError("");
    setNotice("");
    try {
      await api.removeUser(target.id);
      setData((current) => ({ users: current.users.filter((u) => u.id !== target.id) }));
      setNotice(`${target.name} was removed.`);
    } catch (err) {
      setActionError(err.message);
    }
  }

  const users = data?.users ?? [];
  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="Admin" title="Users">
        Change what each person is allowed to do, or remove an account.
      </PageHeader>

      <div className="mt-6 flex flex-col gap-3">
        {error && <Alert type="error">{error}</Alert>}
        {actionError && <Alert type="error">{actionError}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="mt-8 overflow-x-auto border-2 border-ink">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-ink text-paper">
              <tr className="label text-paper!">
                {["Member", "Email", "Joined", "Frames", "Role", ""].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium text-paper!">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t-2 border-ink odd:bg-paper-2/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.avatar_url} name={u.name} size="md" />
                      <span className="font-semibold">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-2">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-ink-2">{formatDateTime(u.created_at)}</td>
                  <td className="px-4 py-3 font-mono">{u.frame_count}</td>
                  <td className="px-4 py-3">
                    {u.id === currentUser.id ? (
                      <span className="label bg-tape px-2 py-1 text-ink!">{ROLE_LABELS[u.role]} (you)</span>
                    ) : (
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="cursor-pointer border-2 border-ink bg-paper px-2.5 py-1.5 text-sm focus:border-safe focus:outline-none"
                      >
                        {Object.values(ROLES).map((r) => (
                          <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() => handleRemove(u)}
                        className="label cursor-pointer border-2 border-bad px-3 py-1.5 text-bad! transition-colors hover:bg-bad hover:text-paper!"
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
    </Shell>
  );
}

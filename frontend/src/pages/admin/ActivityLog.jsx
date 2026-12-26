import Alert from "../../components/ui/Alert";
import PageHeader from "../../components/ui/PageHeader";
import Spinner from "../../components/ui/Spinner";
import Shell from "../../components/layout/Shell";
import { api } from "../../api/client";
import { useFetch } from "../../lib/useFetch";
import { formatDateTime } from "../../lib/format";

// Admin only: everything that happened on the platform, newest first.
export default function ActivityLog() {
  const { data, error, loading } = useFetch(() => api.listActivity(), "activity");
  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="Admin" title="Activity log">What users did on the platform, newest first.</PageHeader>
      {loading && <Spinner />}
      {error && <div className="mt-8"><Alert type="error">{error}</Alert></div>}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-2 border-ink text-left">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="label p-3 text-paper!">When</th>
              <th className="label p-3 text-paper!">Who</th>
              <th className="label p-3 text-paper!">What</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/30">
            {(data?.activity ?? []).map((a) => (
              <tr key={a.id}>
                <td className="label p-3 whitespace-nowrap">{formatDateTime(a.created_at)}</td>
                <td className="p-3 font-semibold">{a.user_name ?? "Removed user"}</td>
                <td className="p-3">{a.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

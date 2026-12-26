import { useEffect } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useFetch } from "../lib/useFetch";
import { formatDateTime } from "../lib/format";

// Alerts for new feedback, approvals and reviews. Opening the page marks them as read.
export default function Notifications() {
  const { data, error, loading } = useFetch(() => api.listNotifications(), "notifications");

  useEffect(() => {
    if (data?.unread) api.readNotifications().then(() => window.dispatchEvent(new Event("notifications:read"))).catch(() => {});
  }, [data]);

  const list = data?.notifications ?? [];
  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="Inbox" title="Alerts">Feedback, reviews and approvals on your work.</PageHeader>
      {loading && <Spinner />}
      {error && <div className="mt-8"><Alert type="error">{error}</Alert></div>}
      {!loading && list.length === 0 && <p className="mt-10 text-lg text-ink-2">Nothing yet. Alerts show up when someone comments or reviews your work.</p>}
      <ul className="mt-8 max-w-4xl divide-y-2 divide-ink border-y-2 border-ink">
        {list.map((n) => {
          const body = (
            <>
              <p className="text-lg">
                {!n.is_read && <span className="mr-2 inline-block size-2.5 rounded-full bg-safe align-middle" aria-label="unread" />}
                {n.message}
              </p>
              <p className="label mt-1">{formatDateTime(n.created_at)}</p>
            </>
          );
          return (
            <li key={n.id} className="py-4">
              {n.link ? <Link to={n.link} className="block hover:text-safe">{body}</Link> : body}
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

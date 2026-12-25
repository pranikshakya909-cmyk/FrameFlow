import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { StatusBadge } from "../components/ui/Badge";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { daysLeft } from "../lib/format";

function Progress({ done, total }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="h-2.5 flex-1 border-2 border-ink bg-paper" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-safe" style={{ width: `${pct}%` }} />
      </div>
      <span className="label w-10 text-right">{pct}%</span>
    </div>
  );
}

// The project list plus a list of everything that is due, sorted by urgency.
export default function Projects() {
  const { user } = useAuth();
  const { data, error, loading } = useFetch(() => api.listProjects(), "projects");
  const { data: due } = useFetch(() => api.listDeadlines(), "deadlines");
  const projects = data?.projects ?? [];
  const isClient = user.role === "teacher";

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader
        kicker={isClient ? "Projects shared with you" : "Create · organise"}
        title="Projects"
        actions={!isClient && <Button to="/projects/new" variant="accent">+ New project</Button>}
      >
        {isClient
          ? "Watch the work, leave feedback at exact moments, then approve it or ask for changes."
          : "One project per job. Break it into tasks, attach your videos, then send it to the client for review."}
      </PageHeader>

      {loading && <Spinner />}
      {error && <div className="mt-8"><Alert type="error">{error}</Alert></div>}

      <div className="mt-10 grid gap-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {!loading && projects.length === 0 && (
            <p className="border-2 border-dashed border-ink p-10 text-lg text-ink-2">
              {isClient ? "Nothing has been sent to you for review yet." : "No projects yet. Start with the job you are working on now."}
            </p>
          )}
          <ul className="divide-y-2 divide-ink border-y-2 border-ink">
            {projects.map((p) => {
              const left = daysLeft(p.deadline);
              return (
                <li key={p.id}>
                  <Link to={`/projects/${p.id}`} className="group grid gap-x-8 gap-y-3 py-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_9rem] md:items-center">
                    <div>
                      <h2 className="text-3xl group-hover:text-safe sm:text-4xl">{p.title}</h2>
                      <p className="label mt-2">
                        {p.client_name ? `Client · ${p.client_name}` : "No client named"} · by {p.owner_name}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Progress done={p.done_count} total={p.task_count} />
                      <p className="label">{p.done_count}/{p.task_count} tasks · {p.frame_count} {p.frame_count === 1 ? "video" : "videos"}</p>
                    </div>
                    <div className="flex flex-col gap-2 md:items-end">
                      <StatusBadge status={p.status} />
                      {p.deadline && (
                        <span className={`label ${p.status !== "approved" && left < 0 ? "text-bad!" : ""}`}>
                          {p.status === "approved" ? `Approved` : left < 0 ? `Overdue · ${p.deadline}` : `Due ${p.deadline}`}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <aside aria-labelledby="due-title" className="self-start border-2 border-ink bg-paper-2 p-5">
          <h2 id="due-title" className="text-2xl">Due soon</h2>
          <ul className="mt-4 divide-y divide-ink/30">
            {(due?.deadlines ?? []).slice(0, 10).map((d) => {
              const left = daysLeft(d.due);
              return (
                <li key={`${d.kind}-${d.id}`} className="py-2.5">
                  <Link to={`/projects/${d.project_id}`} className="font-semibold hover:text-safe">{d.title}</Link>
                  <p className={`label ${left < 0 ? "text-bad!" : ""}`}>
                    {d.kind} · {left < 0 ? `overdue ${-left}d` : left === 0 ? "today" : `in ${left}d`} · {d.due}
                  </p>
                </li>
              );
            })}
          </ul>
          {due && due.deadlines.length === 0 && <p className="mt-3 text-ink-2">No deadlines coming up.</p>}
        </aside>
      </div>
    </Shell>
  );
}

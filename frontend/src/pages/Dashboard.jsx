import { Link, useNavigate } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { daysLeft, formatDateTime } from "../lib/format";
import { ROLE_LABELS } from "../utils/roles";

// The studio: who you are, and quick numbers about your work.
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data: mine } = useFetch(() => api.listPosts({ userId: user.id }), `mine-${user.id}`);
  const { data: projectData } = useFetch(() => api.listProjects(), "projects");
  const { data: dueData } = useFetch(() => api.listDeadlines(), "deadlines");
  const { data: challenges } = useFetch(() => api.listChallenges(), "challenges");

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const rows = [
    ["Name", user.name],
    ["Role", ROLE_LABELS[user.role] ?? user.role],
    ["Member since", formatDateTime(user.created_at)],
    ["Email", user.email],
    ["Member number", `#${user.id}`],
  ];
  const projects = projectData?.projects;
  const myPosts = mine?.posts;
  const stats = [
    ["Active projects", projects ? projects.filter((p) => p.status !== "approved").length : "…"],
    ["Awaiting review", projects ? projects.filter((p) => p.status === "in_review").length : "…"],
    ["Portfolio views", myPosts ? myPosts.reduce((sum, p) => sum + p.views, 0) : "…"],
    ["Uploads", myPosts ? myPosts.length : "…"],
    ["Open challenges", challenges ? challenges.challenges.filter((c) => !c.deadline || new Date(`${c.deadline}T23:59:59`) >= new Date()).length : "…"],
  ];
  const due = (dueData?.deadlines ?? []).slice(0, 5);

  return (
    <Shell className="py-12 sm:py-16">
      <div className="grid gap-10 border-b-2 border-ink pb-10 md:grid-cols-[auto_1fr] md:items-end">
        <Avatar src={user.avatar_url} name={user.name} size="xl" />
        <div>
          <p className="label mb-3 text-safe-deep!">Your studio</p>
          <h1 className="text-[clamp(2.6rem,7vw,6rem)]">Hello, {user.name.split(" ")[0]}.</h1>
          {user.bio && <p className="mt-4 max-w-2xl text-lg text-ink-2">{user.bio}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/posts/new" variant="accent">Upload work</Button>
            {user.role !== "teacher" && <Button to="/projects/new" variant="outline">New project</Button>}
            <Button to="/profile" variant="outline">Edit profile</Button>
            {user.role === "admin" && <Button to="/admin/users" variant="outline">Manage users</Button>}
            <Button variant="outline" onClick={handleLogout}>Log out</Button>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <dl className="divide-y-2 divide-ink border-y-2 border-ink">
          {rows.map(([term, value]) => (
            <div key={term} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:items-baseline">
              <dt className="label">{term}</dt>
              <dd className="font-display text-2xl font-bold break-all">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-2 gap-4 self-start sm:grid-cols-3">
          {stats.map(([term, value]) => (
            <div key={term} className="border-2 border-ink bg-paper-2 p-5">
              <p className="font-display text-6xl leading-none font-extrabold text-safe">{value}</p>
              <p className="label mt-3">{term}</p>
            </div>
          ))}
          <div className="col-span-full border-2 border-ink p-5">
            <p className="label mb-3">Due soon</p>
            <ul className="divide-y divide-ink/30">
              {due.map((d) => (
                <li key={`${d.kind}-${d.id}`} className="flex items-baseline justify-between gap-4 py-2">
                  <Link to={`/projects/${d.project_id}`} className="font-semibold hover:text-safe">{d.title}</Link>
                  <span className={`label shrink-0 ${daysLeft(d.due) < 0 ? "text-bad!" : ""}`}>{d.due}</span>
                </li>
              ))}
            </ul>
            {dueData && due.length === 0 && <p className="text-ink-2">Nothing due. Add deadlines to your projects and tasks.</p>}
          </div>
        </div>
      </div>
    </Shell>
  );
}

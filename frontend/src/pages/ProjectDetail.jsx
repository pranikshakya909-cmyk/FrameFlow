import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { StatusBadge } from "../components/ui/Badge";
import FrameGrid from "../components/posts/FrameGrid";
import TaskBoard from "../components/projects/TaskBoard";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { formatDateTime } from "../lib/format";

// One project: board, videos, approval buttons and the timeline.
export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading, setData, reload } = useFetch(() => api.getProject(id), `project-${id}`);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  if (loading && !data) return <Spinner />;
  if (error) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6"><Button to="/projects" variant="outline">Back to projects</Button></div>
      </Shell>
    );
  }

  const { project, tasks, posts, activity } = data;
  const isOwner = project.owner_id === user.id || user.role === "admin";
  const locked = project.status === "approved";
  const canReview = (user.role === "teacher" || user.role === "admin") && project.status === "in_review";
  const done = tasks.filter((t) => t.stage === "done").length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  async function changeStatus(status, text) {
    setActionError("");
    setMessage("");
    try {
      await api.setProjectStatus(project.id, status);
      setMessage(text);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDeleteFrame(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api.deletePost(post.id);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete project "${project.title}"? Your videos stay in your portfolio.`)) return;
    try {
      await api.deleteProject(project.id);
      navigate("/projects");
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <Shell className="py-10 sm:py-14">
      <Link to="/projects" className="label text-ink! hover:text-safe!">← All projects</Link>

      <header className="mt-6 grid gap-8 border-b-2 border-ink pb-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={project.status} />
            {project.deadline && <span className="label">Due {project.deadline}</span>}
            {project.client_name && <span className="label">Client · {project.client_name}</span>}
          </div>
          <h1 className="mt-3 text-[clamp(2.4rem,6vw,5.5rem)]">{project.title}</h1>
          {project.description && <p className="mt-4 max-w-3xl text-lg whitespace-pre-wrap text-ink-2">{project.description}</p>}
          <p className="label mt-4">By {project.owner_name} · progress {pct}%</p>
          {locked && (
            <p className="mt-3 inline-block bg-ok px-3 py-1.5 text-paper">
              Approved{project.approved_by_name ? ` by ${project.approved_by_name}` : ""} on {formatDateTime(project.approved_at)}. The project is locked.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {isOwner && !locked && ["draft", "changes_requested"].includes(project.status) && (
            <Button variant="accent" onClick={() => changeStatus("in_review", "Sent to your clients for review.")}>Send for review</Button>
          )}
          {isOwner && project.status === "changes_requested" && (
            <Button variant="outline" onClick={() => changeStatus("draft", "Moved back to draft.")}>Back to draft</Button>
          )}
          {canReview && (
            <>
              <Button variant="accent" onClick={() => changeStatus("approved", "Project approved.")}>Approve</Button>
              <Button variant="outline" onClick={() => changeStatus("changes_requested", "Changes requested.")}>Request changes</Button>
            </>
          )}
          {isOwner && !locked && <Button to={`/projects/${project.id}/edit`} variant="outline">Edit</Button>}
          {isOwner && <Button variant="danger" onClick={handleDelete}>Delete</Button>}
        </div>
      </header>

      {message && <div className="mt-6"><Alert type="success">{message}</Alert></div>}
      {actionError && <div className="mt-6"><Alert type="error">{actionError}</Alert></div>}

      <section aria-labelledby="board-title" className="mt-10">
        <h2 id="board-title" className="mb-5 text-4xl">Task board</h2>
        <TaskBoard
          projectId={project.id}
          tasks={tasks}
          setTasks={(next) => setData({ ...data, tasks: next })}
          editable={isOwner && !locked}
          onChange={reload}
        />
      </section>

      <div className="mt-14 grid gap-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-labelledby="videos-title">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="videos-title" className="text-4xl">Videos and pictures</h2>
            {isOwner && !locked && <Button to={`/posts/new?project=${project.id}`} variant="outline">+ Upload to this project</Button>}
          </div>
          {posts.length === 0 ? (
            <p className="border-2 border-dashed border-ink p-8 text-ink-2">Nothing uploaded to this project yet.</p>
          ) : (
            <FrameGrid posts={posts} user={user} onDelete={handleDeleteFrame} />
          )}
        </section>

        <aside aria-labelledby="timeline-title" className="self-start border-2 border-ink bg-paper-2 p-5">
          <h2 id="timeline-title" className="text-2xl">Timeline</h2>
          <ol className="mt-4 divide-y divide-ink/30">
            {activity.map((a) => (
              <li key={a.id} className="py-2.5">
                <p><strong>{a.user_name ?? "Someone"}</strong> {a.action}</p>
                <p className="label">{formatDateTime(a.created_at)}</p>
              </li>
            ))}
          </ol>
          {activity.length === 0 && <p className="mt-3 text-ink-2">Nothing has happened yet.</p>}
        </aside>
      </div>
    </Shell>
  );
}

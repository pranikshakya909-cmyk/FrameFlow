import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import Textarea from "../components/ui/Textarea";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useFetch } from "../lib/useFetch";
import { validateProject } from "../utils/validators";

function ProjectForm({ project }) {
  const navigate = useNavigate();
  const editing = Boolean(project);
  const [form, setForm] = useState({
    title: project?.title ?? "",
    description: project?.description ?? "",
    clientName: project?.client_name ?? "",
    deadline: project?.deadline ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const next = validateProject(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const res = editing ? await api.updateProject(project.id, form) : await api.createProject(form);
      navigate(`/projects/${res.project.id}`);
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  }

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker={editing ? "Edit project" : "New project"} title={editing ? project.title : "Start a project"}>
        A project holds the brief, the tasks on the board, the videos and the client's feedback.
      </PageHeader>
      <form onSubmit={handleSubmit} noValidate className="mt-10 grid max-w-3xl gap-6">
        {serverError && <Alert type="error">{serverError}</Alert>}
        <Input id="title" name="title" label="Project title" required placeholder="Kathmandu Cafe Promo" value={form.title} onChange={handleChange} error={errors.title} />
        <Input id="clientName" name="clientName" label="Client" hint="optional" placeholder="Himalaya Brew Cafe" value={form.clientName} onChange={handleChange} error={errors.clientName} />
        <Input id="deadline" name="deadline" type="date" label="Deadline" hint="optional" value={form.deadline} onChange={handleChange} error={errors.deadline} />
        <Textarea id="description" name="description" label="Brief" hint={`${form.description.length}/2000`} placeholder="What is being made, for whom, in what style" value={form.description} onChange={handleChange} error={errors.description} />
        <div className="flex gap-3">
          <Button type="submit" variant="accent" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Create project"}</Button>
          <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </Shell>
  );
}

// CREATE at /projects/new, UPDATE at /projects/:id/edit
export default function ProjectEditor() {
  const { id } = useParams();
  const { data, error, loading } = useFetch(() => (id ? api.getProject(id) : Promise.resolve(null)), `project-edit-${id ?? "new"}`);
  if (id && loading) return <Spinner />;
  if (id && error) return <Shell className="py-16"><Alert type="error">{error}</Alert></Shell>;
  return <ProjectForm project={data?.project} />;
}

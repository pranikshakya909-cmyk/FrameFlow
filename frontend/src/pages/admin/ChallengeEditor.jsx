import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import FileDrop from "../../components/ui/FileDrop";
import Input from "../../components/ui/Input";
import PageHeader from "../../components/ui/PageHeader";
import Spinner from "../../components/ui/Spinner";
import Textarea from "../../components/ui/Textarea";
import Shell from "../../components/layout/Shell";
import { api } from "../../api/client";
import { useFetch } from "../../lib/useFetch";
import { validateChallenge } from "../../utils/validators";

// Admin only: create or edit a challenge (cover picture is uploaded from the computer).
export default function ChallengeEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { data, error, loading } = useFetch(
    () => (editing ? api.getChallenge(id) : Promise.resolve(null)),
    `challenge-edit-${id ?? "new"}`,
  );

  if (loading) return <Spinner />;
  if (error) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6"><Button to="/challenges" variant="outline">Back to challenges</Button></div>
      </Shell>
    );
  }
  // The form starts after the data has loaded, so it can use it as its first values.
  return <EditorForm key={id ?? "new"} challenge={data?.challenge} />;
}

function EditorForm({ challenge }) {
  const navigate = useNavigate();
  const editing = Boolean(challenge);
  const [form, setForm] = useState({
    title: challenge?.title ?? "",
    description: challenge?.description ?? "",
    deadline: challenge?.deadline ?? "",
  });
  const [cover, setCover] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateChallenge({ ...form, cover });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = new FormData();
    body.append("title", form.title.trim());
    body.append("description", form.description.trim());
    body.append("deadline", form.deadline);
    if (cover) body.append("cover", cover);
    else if (removeCover) body.append("removeCover", "true");

    setSaving(true);
    try {
      if (editing) await api.updateChallenge(challenge.id, body);
      else await api.createChallenge(body);
      navigate("/challenges");
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="Admin" title={editing ? "Edit challenge" : "New challenge"} />
      <form onSubmit={handleSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:gap-16">
        <FileDrop
          id="cover"
          label="Cover picture"
          hint="optional"
          file={cover}
          currentUrl={removeCover ? "" : challenge?.cover_url}
          onChange={(f) => {
            setCover(f);
            setRemoveCover(false);
          }}
          error={errors.cover}
        >
          {editing && challenge.cover_url && !cover && !removeCover && (
            <Button variant="danger" className="px-3! py-1.5! text-[0.7rem]!" onClick={() => setRemoveCover(true)}>
              Remove cover
            </Button>
          )}
        </FileDrop>
        <div className="flex flex-col gap-6">
          {serverError && <Alert type="error">{serverError}</Alert>}
          <Input id="title" name="title" label="Title" required placeholder="Golden hour" value={form.title} onChange={handleChange} error={errors.title} />
          <Textarea id="description" name="description" label="Description" hint={`${form.description.length}/2000`} placeholder="What should people shoot? Any rules?" rows={6} value={form.description} onChange={handleChange} error={errors.description} />
          <Input id="deadline" name="deadline" type="date" label="Deadline" hint="optional" value={form.deadline} onChange={handleChange} error={errors.deadline} />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="accent" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create challenge"}</Button>
            <Button variant="outline" onClick={() => navigate("/challenges")}>Cancel</Button>
          </div>
        </div>
      </form>
    </Shell>
  );
}

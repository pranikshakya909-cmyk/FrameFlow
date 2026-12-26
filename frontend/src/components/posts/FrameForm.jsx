import { useState } from "react";
import { api } from "../../api/client";
import { useFetch } from "../../lib/useFetch";
import { useAuth } from "../../hooks/useAuth";
import { CATEGORIES, VISIBILITIES, validateFrame } from "../../utils/validators";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import FileDrop from "../ui/FileDrop";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";

// One form for both "share a frame" and "edit a frame".
// On create a picture is required. On edit the old picture stays unless a new one is chosen.
export default function FrameForm({ initial, defaultChallenge = "", defaultProject = "", submitLabel, onSubmit, onCancel }) {
  const editing = Boolean(initial);
  const { user } = useAuth();
  const { data: challengeData } = useFetch(() => api.listChallenges(), "challenges");
  const { data: projectData } = useFetch(() => api.listProjects(), "projects");
  // Clients cannot own projects, and a frame can only join your own project.
  const myProjects = (projectData?.projects ?? []).filter((p) => p.owner_id === user.id || user.role === "admin");
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    caption: initial?.caption ?? "",
    category: initial?.category ?? "photography",
    challengeId: initial?.challenge_id ? String(initial.challenge_id) : String(defaultChallenge || ""),
    visibility: initial?.visibility ?? "public",
    tags: initial?.tags ?? "",
    projectId: initial?.project_id ? String(initial.project_id) : String(defaultProject || ""),
  });
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateFrame({ ...form, image, imageRequired: !editing });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = new FormData();
    body.append("title", form.title.trim());
    body.append("caption", form.caption.trim());
    body.append("category", form.category);
    body.append("challengeId", form.challengeId);
    body.append("visibility", form.visibility);
    body.append("tags", form.tags);
    body.append("projectId", form.projectId);
    if (image) body.append("image", image);

    setSubmitting(true);
    try {
      await onSubmit(body);
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-16">
      <FileDrop
        id="image"
        label="Your picture or video"
        media
        required={!editing}
        hint={editing ? "optional, keeps the current one" : "from your computer"}
        file={image}
        currentUrl={initial?.image_url}
        currentIsVideo={initial?.media_type === "video"}
        onChange={setImage}
        error={errors.image}
      />

      <div className="flex flex-col gap-6">
        {serverError && <Alert type="error">{serverError}</Alert>}
        <Input
          id="title"
          name="title"
          label="Title"
          required
          placeholder="Blue hour on the ridge"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        <Textarea
          id="caption"
          name="caption"
          label="Caption"
          hint={`${form.caption.length}/1000`}
          placeholder="Camera, lens, time of day, what you were thinking"
          value={form.caption}
          onChange={handleChange}
          error={errors.caption}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <Select id="category" name="category" label="Category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </Select>
          <Select id="challengeId" name="challengeId" label="Challenge" hint="optional" value={form.challengeId} onChange={handleChange}>
            <option value="">None</option>
            {challengeData?.challenges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <Select id="visibility" name="visibility" label="Who can see it" value={form.visibility} onChange={handleChange}>
            {VISIBILITIES.map((v) => (
              <option key={v} value={v}>
                {{ private: "Private (only me)", shared: "Shared (with clients)", public: "Public (portfolio)" }[v]}
              </option>
            ))}
          </Select>
          <Select id="projectId" name="projectId" label="Project" hint="optional" value={form.projectId} onChange={handleChange}>
            <option value="">None</option>
            {myProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </div>
        <Input
          id="tags"
          name="tags"
          label="Tags"
          hint="comma separated"
          placeholder="travel, nepal, promo"
          value={form.tags}
          onChange={handleChange}
        />
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" variant="accent" disabled={submitting}>
            {submitting ? "Saving..." : submitLabel}
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}

import { useState } from "react";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { CATEGORIES, validatePost } from "../../utils/validators";

// One form used by both "create" and "edit".
export default function PostForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    caption: initial?.caption ?? "",
    imageUrl: initial?.image_url ?? "",
    category: initial?.category ?? "photography",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validatePost(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        caption: form.caption.trim(),
        imageUrl: form.imageUrl.trim(),
        category: form.category,
      });
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {serverError && <Alert type="error">{serverError}</Alert>}
      <Input
        id="title"
        name="title"
        label="Title"
        placeholder="Golden hour at the lake"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
      />
      <Textarea
        id="caption"
        name="caption"
        label="Caption (optional)"
        placeholder="Tell us how you shot it"
        value={form.caption}
        onChange={handleChange}
        error={errors.caption}
      />
      <Input
        id="imageUrl"
        name="imageUrl"
        label="Image link (optional)"
        placeholder="https://example.com/photo.jpg"
        value={form.imageUrl}
        onChange={handleChange}
        error={errors.imageUrl}
      />
      <Select id="category" name="category" label="Category" value={form.category} onChange={handleChange}>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </option>
        ))}
      </Select>
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

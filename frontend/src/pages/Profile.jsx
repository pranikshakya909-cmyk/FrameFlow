import { useState } from "react";
import { useLocation } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FileDrop from "../components/ui/FileDrop";
import Input from "../components/ui/Input";
import PageHeader from "../components/ui/PageHeader";
import PasswordInput from "../components/ui/PasswordInput";
import Textarea from "../components/ui/Textarea";
import FrameGrid from "../components/posts/FrameGrid";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { ROLE_LABELS } from "../utils/roles";
import { validatePasswordChange, validateProfile } from "../utils/validators";

export default function Profile() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const isAdmin = user.role === "admin";
  const needAvatar = !isAdmin && !user.avatar_url;

  const [form, setForm] = useState({ name: user.name, bio: user.bio ?? "" });
  const [avatar, setAvatar] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwMessage, setPwMessage] = useState({ type: "", text: "" });
  const [pwSaving, setPwSaving] = useState(false);

  const { data: mine, setData } = useFetch(() => api.listPosts({ userId: user.id }), `mine-${user.id}`);

  // UPDATE profile (name, bio, picture)
  async function handleProfile(e) {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    const nextErrors = validateProfile({ ...form, avatar });
    if (needAvatar && !avatar) nextErrors.avatar = "A profile picture is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = new FormData();
    body.append("name", form.name.trim());
    body.append("bio", form.bio.trim());
    if (avatar) body.append("avatar", avatar);
    else if (removeAvatar) body.append("removeAvatar", "true");

    setSaving(true);
    try {
      const res = await api.updateProfile(body);
      setUser(res.user);
      setAvatar(null);
      setRemoveAvatar(false);
      setMessage({ type: "success", text: "Profile saved." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handlePassword(e) {
    e.preventDefault();
    setPwMessage({ type: "", text: "" });
    const nextErrors = validatePasswordChange(pw);
    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setPwSaving(true);
    try {
      await api.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMessage({ type: "success", text: "Password changed." });
    } catch (err) {
      setPwMessage({ type: "error", text: err.message });
    } finally {
      setPwSaving(false);
    }
  }

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api.deletePost(post.id);
      setData((current) => ({ posts: current.posts.filter((p) => p.id !== post.id) }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  const shownAvatar = removeAvatar ? "" : user.avatar_url;

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker={`${ROLE_LABELS[user.role] ?? user.role} · #${user.id}`} title="Your profile">
        How you appear next to your frames and comments.
      </PageHeader>

      {(needAvatar || location.state?.needAvatar) && needAvatar && (
        <div className="mt-6">
          <Alert type="info">Add a profile picture to continue. Every member needs one.</Alert>
        </div>
      )}

      <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:gap-20">
        <form onSubmit={handleProfile} noValidate className="grid gap-8 sm:grid-cols-[minmax(0,15rem)_1fr]">
          <FileDrop
            id="avatar"
            label="Profile picture"
            required={!isAdmin}
            hint={isAdmin ? "optional for admins" : "required"}
            shape="square"
            file={avatar}
            currentUrl={shownAvatar}
            onChange={(f) => {
              setAvatar(f);
              setRemoveAvatar(false);
            }}
            error={errors.avatar}
          >
            {isAdmin && user.avatar_url && !avatar && !removeAvatar && (
              <Button variant="danger" className="px-3! py-1.5! text-[0.7rem]!" onClick={() => setRemoveAvatar(true)}>
                Remove
              </Button>
            )}
          </FileDrop>

          <div className="flex flex-col gap-6">
            {message.text && <Alert type={message.type}>{message.text}</Alert>}
            <Input id="name" label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
            <Textarea id="bio" label="Bio" hint={`${form.bio.length}/300`} placeholder="What do you shoot? What are you learning?" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} error={errors.bio} />
            <div><Button type="submit" variant="accent" disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button></div>
          </div>
        </form>

        <form onSubmit={handlePassword} noValidate className="flex flex-col gap-6 self-start border-2 border-ink bg-paper-2 p-6">
          <h2 className="text-3xl">Change password</h2>
          {pwMessage.text && <Alert type={pwMessage.type}>{pwMessage.text}</Alert>}
          <PasswordInput id="currentPassword" label="Current password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={pwErrors.currentPassword} />
          <PasswordInput id="newPassword" label="New password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} error={pwErrors.newPassword} />
          <PasswordInput id="confirm" label="Repeat new password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErrors.confirm} />
          <div><Button type="submit" disabled={pwSaving}>{pwSaving ? "Saving..." : "Change password"}</Button></div>
        </form>
      </div>

      <section className="mt-20">
        <div className="mb-8 flex items-end justify-between gap-4 border-b-2 border-ink pb-4">
          <h2 className="text-4xl">Your frames</h2>
          <Button to="/posts/new" variant="outline">+ New</Button>
        </div>
        {mine && mine.posts.length === 0 ? (
          <p className="text-ink-2">You have not shared a frame yet.</p>
        ) : (
          mine && <FrameGrid posts={mine.posts} user={user} onDelete={handleDelete} />
        )}
      </section>
    </Shell>
  );
}

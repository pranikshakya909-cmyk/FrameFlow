import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { art } from "../assets/art";
import AuthShell from "../components/auth/AuthShell";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";

// Separate login page that only accepts admin accounts.
export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await adminLogin({ email: form.email.trim(), password: form.password });
      navigate("/admin/users", { replace: true });
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      kicker="Staff only"
      title="Admin login."
      subtitle="Manage members, frames, comments and challenges."
      art={art.aperture}
      quote="Keep the darkroom tidy."
      footer={
        <Link to="/login" className="font-bold underline hover:text-safe">Back to member login</Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        {serverError && <Alert type="error">{serverError}</Alert>}
        <Input id="email" name="email" type="email" label="Email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <PasswordInput id="password" name="password" label="Password" autoComplete="current-password" value={form.password} onChange={handleChange} error={errors.password} />
        <Button type="submit" className="w-full py-3.5!" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in as admin"}
        </Button>
      </form>
    </AuthShell>
  );
}

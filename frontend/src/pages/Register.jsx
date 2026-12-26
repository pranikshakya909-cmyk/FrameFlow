import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { art } from "../assets/art";
import AuthShell from "../components/auth/AuthShell";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FileDrop from "../components/ui/FileDrop";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", acceptTerms: false });
  const [avatar, setAvatar] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister({ ...form, avatar });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // The picture goes with the text fields in one multipart request.
    const body = new FormData();
    body.append("name", form.name.trim());
    body.append("email", form.email.trim());
    body.append("password", form.password);
    body.append("avatar", avatar);

    setSubmitting(true);
    try {
      await register(body);
      navigate("/login", { state: { registered: true, email: form.email.trim() } });
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      kicker="Join Frameflow"
      title="Make your account."
      subtitle="Creators upload and manage projects. Clients review and approve. Under a minute."
      art={art.harbor}
      quote="Every project starts with someone who decided to hit record."
      footer={
        <p>
          Already have an account?{" "}
          <Link to="/login" className="font-bold underline hover:text-safe">Log in</Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        {serverError && <Alert type="error">{serverError}</Alert>}

        <FileDrop
          id="avatar"
          label="Profile picture"
          required
          hint="shown next to your frames"
          shape="square"
          file={avatar}
          onChange={setAvatar}
          error={errors.avatar}
        />

        <Input id="name" name="name" label="Full name" required autoComplete="name" placeholder="Your name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input id="email" name="email" type="email" label="Email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={handleChange} error={errors.email} />
        <PasswordInput id="password" name="password" label="Password" required autoComplete="new-password" hint="8 or more characters" value={form.password} onChange={handleChange} error={errors.password} />
        <PasswordInput id="confirmPassword" name="confirmPassword" label="Confirm password" required autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              id="acceptTerms"
              name="acceptTerms"
              type="checkbox"
              checked={form.acceptTerms}
              onChange={handleChange}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-safe"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" target="_blank" className="font-bold underline hover:text-safe">Terms and Conditions</Link>
            </span>
          </label>
          {errors.acceptTerms && <p role="alert" className="mt-1.5 text-sm font-medium text-bad">{errors.acceptTerms}</p>}
        </div>

        <Button type="submit" variant="accent" className="w-full py-3.5!" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}

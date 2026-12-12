import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Sprint 2: static page. We only validate here; the backend call is added in Sprint 3.
  function handleSubmit(e) {
    e.preventDefault();
    setInfo("");

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    console.log("Login form is valid:", { email: form.email.trim() });
    setInfo("Looks good! Connecting to the backend comes in Sprint 3.");
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your Frameflow account"
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-gold-400 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {info && <Alert type="success">{info}</Alert>}
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" className="w-full">
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}

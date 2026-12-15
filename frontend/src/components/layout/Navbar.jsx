import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Logo from "./Logo";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-gold-400" : "text-paper-300 hover:text-paper-100"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-ink-700 bg-ink-950/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Logo />

        {/* Desktop menu */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/terms" className={linkClass}>
            Terms
          </NavLink>
          {user && (
            <>
              <NavLink to="/posts" className={linkClass}>
                Frames
              </NavLink>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin/users" className={linkClass}>
                  Users
                </NavLink>
              )}
            </>
          )}
          {user ? (
            <Button variant="outline" onClick={handleLogout}>
              Log out
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <Button to="/login" variant="ghost">
                Log in
              </Button>
              <Button to="/register">Get started</Button>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="rounded-lg border border-ink-600 px-3 py-1.5 text-sm text-paper-100 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <nav id="mobile-menu" className="border-t border-ink-700 bg-ink-900 md:hidden">
          <Container className="flex flex-col gap-4 py-5">
            <NavLink to="/" end className={linkClass} onClick={close}>
              Home
            </NavLink>
            <NavLink to="/terms" className={linkClass} onClick={close}>
              Terms
            </NavLink>
            {user ? (
              <>
                <NavLink to="/posts" className={linkClass} onClick={close}>
                  Frames
                </NavLink>
                <NavLink to="/dashboard" className={linkClass} onClick={close}>
                  Dashboard
                </NavLink>
                {user.role === "admin" && (
                  <NavLink to="/admin/users" className={linkClass} onClick={close}>
                    Users
                  </NavLink>
                )}
                <Button variant="outline" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="outline" onClick={close}>
                  Log in
                </Button>
                <Button to="/register" onClick={close}>
                  Get started
                </Button>
              </>
            )}
          </Container>
        </nav>
      )}
    </header>
  );
}

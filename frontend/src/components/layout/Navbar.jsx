import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Shell from "./Shell";
import Wordmark from "./Wordmark";

const link = ({ isActive }) =>
  `label py-1 transition-colors hover:text-safe! ${isActive ? "text-ink! border-b-2 border-safe" : "text-ink-2!"}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const [unread, setUnread] = useState(0);

  // Unread alerts for the badge. Refreshes on every page change and when alerts are read.
  const here = useLocation().pathname;
  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    const load = () =>
      api.listNotifications().then((d) => alive && setUnread(d.unread)).catch(() => {});
    load();
    window.addEventListener("notifications:read", () => setUnread(0));
    return () => {
      alive = false;
    };
  }, [user, here]);

  async function handleLogout() {
    close();
    await logout();
    navigate("/");
  }

  const links = user ? (
    <>
      <NavLink to="/projects" className={link} onClick={close}>
        Projects
      </NavLink>
      <NavLink to="/posts" className={link} onClick={close}>
        Library
      </NavLink>
      <NavLink to="/portfolio" className={link} onClick={close}>
        Showcase
      </NavLink>
      <NavLink to="/challenges" className={link} onClick={close}>
        Challenges
      </NavLink>
      <NavLink to="/dashboard" className={link} onClick={close}>
        Studio
      </NavLink>
      <NavLink to="/notifications" className={link} onClick={close}>
        Alerts{unread > 0 && <span className="ml-1.5 bg-safe px-1.5 py-0.5 text-[0.65rem] text-paper">{unread}</span>}
      </NavLink>
      {user.role === "admin" && (
        <>
          <NavLink to="/admin/users" className={link} onClick={close}>
            Users
          </NavLink>
          <NavLink to="/admin/activity" className={link} onClick={close}>
            Logs
          </NavLink>
        </>
      )}
    </>
  ) : (
    <>
      <NavLink to="/" end className={link} onClick={close}>
        Home
      </NavLink>
      <NavLink to="/portfolio" className={link} onClick={close}>
        Portfolio
      </NavLink>
      <NavLink to="/terms" className={link} onClick={close}>
        Terms
      </NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur">
      <Shell className="flex h-16 items-center justify-between gap-6">
        <Wordmark />

        <nav className="hidden items-center gap-4 lg:gap-7 md:flex" aria-label="Main">
          {links}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <NavLink to="/profile" className="flex items-center gap-2.5" aria-label="Your profile">
                <Avatar src={user.avatar_url} name={user.name} size="sm" />
                <span className="max-w-32 truncate text-sm font-semibold">{user.name}</span>
              </NavLink>
              <Button variant="outline" className="px-3! py-1.5! text-[0.7rem]!" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="outline" className="px-4! py-2! text-[0.72rem]!">
                Log in
              </Button>
              <Button to="/register" variant="accent" className="px-4! py-2! text-[0.72rem]!">
                Join
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="label border-2 border-ink px-3 py-1.5 text-ink! md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Shell>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t-2 border-ink bg-paper-2 md:hidden">
          <Shell className="flex flex-col items-start gap-4 py-5">
            {links}
            {user ? (
              <>
                <NavLink to="/profile" className={link} onClick={close}>
                  Profile ({user.name})
                </NavLink>
                <Button variant="outline" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <div className="flex gap-3">
                <Button to="/login" variant="outline" onClick={close}>
                  Log in
                </Button>
                <Button to="/register" variant="accent" onClick={close}>
                  Join
                </Button>
              </div>
            )}
          </Shell>
        </nav>
      )}
    </header>
  );
}

import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Shell from "./Shell";
import Wordmark from "./Wordmark";

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="mt-24 bg-film text-paper">
      <div className="perf bg-film" style={{ backgroundImage: "radial-gradient(circle at center, #ede6d6 0 3px, transparent 3.5px)" }} />
      <Shell className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Wordmark light />
          <p className="mt-5 max-w-md font-display text-3xl leading-tight font-bold sm:text-4xl">
            Create. Organise. Showcase.
            <br />
            Start the conversation.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2.5">
          <p className="label text-paper-3!">Explore</p>
          <Link to="/" className="hover:text-tape">Home</Link>
          {user ? (
            <>
              <Link to="/portfolio" className="hover:text-tape">Portfolio</Link>
              <Link to="/challenges" className="hover:text-tape">Challenges</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-tape">Log in</Link>
              <Link to="/register" className="hover:text-tape">Join</Link>
            </>
          )}
        </nav>
        <nav aria-label="Legal" className="flex flex-col gap-2.5">
          <p className="label text-paper-3!">House rules</p>
          <Link to="/terms" className="hover:text-tape">Terms and Conditions</Link>
          <Link to="/admin/login" className="hover:text-tape">Admin login</Link>
        </nav>
      </Shell>
      <Shell className="border-t border-paper/20 py-5">
        <p className="label text-paper-3!">© 2026 Frameflow · a web development course project</p>
      </Shell>
    </footer>
  );
}

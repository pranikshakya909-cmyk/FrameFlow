import { Link } from "react-router-dom";
import Container from "./Container";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-ink-700 bg-ink-900">
      <Container className="flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-sm text-ink-400">Share the frame. Start the conversation.</p>
        </div>
        <nav className="flex flex-wrap gap-6 text-sm text-paper-300">
          <Link to="/" className="hover:text-gold-400">
            Home
          </Link>
          <Link to="/login" className="hover:text-gold-400">
            Log in
          </Link>
          <Link to="/register" className="hover:text-gold-400">
            Register
          </Link>
          <Link to="/terms" className="hover:text-gold-400">
            Terms and Conditions
          </Link>
        </nav>
      </Container>
      <div className="border-t border-ink-700 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} Frameflow. A web development course project.
      </div>
    </footer>
  );
}

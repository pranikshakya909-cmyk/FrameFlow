import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Frameflow home">
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-ink-800" />
        <rect x="7" y="9" width="18" height="14" rx="2.5" className="stroke-gold-400" strokeWidth="2" />
        <path
          d="M7 19l5-4 4 3 3-2 6 4"
          className="stroke-gold-400"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="20.5" cy="13.5" r="1.5" className="fill-gold-400" />
      </svg>
      <span className="font-display text-xl font-semibold text-paper-100">Frameflow</span>
    </Link>
  );
}

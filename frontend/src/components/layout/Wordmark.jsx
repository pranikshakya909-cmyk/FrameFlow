import { Link } from "react-router-dom";

// Logo: crop marks around a red "safelight" dot, then the name in lower case.
export default function Wordmark({ light = false }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Frameflow home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M3 11V3h8M21 3h8v8M29 21v8h-8M11 29H3v-8"
          fill="none"
          stroke={light ? "#ede6d6" : "#16130f"}
          strokeWidth="3"
        />
        <circle cx="16" cy="16" r="5.5" fill="#c7311a" className="transition-transform duration-200 origin-center group-hover:scale-125" />
      </svg>
      <span className={`font-display text-[1.65rem] leading-none font-extrabold tracking-tight ${light ? "text-paper" : "text-ink"}`}>
        frameflow
      </span>
    </Link>
  );
}

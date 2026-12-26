import { initials } from "../../lib/format";

const sizes = {
  sm: "h-7 w-7 text-[0.6rem]",
  md: "h-10 w-10 text-xs",
  lg: "h-16 w-16 text-base",
  xl: "h-36 w-36 text-3xl sm:h-44 sm:w-44",
};

// Square profile picture with initials as the fallback (admins can skip the picture).
export default function Avatar({ src, name, size = "md", className = "" }) {
  const box = `${sizes[size]} shrink-0 border-2 border-ink ${className}`;
  if (src) {
    return <img src={src} alt={name ? `${name}, profile picture` : "Profile picture"} className={`${box} object-cover`} />;
  }
  return (
    <span
      aria-label={name ? `${name}, no profile picture` : "No profile picture"}
      className={`${box} flex items-center justify-center bg-tape font-display font-bold text-ink`}
    >
      {initials(name)}
    </span>
  );
}

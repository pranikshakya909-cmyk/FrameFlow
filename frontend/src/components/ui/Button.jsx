import { Link } from "react-router-dom";

const base =
  "inline-flex items-center justify-center gap-2 border-2 px-5 py-2.5 text-[0.8rem] font-semibold uppercase tracking-[0.1em] " +
  "transition-[transform,box-shadow,background-color,color] duration-150 select-none cursor-pointer " +
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:translate-none";

const variants = {
  primary:
    "border-ink bg-ink text-paper hover:bg-safe hover:border-safe hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--color-ink)]",
  accent:
    "border-safe bg-safe text-paper hover:bg-ink hover:border-ink hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--color-ink)]",
  outline:
    "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
  danger:
    "border-bad bg-transparent text-bad hover:bg-bad hover:text-paper",
  light:
    "border-paper bg-paper text-ink hover:bg-tape hover:border-tape",
};

// A button, or a link that looks like one when `to` is given.
export default function Button({ to, variant = "primary", className = "", children, ...props }) {
  const classes = `${base} ${variants[variant]} ${className}`;
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}

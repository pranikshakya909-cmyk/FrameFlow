import { Link } from "react-router-dom";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-gold-400 text-ink-950 hover:bg-gold-500",
  outline: "border border-ink-600 text-paper-100 hover:border-gold-400 hover:text-gold-400",
  ghost: "text-paper-300 hover:text-paper-100",
};

// Renders a <Link> when "to" is given, otherwise a normal <button>.
export default function Button({
  to,
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

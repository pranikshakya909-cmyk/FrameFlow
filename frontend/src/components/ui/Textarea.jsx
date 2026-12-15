export default function Textarea({ id, label, error, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-paper-100">
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? "true" : "false"}
        className={`w-full rounded-lg border bg-ink-950 px-3.5 py-2.5 text-sm text-paper-100 placeholder:text-ink-400 transition-colors focus:border-gold-400 focus:outline-none ${
          error ? "border-danger" : "border-ink-600"
        }`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

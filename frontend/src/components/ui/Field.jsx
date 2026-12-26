// Shared wrapper for every form field: label on top, hint, then the error.
export default function Field({ id, label, hint, error, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label flex items-baseline gap-2 text-ink-2!">
        <span>{label}</span>
        {required && <span className="text-safe">*</span>}
        {hint && <span className="ml-auto normal-case tracking-normal text-mute">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

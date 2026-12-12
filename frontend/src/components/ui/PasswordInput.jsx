import { useState } from "react";

export default function PasswordInput({ id, label, error, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-paper-100">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-lg border bg-ink-950 py-2.5 pr-16 pl-3.5 text-sm text-paper-100 placeholder:text-ink-400 transition-colors focus:border-gold-400 focus:outline-none ${
            error ? "border-danger" : "border-ink-600"
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-paper-300 hover:text-gold-400"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

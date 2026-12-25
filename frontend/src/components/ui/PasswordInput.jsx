import { useState } from "react";
import Field from "./Field";
import { controlClass } from "./controlClass";

export default function PasswordInput({ id, label, hint, error, required, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${controlClass(error)} pr-16`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="label absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer text-ink! hover:text-safe!"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </Field>
  );
}

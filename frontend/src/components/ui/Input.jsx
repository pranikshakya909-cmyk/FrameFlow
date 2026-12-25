import Field from "./Field";
import { controlClass } from "./controlClass";

export default function Input({ id, label, hint, error, required, ...props }) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${id}-error` : undefined}
        className={controlClass(error)}
        {...props}
      />
    </Field>
  );
}

import Field from "./Field";
import { controlClass } from "./controlClass";

export default function Textarea({ id, label, hint, error, required, ...props }) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${controlClass(error)} resize-y border-2 px-3`}
        {...props}
      />
    </Field>
  );
}

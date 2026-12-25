import Field from "./Field";
import { controlClass } from "./controlClass";

export default function Select({ id, label, hint, error, children, ...props }) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select id={id} className={`${controlClass(error)} cursor-pointer`} {...props}>
        {children}
      </select>
    </Field>
  );
}

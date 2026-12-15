export default function Select({ id, label, children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-paper-100">
          {label}
        </label>
      )}
      <select
        id={id}
        className="w-full rounded-lg border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-sm text-paper-100 transition-colors focus:border-gold-400 focus:outline-none"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

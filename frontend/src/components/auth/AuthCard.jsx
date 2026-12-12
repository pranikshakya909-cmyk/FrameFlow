export default function AuthCard({ title, subtitle, footer, children }) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col px-5 py-14 sm:py-20">
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-7 shadow-2xl shadow-black/40 sm:p-9">
        <h1 className="text-3xl font-semibold text-paper-100">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-paper-300">{subtitle}</p>}
        <div className="mt-7">{children}</div>
      </div>
      {footer && <p className="mt-6 text-center text-sm text-paper-300">{footer}</p>}
    </section>
  );
}

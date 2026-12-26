// Big editorial page title with a small mono label and optional actions on the right.
export default function PageHeader({ kicker, title, children, actions }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b-2 border-ink pb-6">
      <div className="max-w-4xl">
        {kicker && <p className="label mb-3 text-safe-deep!">{kicker}</p>}
        <h1 className="text-[clamp(2.6rem,7vw,6rem)]">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-lg text-ink-2">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

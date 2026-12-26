import Shell from "../layout/Shell";

// Split screen for login and register: form on the left, a picture on the right.
export default function AuthShell({ kicker, title, subtitle, art, quote, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Shell className="flex flex-col justify-center py-12 lg:max-w-none lg:px-[clamp(2rem,6vw,8rem)]">
        <div className="w-full max-w-lg">
          <p className="label mb-3 text-safe-deep!">{kicker}</p>
          <h1 className="text-[clamp(2.4rem,5vw,4.4rem)]">{title}</h1>
          <p className="mt-3 text-lg text-ink-2">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 border-t-2 border-ink pt-5 text-sm">{footer}</div>
        </div>
      </Shell>

      <aside className="relative hidden overflow-hidden border-l-2 border-ink bg-film lg:block" aria-hidden="true">
        <img src={art} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 top-0 h-3.5 bg-film" />
        <div className="absolute inset-x-0 bottom-0 bg-film/85 px-10 py-8 text-paper">
          <p className="font-display text-3xl leading-tight font-bold xl:text-4xl">{quote}</p>
        </div>
      </aside>
    </div>
  );
}

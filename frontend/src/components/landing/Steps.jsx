import Shell from "../layout/Shell";

const steps = [
  {
    n: "01",
    title: "Create",
    text: "Start a project for each job. Upload rough cuts and finished videos or photos from your own computer, each with a version note, tags and a profile picture people recognise.",
  },
  {
    n: "02",
    title: "Organise",
    text: "Break the work into tasks on a board and drag them from To do to Done. Deadlines are tracked, and clients review the project and approve it or ask for changes.",
  },
  {
    n: "03",
    title: "Showcase",
    text: "Choose Private, Shared with a client, or Public for every upload. Public work appears on the portfolio page that anyone can open without an account.",
  },
];

export default function Steps() {
  return (
    <section className="py-20 sm:py-28">
      <Shell>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-5">
          <h2 className="text-[clamp(2.2rem,5vw,4.5rem)]">From brief to portfolio</h2>
          <p className="label">Create · Organise · Showcase</p>
        </div>
        <ol className="divide-y-2 divide-ink border-b-2 border-ink">
          {steps.map((step) => (
            <li key={step.n} className="grid items-baseline gap-x-10 gap-y-2 py-8 md:grid-cols-[minmax(12rem,auto)_1fr_1.2fr]">
              <span className="font-display text-[clamp(3.5rem,6.5vw,6rem)] leading-none font-extrabold text-safe">{step.n}</span>
              <h3 className="text-3xl sm:text-4xl">{step.title}</h3>
              <p className="max-w-xl text-lg text-ink-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </Shell>
    </section>
  );
}

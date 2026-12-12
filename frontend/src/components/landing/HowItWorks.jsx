import Container from "../layout/Container";

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Register with your name and email. It takes less than a minute.",
  },
  {
    number: "02",
    title: "Share a frame",
    description: "Upload a still and add the story, the gear and the settings behind it.",
  },
  {
    number: "03",
    title: "Join the conversation",
    description: "Comment on other people's work and get honest feedback on yours.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-paper-100 sm:text-4xl">How Frameflow works</h2>
          <p className="mt-4 text-paper-300">Three steps from sign up to your first conversation.</p>
        </div>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number} className="relative border-t border-ink-600 pt-6">
              <span className="font-display text-4xl font-semibold text-gold-400">{step.number}</span>
              <h3 className="mt-3 text-xl font-semibold text-paper-100">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper-300">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: "◫",
    title: "Share your frames",
    description:
      "Post a still from your latest shoot with the camera, lens and settings behind it, so others can see how it was made.",
  },
  {
    icon: "✎",
    title: "Talk about the shot",
    description:
      "Open a thread under any frame to ask about the light, the framing or the edit, and get feedback that is specific.",
  },
  {
    icon: "▤",
    title: "Build collections",
    description:
      "Group your favourite frames into collections like street, portraits or film stills, and come back to them whenever you need inspiration.",
  },
  {
    icon: "◉",
    title: "Learn from others",
    description:
      "Follow people whose style you admire and see how they compose, expose and edit their work over time.",
  },
];

export default function Features() {
  return (
    <section className="border-y border-ink-700 bg-ink-900/50 py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-paper-100 sm:text-4xl">
            Everything a frame needs to be seen
          </h2>
          <p className="mt-4 text-paper-300">
            Simple tools for sharing your work and talking about it with people who care about the
            craft.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </Container>
    </section>
  );
}

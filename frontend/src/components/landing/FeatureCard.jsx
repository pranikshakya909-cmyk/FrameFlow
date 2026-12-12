import Card from "../ui/Card";

export default function FeatureCard({ icon, title, description }) {
  return (
    <Card className="transition-colors hover:border-gold-400/60">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-gold-400/10 text-xl text-gold-400">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-paper-100">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-paper-300">{description}</p>
    </Card>
  );
}

import { STATUS_LABELS } from "./statusLabels";

// Small mono tag for statuses and visibility. Colour tells the state at a glance.
const TONES = {
  neutral: "bg-paper-3 text-ink",
  ink: "bg-ink text-paper",
  warm: "bg-tape text-ink",
  accent: "bg-safe text-paper",
  good: "bg-ok text-paper",
  bad: "bg-bad text-paper",
};


const STATUS_TONES = { draft: "neutral", in_review: "warm", changes_requested: "accent", approved: "good" };
const VISIBILITY_TONES = { private: "ink", shared: "warm", public: "good" };

export default function Badge({ tone = "neutral", children, className = "" }) {
  return (
    <span className={`label inline-block px-2 py-0.5 text-[0.65rem]! ${TONES[tone]} ${className}`}>{children}</span>
  );
}

export const StatusBadge = ({ status }) => (
  <Badge tone={STATUS_TONES[status] ?? "neutral"}>{STATUS_LABELS[status] ?? status}</Badge>
);

export const VisibilityBadge = ({ visibility }) => (
  <Badge tone={VISIBILITY_TONES[visibility] ?? "neutral"}>{visibility}</Badge>
);

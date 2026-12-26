// A loading "frame counter" that blinks.
export default function Spinner({ label = "Developing" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24">
      <span className="h-3 w-3 animate-pulse bg-safe" />
      <span className="label">{label}...</span>
    </div>
  );
}

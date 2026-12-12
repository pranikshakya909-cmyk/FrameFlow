export default function Card({ className = "", children }) {
  return (
    <div className={`rounded-2xl border border-ink-700 bg-ink-900 p-6 ${className}`}>
      {children}
    </div>
  );
}

const words = ["Brand promo", "Wedding film", "Documentary", "Music video", "Short film", "Motion graphics", "Colour grade", "Travel reel", "Photography", "Rough cut"];

// A scrolling strip of subjects, like film running through a projector.
export default function Ticker() {
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-b-2 border-ink bg-film py-4 text-paper" aria-hidden="true">
      <div className="ticker-track">
        {row.concat(row).map((word, i) => (
          <span key={i} className="flex items-center font-display text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            <span className="px-6">{word}</span>
            <span className="inline-block h-2.5 w-2.5 bg-safe" />
          </span>
        ))}
      </div>
    </div>
  );
}

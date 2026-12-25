// Shared look of text fields: underline only, turns red on error.
export const controlClass = (error) =>
  `w-full border-0 border-b-2 bg-transparent px-0 py-2.5 text-base text-ink placeholder:text-mute/70 ` +
  `transition-colors focus:border-safe focus:outline-none ${error ? "border-bad" : "border-ink"}`;

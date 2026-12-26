import Button from "../components/ui/Button";
import Shell from "../components/layout/Shell";

export default function NotFound() {
  return (
    <Shell className="py-24">
      <p className="label text-safe-deep!">Error 404</p>
      <h1 className="mt-3 text-[clamp(4rem,16vw,14rem)] leading-[0.85]">Blank<br />frame.</h1>
      <p className="mt-6 max-w-xl text-lg text-ink-2">There is nothing on this page. The link may be old, or the frame was deleted.</p>
      <div className="mt-8">
        <Button to="/">Back to the start</Button>
      </div>
    </Shell>
  );
}

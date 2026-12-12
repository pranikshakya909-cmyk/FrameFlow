import Container from "../layout/Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const frames = [
  {
    title: "Golden hour",
    meta: "35mm · f/2.8",
    gradient: "from-gold-400/90 via-orange-700/70 to-ink-800",
    rotate: "-rotate-3",
  },
  {
    title: "Blue hour",
    meta: "50mm · f/1.8",
    gradient: "from-sky-400/70 via-indigo-800/70 to-ink-900",
    rotate: "rotate-2",
  },
  {
    title: "Neon night",
    meta: "24mm · f/1.4",
    gradient: "from-fuchsia-500/70 via-purple-800/70 to-ink-900",
    rotate: "-rotate-1",
  },
];

function FilmStrip() {
  return (
    <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
      <div className="absolute -inset-6 rounded-[2rem] bg-gold-400/10 blur-3xl" />
      <div className="relative flex flex-col gap-4 rounded-2xl border border-ink-600 bg-ink-900 px-7 py-6 shadow-2xl shadow-black/50">
        {/* film perforations on both sides */}
        <div className="absolute inset-y-4 left-2 flex flex-col justify-between">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-3 w-2 rounded-sm bg-ink-700" />
          ))}
        </div>
        <div className="absolute inset-y-4 right-2 flex flex-col justify-between">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-3 w-2 rounded-sm bg-ink-700" />
          ))}
        </div>

        {frames.map((frame) => (
          <div
            key={frame.title}
            className={`flex h-28 items-end rounded-lg bg-linear-to-br p-3 ${frame.gradient} ${frame.rotate} border border-white/10`}
          >
            <div>
              <p className="font-display text-base font-semibold text-paper-100">{frame.title}</p>
              <p className="text-xs text-paper-100/70">{frame.meta}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-2">
        <div>
          <p className="mb-4 inline-block rounded-full border border-ink-600 px-3 py-1 text-xs font-medium tracking-wide text-gold-400 uppercase">
            A community for visual storytellers
          </p>
          <h1 className="text-4xl leading-tight font-semibold text-paper-100 sm:text-5xl lg:text-6xl">
            Every great story starts with a single <span className="text-gold-400">frame</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-paper-300">
            Frameflow is where photographers and filmmakers share their best frames, explain the
            thinking behind the shot, and learn from each other.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {user ? (
              <Button to="/dashboard">Go to your dashboard</Button>
            ) : (
              <>
                <Button to="/register">Create your account</Button>
                <Button to="/login" variant="outline">
                  Log in
                </Button>
              </>
            )}
          </div>
        </div>
        <FilmStrip />
      </Container>
    </section>
  );
}

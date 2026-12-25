import { useAuth } from "../../hooks/useAuth";
import { art } from "../../assets/art";
import Button from "../ui/Button";
import Shell from "../layout/Shell";

// Six drawn sample frames laid out like a contact sheet, each with a frame number.
const sheet = [
  { src: art.dawnPeaks, n: "07", cls: "row-span-2", tilt: "-rotate-1" },
  { src: art.harbor, n: "08", cls: "row-span-2 mt-8", tilt: "rotate-1" },
  { src: art.nightCity, n: "09", cls: "", tilt: "rotate-[0.6deg]" },
  { src: art.longRoad, n: "10", cls: "", tilt: "-rotate-[0.8deg]" },
];

export default function Hero() {
  const { user } = useAuth();
  return (
    <section className="border-b-2 border-ink">
      <Shell className="grid items-center gap-12 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-20 xl:gap-20">
        <div>
          <p className="label mb-5 flex items-center gap-3 text-ink!">
            <span className="inline-block h-2.5 w-2.5 bg-safe" />
            Video portfolio and project management
          </p>
          <h1 className="text-[clamp(3.2rem,9.5vw,9.5rem)] leading-[0.92]">
            Create. Organise.
            <br />
            <span className="bg-tape px-2 [box-decoration-break:clone]">Showcase.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg text-ink-2 sm:text-xl">
            One place for freelance video creators and small teams: plan each job on a task board,
            upload videos and photos from your computer, collect client feedback at exact seconds,
            and publish the finished work to a public portfolio.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {user ? (
              <>
                <Button to="/posts/new" variant="accent">Upload work</Button>
                <Button to="/projects" variant="outline">Open projects</Button>
              </>
            ) : (
              <>
                <Button to="/register" variant="accent">Join the community</Button>
                <Button to="/portfolio" variant="outline">Browse portfolio</Button>
              </>
            )}
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {sheet.map((item) => (
              <figure key={item.n} className={`${item.cls} ${item.tilt} crop bg-film p-2 pb-1 transition-transform duration-300 hover:rotate-0`}>
                <div className="aspect-[4/5] overflow-hidden">
                  <img src={item.src} alt="" className="h-full w-full object-cover" />
                </div>
                <figcaption className="flex justify-between px-0.5 pt-1.5 pb-0.5 font-mono text-[0.65rem] tracking-widest text-paper-3">
                  <span>▸ {item.n}</span>
                  <span>FRAMEFLOW 400</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="label absolute -bottom-7 left-0 hidden sm:block">Sample frames drawn for this site</p>
        </div>
      </Shell>
    </section>
  );
}

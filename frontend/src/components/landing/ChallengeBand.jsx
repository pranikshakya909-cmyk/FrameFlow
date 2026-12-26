import { photos } from "../../assets/photos";
import Button from "../ui/Button";
import Shell from "../layout/Shell";
import { useAuth } from "../../hooks/useAuth";

export default function ChallengeBand() {
  const { user } = useAuth();
  return (
    <section className="border-y-2 border-ink bg-tape">
      <Shell className="grid items-stretch gap-0 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center py-14 lg:pr-16">
          <p className="label mb-4 text-ink!">Client review</p>
          <h2 className="text-[clamp(2.2rem,4.6vw,4.4rem)]">Feedback at<br />the exact second.</h2>
          <p className="mt-6 max-w-lg text-lg">
            Clients watch the video, pin a comment to the moment they mean, and approve the
            delivery or request changes. Creators reply, mark comments resolved and get an
            alert for every review. Monthly challenges keep the portfolio growing.
          </p>
          <div className="mt-8">
            <Button to={user ? "/projects" : "/register"}>{user ? "Open your projects" : "Join to try it"}</Button>
          </div>
        </div>
        <div className="relative min-h-72 border-t-2 border-ink lg:border-t-0 lg:border-l-2">
          <img src={photos.ritual} alt="Elders in topi caps gathered around a ritual" style={{ objectPosition: "30% center" }} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </Shell>
    </section>
  );
}

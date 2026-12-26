import ChallengeBand from "../components/landing/ChallengeBand";
import Hero from "../components/landing/Hero";
import Steps from "../components/landing/Steps";
import Ticker from "../components/landing/Ticker";
import Button from "../components/ui/Button";
import Shell from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <Hero />
      <Ticker />
      <Steps />
      <ChallengeBand />
      <Shell className="py-24 text-center">
        <h2 className="mx-auto max-w-4xl text-[clamp(2.4rem,6vw,5.5rem)]">
          Your next project starts with one upload.
        </h2>
        <div className="mt-10 flex justify-center">
          <Button to={user ? "/posts/new" : "/register"} variant="accent">
            {user ? "Upload work" : "Create your account"}
          </Button>
        </div>
      </Shell>
    </>
  );
}

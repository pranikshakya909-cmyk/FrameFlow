import Container from "../layout/Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function CallToAction() {
  const { user } = useAuth();

  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <div className="rounded-3xl border border-ink-600 bg-linear-to-br from-ink-800 to-ink-900 px-6 py-14 text-center sm:px-12">
          <h2 className="text-3xl font-semibold text-paper-100 sm:text-4xl">
            Ready to share your first frame?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-paper-300">
            Join Frameflow and start a conversation about the pictures you love.
          </p>
          <div className="mt-8 flex justify-center">
            {user ? (
              <Button to="/dashboard">Open your dashboard</Button>
            ) : (
              <Button to="/register">Create a free account</Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

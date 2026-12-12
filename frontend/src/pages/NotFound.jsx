import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <p className="font-display text-7xl font-semibold text-gold-400">404</p>
      <h1 className="mt-4 text-3xl font-semibold text-paper-100">This frame is empty</h1>
      <p className="mt-3 max-w-md text-paper-300">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button to="/" className="mt-8">
        Back to home
      </Button>
    </Container>
  );
}

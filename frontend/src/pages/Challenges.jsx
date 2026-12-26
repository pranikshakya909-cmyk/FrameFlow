import { useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import ChallengeRow from "../components/challenges/ChallengeRow";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";

// READ for everyone. Admins also get New, Edit and Delete.
export default function Challenges() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const { data, error, loading, setData } = useFetch(() => api.listChallenges(), "challenges");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleDelete(challenge) {
    if (!window.confirm(`Delete the challenge "${challenge.title}"? Its frames stay, but leave the challenge.`)) return;
    setActionError("");
    setNotice("");
    try {
      await api.deleteChallenge(challenge.id);
      setData((current) => ({ challenges: current.challenges.filter((c) => c.id !== challenge.id) }));
      setNotice("Challenge deleted.");
    } catch (err) {
      setActionError(err.message);
    }
  }

  const challenges = data?.challenges ?? [];
  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader
        kicker="Themes set by the admins"
        title="Challenges"
        actions={isAdmin && <Button to="/admin/challenges/new" variant="accent">+ New challenge</Button>}
      >
        One idea, shot by everyone. Pick a challenge and enter your best frame.
      </PageHeader>

      <div className="mt-6 flex flex-col gap-3">
        {error && <Alert type="error">{error}</Alert>}
        {actionError && <Alert type="error">{actionError}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}
      </div>

      {loading ? (
        <Spinner />
      ) : challenges.length === 0 ? (
        <div className="mt-10 border-2 border-dashed border-ink px-6 py-20 text-center">
          <p className="font-display text-3xl font-bold">No challenges yet.</p>
          <p className="mt-2 text-ink-2">{isAdmin ? "Create the first one." : "Check back soon."}</p>
        </div>
      ) : (
        <div className="border-t-2 border-ink">
          {challenges.map((challenge, i) => (
            <ChallengeRow key={challenge.id} challenge={challenge} index={i} isAdmin={isAdmin} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </Shell>
  );
}

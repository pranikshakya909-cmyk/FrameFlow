import { Link, useParams } from "react-router-dom";
import { art } from "../assets/art";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import FrameGrid from "../components/posts/FrameGrid";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { daysLeft } from "../lib/format";

export default function ChallengeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading, setData } = useFetch(() => api.getChallenge(id), `challenge-${id}`);

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api.deletePost(post.id);
      setData((current) => ({ ...current, posts: current.posts.filter((p) => p.id !== post.id) }));
    } catch {
      // the card stays if the server said no
    }
  }

  if (loading) return <Spinner />;
  if (error) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6"><Button to="/challenges" variant="outline">Back to challenges</Button></div>
      </Shell>
    );
  }

  const { challenge, posts } = data;
  const left = daysLeft(challenge.deadline);
  const closed = left !== null && left < 0;
  const status = left === null ? "Open all year" : closed ? "Closed" : left === 0 ? "Last day" : `${left} days left`;

  return (
    <>
      <section className="border-b-2 border-ink bg-film text-paper">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Shell className="flex flex-col justify-center py-14 lg:max-w-none lg:pr-16">
            <Link to="/challenges" className="label text-paper-3! hover:text-tape!">← All challenges</Link>
            <h1 className="mt-6 text-[clamp(2.8rem,7vw,6.5rem)]">{challenge.title}</h1>
            {challenge.description && <p className="mt-6 max-w-xl text-lg whitespace-pre-wrap text-paper-3">{challenge.description}</p>}
            <p className="label mt-6 flex flex-wrap gap-x-6 gap-y-1 text-paper-3!">
              <span className={closed ? "text-tape!" : "text-paper!"}>{status}</span>
              {challenge.deadline && <span>Deadline {challenge.deadline}</span>}
              <span>{posts.length} {posts.length === 1 ? "frame" : "frames"}</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {!closed && <Button to={`/posts/new?challenge=${challenge.id}`} variant="accent">Enter a frame</Button>}
              {user.role === "admin" && <Button to={`/admin/challenges/${challenge.id}/edit`} variant="light">Edit challenge</Button>}
            </div>
          </Shell>
          <div className="min-h-72 border-t-2 border-ink lg:border-t-0 lg:border-l-2">
            <img src={challenge.cover_url || art.bokeh} alt="" className="h-full max-h-[34rem] w-full object-cover lg:max-h-none" />
          </div>
        </div>
      </section>

      <Shell className="py-14">
        <h2 className="mb-8 text-4xl">Entries</h2>
        {posts.length === 0 ? (
          <div className="border-2 border-dashed border-ink px-6 py-16 text-center">
            <p className="font-display text-3xl font-bold">No entries yet.</p>
            <p className="mt-2 text-ink-2">{closed ? "This challenge is closed." : "Be the first to enter."}</p>
          </div>
        ) : (
          <FrameGrid posts={posts} user={user} onDelete={handleDelete} />
        )}
      </Shell>
    </>
  );
}

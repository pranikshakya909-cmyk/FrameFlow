import { Link, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import Media from "../components/posts/Media";
import Shell from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";
import { useFetch } from "../lib/useFetch";
import { formatDate } from "../lib/format";

// One public piece of work, viewable without logging in. Feedback needs an account.
export default function PortfolioDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading } = useFetch(() => api.publicFrame(id), `public-frame-${id}`);

  if (loading) return <Spinner />;
  if (error) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6"><Button to="/portfolio" variant="outline">Back to portfolio</Button></div>
      </Shell>
    );
  }
  const post = data.post;
  return (
    <Shell className="py-10 sm:py-14">
      <Link to="/portfolio" className="label text-ink! hover:text-safe!">← Portfolio</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)] xl:gap-16">
        <div className="crop bg-film p-2">
          <Media post={post} player className="mx-auto max-h-[82vh] w-auto max-w-full object-contain lg:w-full" />
        </div>
        <div>
          <h1 className="text-[clamp(2.2rem,4.5vw,4.2rem)]">{post.title}</h1>
          <div className="mt-5 flex items-center gap-3">
            <Avatar src={post.author_avatar} name={post.author_name} size="md" />
            <div>
              <p className="font-semibold">{post.author_name}</p>
              <p className="label">{formatDate(post.created_at)} · {post.views} views</p>
            </div>
          </div>
          {post.caption && <p className="mt-6 text-lg whitespace-pre-wrap text-ink-2">{post.caption}</p>}
          {post.tags && <p className="label mt-5">{post.tags.split(",").map((t) => `#${t}`).join("  ")}</p>}
          <div className="mt-8 border-t-2 border-ink pt-6">
            {user ? (
              <Button to={`/posts/${post.id}`} variant="accent">Open with comments</Button>
            ) : (
              <>
                <p className="mb-4 text-ink-2">Log in to leave feedback or share your own work.</p>
                <div className="flex gap-3">
                  <Button to="/login" variant="outline">Log in</Button>
                  <Button to="/register" variant="accent">Join</Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

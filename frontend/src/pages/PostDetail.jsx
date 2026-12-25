import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import CommentSection from "../components/comments/CommentSection";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { formatDateTime, pad } from "../lib/format";
import { canDeletePost, canEditPost } from "../utils/roles";
import { VISIBILITIES } from "../utils/validators";
import { VisibilityBadge } from "../components/ui/Badge";
import Media from "../components/posts/Media";

// One frame, big, with its comments.
export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const { data, error, loading, setData } = useFetch(() => api.getPost(id), `post-${id}`);
  const [actionError, setActionError] = useState("");

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api.deletePost(post.id);
      navigate("/posts");
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleVisibility(post, visibility) {
    setActionError("");
    try {
      const res = await api.setVisibility(post.id, visibility);
      setData({ post: { ...post, visibility: res.post.visibility } });
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (loading) return <Spinner />;
  if (error) {
    return (
      <Shell className="max-w-3xl py-16">
        <Alert type="error">{error}</Alert>
        <div className="mt-6"><Button to="/posts" variant="outline">Back to frames</Button></div>
      </Shell>
    );
  }

  const post = data.post;
  return (
    <Shell className="py-10 sm:py-14">
      <Link to="/posts" className="label text-ink! hover:text-safe!">← All frames</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(24rem,1fr)] xl:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="crop bg-film p-2 pb-1.5">
            <Media post={post} player videoRef={videoRef} className="mx-auto max-h-[82vh] w-auto max-w-full object-contain lg:w-full" />
            <div className="flex justify-between px-0.5 pt-2 pb-1 font-mono text-[0.7rem] tracking-widest text-paper-3 uppercase">
              <span>▸ №{pad(post.id)}</span>
              <span>{post.media_type === "video" ? "video · " : ""}{post.category}</span>
            </div>
          </div>
        </div>

        <div>
          <h1 className="text-[clamp(2.2rem,4.5vw,4.2rem)]">{post.title}</h1>
          <div className="mt-5 flex items-center gap-3">
            <Avatar src={post.author_avatar} name={post.author_name} size="md" />
            <div>
              <p className="font-semibold">{post.author_name}</p>
              <p className="label">
                {formatDateTime(post.created_at)}
                {post.updated_at !== post.created_at && " · edited"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <VisibilityBadge visibility={post.visibility} />
            {post.project_title && <Link to={`/projects/${post.project_id}`} className="label text-ink! underline hover:text-safe!">Project · {post.project_title}</Link>}
            {post.tags && post.tags.split(",").map((t) => <span key={t} className="label text-mute">#{t}</span>)}
            <span className="label">{post.views} {post.views === 1 ? "view" : "views"}</span>
          </div>
          {post.caption && <p className="mt-6 text-lg whitespace-pre-wrap text-ink-2">{post.caption}</p>}
          {post.challenge_title && (
            <Link to={`/challenges/${post.challenge_id}`} className="label mt-5 inline-block bg-tape px-2.5 py-1 text-ink! hover:bg-safe hover:text-paper!">
              Challenge · {post.challenge_title}
            </Link>
          )}

          {(canEditPost(user, post) || canDeletePost(user, post)) && (
            <div className="mt-6 flex gap-3">
              {canEditPost(user, post) && <Button to={`/posts/${post.id}/edit`} variant="outline">Edit</Button>}
              {canDeletePost(user, post) && <Button variant="danger" onClick={() => handleDelete(post)}>Delete</Button>}
            </div>
          )}
          {(post.user_id === user.id || user.role === "admin") && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <label htmlFor="visibility" className="label">{user.role === "admin" && post.user_id !== user.id ? "Moderate visibility" : "Who can see it"}</label>
              <select
                id="visibility"
                value={post.visibility}
                onChange={(e) => handleVisibility(post, e.target.value)}
                className="border-2 border-ink bg-transparent px-2 py-1.5 text-sm focus:border-safe focus:outline-none"
              >
                {VISIBILITIES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          )}
          {actionError && <div className="mt-4"><Alert type="error">{actionError}</Alert></div>}

          <CommentSection
            postId={post.id}
            getTime={() => videoRef.current?.currentTime ?? 0}
            onSeek={(seconds) => {
              const video = videoRef.current;
              if (!video) return;
              video.currentTime = seconds;
              video.scrollIntoView({ behavior: "smooth", block: "center" });
              video.play().catch(() => {});
            }}
            isVideo={post.media_type === "video"}
            canResolve={post.user_id === user.id || user.role === "admin"}
          />
        </div>
      </div>
    </Shell>
  );
}

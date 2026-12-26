import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { VisibilityBadge } from "../ui/Badge";
import Media from "./Media";
import { formatDate, pad } from "../../lib/format";
import { canDeletePost, canEditPost } from "../../utils/roles";

// One frame in the feed. The picture keeps its own shape (no cropping).
export default function FrameCard({ post, user, onDelete }) {
  const showEdit = canEditPost(user, post);
  const showDelete = canDeletePost(user, post);

  return (
    <article className="mb-8 break-inside-avoid">
      <Link to={`/posts/${post.id}`} className="group block">
        <div className="crop bg-film p-1.5 pb-1">
          <Media post={post} className="transition-opacity duration-200 group-hover:opacity-90" />
          <div className="flex justify-between px-0.5 pt-1.5 pb-0.5 font-mono text-[0.65rem] tracking-widest text-paper-3 uppercase">
            <span>▸ №{pad(post.id)}</span>
            <span>{post.media_type === "video" ? "video · " : ""}{post.category}</span>
          </div>
        </div>
        <h3 className="mt-4 text-2xl leading-tight group-hover:text-safe">{post.title}</h3>
      </Link>

      {post.caption && <p className="mt-1.5 line-clamp-2 text-ink-2">{post.caption}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Avatar src={post.author_avatar} name={post.author_name} size="sm" />
        <span className="text-sm font-semibold">{post.author_name}</span>
        <span className="label">{formatDate(post.created_at)}</span>
        <span className="label ml-auto">{post.comment_count} {post.comment_count === 1 ? "comment" : "comments"}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <VisibilityBadge visibility={post.visibility} />
        {post.project_title && (
          <Link to={`/projects/${post.project_id}`} className="label bg-paper-3 px-2 py-0.5 text-[0.65rem]! text-ink! hover:bg-ink hover:text-paper!">
            Project · {post.project_title}
          </Link>
        )}
        {post.tags && post.tags.split(",").map((t) => <span key={t} className="label text-mute">#{t}</span>)}
      </div>
      {post.challenge_title && (
        <Link to={`/challenges/${post.challenge_id}`} className="label mt-2 inline-block bg-tape px-2 py-0.5 text-ink! hover:bg-safe hover:text-paper!">
          Challenge · {post.challenge_title}
        </Link>
      )}

      {(showEdit || showDelete) && (
        <div className="mt-3 flex gap-2">
          {showEdit && (
            <Button to={`/posts/${post.id}/edit`} variant="outline" className="px-3! py-1.5! text-[0.68rem]!">
              Edit
            </Button>
          )}
          {showDelete && (
            <Button variant="danger" className="px-3! py-1.5! text-[0.68rem]!" onClick={() => onDelete(post)}>
              Delete
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

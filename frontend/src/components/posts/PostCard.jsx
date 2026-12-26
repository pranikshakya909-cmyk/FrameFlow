import Button from "../ui/Button";
import { canDeletePost, canEditPost } from "../../utils/roles";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function PostCard({ post, user, onDelete }) {
  const showEdit = canEditPost(user, post);
  const showDelete = canDeletePost(user, post);
  const edited = post.updated_at !== post.created_at;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-ink-700 bg-ink-900">
      {post.image_url ? (
        <div className="h-48 w-full bg-ink-800">
          <img
            src={post.image_url}
            alt={post.title}
            loading="lazy"
            className="h-48 w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center bg-ink-800 text-sm text-ink-400">
          No image
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="w-fit rounded-full bg-gold-400/15 px-2.5 py-0.5 text-xs font-semibold text-gold-400 capitalize">
          {post.category}
        </span>
        <h3 className="text-lg font-semibold text-paper-100">{post.title}</h3>
        {post.caption && <p className="text-sm text-paper-300">{post.caption}</p>}
        <p className="mt-auto pt-2 text-xs text-ink-400">
          by {post.author_name} · {formatDate(post.created_at)}
          {edited && " (edited)"}
        </p>
        {(showEdit || showDelete) && (
          <div className="flex gap-2 pt-2">
            {showEdit && (
              <Button to={`/posts/${post.id}/edit`} variant="outline" className="px-3! py-1.5! text-xs!">
                Edit
              </Button>
            )}
            {showDelete && (
              <Button
                type="button"
                variant="outline"
                className="px-3! py-1.5! text-xs! hover:border-danger hover:text-danger"
                onClick={() => onDelete(post)}
              >
                Delete
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

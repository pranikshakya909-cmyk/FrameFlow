import { useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import FrameGrid from "../components/posts/FrameGrid";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../lib/useFetch";
import { CATEGORIES } from "../utils/validators";

const TABS = ["all", ...CATEGORIES];

// READ (all frames) and DELETE (from the cards)
export default function Posts() {
  const { user } = useAuth();
  const { data, error, loading, setData } = useFetch(() => api.listPosts(), "posts");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [mineOnly, setMineOnly] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const posts = useMemo(() => data?.posts ?? [], [data]);

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setActionError("");
    setNotice("");
    try {
      await api.deletePost(post.id);
      setData((current) => ({ posts: current.posts.filter((p) => p.id !== post.id) }));
      setNotice("Frame deleted.");
    } catch (err) {
      setActionError(err.message);
    }
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!mineOnly || p.user_id === user.id) &&
        (!term || p.title.toLowerCase().includes(term) || p.caption.toLowerCase().includes(term) || p.author_name.toLowerCase().includes(term)),
    );
  }, [posts, category, search, mineOnly, user.id]);

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader
        kicker={`${posts.length} ${posts.length === 1 ? "frame" : "frames"} in your library`}
        title="Frames"
        actions={<Button to="/posts/new" variant="accent">+ Upload work</Button>}
      >
        Pictures and film stills shared by the community.
      </PageHeader>

      <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div role="tablist" aria-label="Category" className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={category === tab}
              onClick={() => setCategory(tab)}
              className={`label cursor-pointer border-2 border-ink px-3 py-1.5 transition-colors ${
                category === tab ? "bg-ink text-paper!" : "text-ink! hover:bg-tape"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <label className="flex min-w-56 flex-1 flex-col gap-1 sm:max-w-sm">
          <span className="label">Search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Title, caption or photographer"
            className="border-0 border-b-2 border-ink bg-transparent py-2 placeholder:text-mute/70 focus:border-safe focus:outline-none"
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 pb-2">
          <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} className="h-5 w-5 cursor-pointer accent-safe" />
          <span className="label text-ink!">Only my frames</span>
        </label>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {error && <Alert type="error">{error}</Alert>}
        {actionError && <Alert type="error">{actionError}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}
      </div>

      <div className="mt-10">
        {loading ? (
          <Spinner />
        ) : visible.length === 0 ? (
          <div className="border-2 border-dashed border-ink px-6 py-20 text-center">
            <p className="font-display text-3xl font-bold">
              {posts.length === 0 ? "The wall is empty." : "Nothing matches that."}
            </p>
            <p className="mt-2 text-ink-2">
              {posts.length === 0 ? "Be the first to upload a frame." : "Try another category or search word."}
            </p>
          </div>
        ) : (
          <FrameGrid posts={visible} user={user} onDelete={handleDelete} />
        )}
      </div>
    </Shell>
  );
}

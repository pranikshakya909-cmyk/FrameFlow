import { useEffect, useMemo, useState } from "react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";
import Select from "../components/ui/Select";
import PostCard from "../components/posts/PostCard";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { CATEGORIES } from "../utils/validators";

export default function Posts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  // READ: load every post when the page opens
  useEffect(() => {
    api
      .listPosts()
      .then((data) => setPosts(data.posts))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // DELETE: ask first, then remove it from the list
  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await api.deletePost(post.id);
      setPosts((current) => current.filter((p) => p.id !== post.id));
      setNotice("Post deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!term || p.title.toLowerCase().includes(term) || p.caption.toLowerCase().includes(term)),
    );
  }, [posts, category, search]);

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-gold-400 uppercase">Community</p>
          <h1 className="mt-2 text-4xl font-semibold text-paper-100">Frames</h1>
          <p className="mt-2 text-paper-300">Photos and films shared by the Frameflow community.</p>
        </div>
        <Button to="/posts/new">+ Share a frame</Button>
      </div>

      <div className="mt-8 flex flex-wrap items-end gap-4">
        <div className="w-full sm:w-72">
          <label htmlFor="search" className="mb-1.5 block text-sm font-medium text-paper-100">
            Search
          </label>
          <input
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or caption"
            className="w-full rounded-lg border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-sm text-paper-100 placeholder:text-ink-400 focus:border-gold-400 focus:outline-none"
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            id="categoryFilter"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success">{notice}</Alert>}
      </div>

      {loading ? (
        <Spinner />
      ) : visible.length === 0 ? (
        <p className="mt-12 text-center text-paper-300">
          {posts.length === 0 ? "No frames yet. Be the first to share one!" : "No frames match your search."}
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <PostCard key={post.id} post={post} user={user} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </Container>
  );
}

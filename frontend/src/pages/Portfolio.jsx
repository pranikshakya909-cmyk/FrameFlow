import { useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import Media from "../components/posts/Media";
import Shell from "../components/layout/Shell";
import { api } from "../api/client";
import { useFetch } from "../lib/useFetch";
import { pad } from "../lib/format";

// The public portfolio. Anyone can open it without an account. Only frames set to Public appear.
export default function Portfolio() {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const { data, error, loading } = useFetch(() => api.publicPortfolio({ q, tag }), `public-${q}-${tag}`);
  const posts = data?.posts ?? [];
  const tags = data?.tags ?? [];

  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="Showcase" title="Portfolio">
        Finished work from creators on Frameflow. Open to everyone, no account needed.
      </PageHeader>

      <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-5">
        <div className="min-w-64 flex-1">
          <label htmlFor="pq" className="label text-ink-2!">Search</label>
          <input
            id="pq"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title, caption or tag"
            className="mt-1 w-full border-b-2 border-ink bg-transparent py-2 placeholder:text-mute/70 focus:border-safe focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by tag">
          <button type="button" role="tab" aria-selected={tag === ""} onClick={() => setTag("")} className={`label cursor-pointer border-2 border-ink px-3 py-1.5 ${tag === "" ? "bg-ink text-paper!" : "text-ink!"}`}>All</button>
          {tags.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tag === t} onClick={() => setTag(t)} className={`label cursor-pointer border-2 border-ink px-3 py-1.5 ${tag === t ? "bg-ink text-paper!" : "text-ink!"}`}>#{t}</button>
          ))}
        </div>
      </div>

      {loading && <Spinner />}
      {error && <div className="mt-8"><Alert type="error">{error}</Alert></div>}
      {!loading && posts.length === 0 && <p className="mt-10 text-lg text-ink-2">No public work matches that yet.</p>}

      <div className="mt-10 [column-gap:2rem] [column-width:19rem] 2xl:[column-width:22rem]">
        {posts.map((post) => (
          <article key={post.id} className="mb-8 break-inside-avoid">
            <Link to={`/portfolio/${post.id}`} className="group block">
              <div className="crop bg-film p-1.5 pb-1">
                <Media post={post} className="transition-opacity group-hover:opacity-90" />
                <div className="flex justify-between px-0.5 pt-1.5 pb-0.5 font-mono text-[0.65rem] tracking-widest text-paper-3 uppercase">
                  <span>▸ №{pad(post.id)}</span>
                  <span>{post.views} views</span>
                </div>
              </div>
              <h3 className="mt-4 text-2xl leading-tight group-hover:text-safe">{post.title}</h3>
            </Link>
            <div className="mt-2 flex items-center gap-3">
              <Avatar src={post.author_avatar} name={post.author_name} size="sm" />
              <span className="text-sm font-semibold">{post.author_name}</span>
              {post.tags && <span className="label ml-auto truncate text-mute">{post.tags.split(",").map((t) => `#${t}`).join(" ")}</span>}
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

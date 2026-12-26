import FrameCard from "./FrameCard";

// Masonry columns: the number of columns grows with the screen width.
export default function FrameGrid({ posts, user, onDelete }) {
  return (
    <div className="[column-gap:2rem] [column-width:19rem] 2xl:[column-width:22rem]">
      {posts.map((post) => (
        <FrameCard key={post.id} post={post} user={user} onDelete={onDelete} />
      ))}
    </div>
  );
}

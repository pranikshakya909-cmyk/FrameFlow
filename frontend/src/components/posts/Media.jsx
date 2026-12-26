// Shows a frame's picture or its video. Used by the cards (small, silent) and by the
// detail page (full player with controls).
export default function Media({ post, player = false, videoRef, onTime, className = "" }) {
  if (!post.image_url) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center bg-paper-3 font-mono text-xs tracking-widest text-ink-2">
        NO MEDIA
      </div>
    );
  }
  if (post.media_type === "video") {
    return (
      <div className="relative">
        <video
          ref={videoRef}
          src={post.image_url}
          controls={player}
          muted={!player}
          playsInline
          preload="metadata"
          onTimeUpdate={onTime}
          className={`block h-auto w-full bg-film ${className}`}
        />
        {!player && (
          <span className="label pointer-events-none absolute right-2 bottom-2 bg-ink px-2 py-0.5 text-[0.62rem]! text-paper!">
            ▶ Video
          </span>
        )}
      </div>
    );
  }
  return <img src={post.image_url} alt={post.title} loading="lazy" className={`block h-auto w-full ${className}`} />;
}

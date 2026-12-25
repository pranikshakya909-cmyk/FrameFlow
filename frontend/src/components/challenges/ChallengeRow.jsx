import { Link } from "react-router-dom";
import { art } from "../../assets/art";
import { daysLeft, pad } from "../../lib/format";
import Button from "../ui/Button";

const fallbacks = [art.bokeh, art.dunes, art.pines, art.nightCity, art.harbor, art.longRoad];

// One challenge as a wide row: number, title, deadline and cover.
export default function ChallengeRow({ challenge, index, isAdmin, onDelete }) {
  const left = daysLeft(challenge.deadline);
  const status =
    left === null ? "Open all year" : left < 0 ? "Closed" : left === 0 ? "Last day" : `${left} days left`;
  const cover = challenge.cover_url || fallbacks[index % fallbacks.length];

  return (
    <article className="grid items-center gap-x-8 gap-y-4 border-b-2 border-ink py-8 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,22rem)] lg:grid-cols-[8rem_minmax(0,1fr)_minmax(0,28rem)]">
      <span className="font-display text-6xl leading-none font-extrabold text-safe lg:text-7xl">{pad(index + 1)}</span>
      <div>
        <Link to={`/challenges/${challenge.id}`} className="group">
          <h3 className="text-3xl group-hover:text-safe sm:text-4xl lg:text-5xl">{challenge.title}</h3>
        </Link>
        {challenge.description && <p className="mt-3 line-clamp-2 max-w-2xl text-lg text-ink-2">{challenge.description}</p>}
        <p className="label mt-4 flex flex-wrap gap-x-5 gap-y-1">
          <span className={left !== null && left < 0 ? "text-bad!" : "text-ink!"}>{status}</span>
          {challenge.deadline && <span>Deadline {challenge.deadline}</span>}
          <span>{challenge.frame_count} {challenge.frame_count === 1 ? "frame" : "frames"}</span>
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button to={`/challenges/${challenge.id}`} variant="outline" className="px-3! py-1.5! text-[0.7rem]!">Open</Button>
          {isAdmin && (
            <>
              <Button to={`/admin/challenges/${challenge.id}/edit`} variant="outline" className="px-3! py-1.5! text-[0.7rem]!">Edit</Button>
              <Button variant="danger" className="px-3! py-1.5! text-[0.7rem]!" onClick={() => onDelete(challenge)}>Delete</Button>
            </>
          )}
        </div>
      </div>
      <Link to={`/challenges/${challenge.id}`} className="crop block bg-film p-1.5" tabIndex={-1} aria-hidden="true">
        <img src={cover} alt="" className="aspect-[16/10] w-full object-cover" />
      </Link>
    </article>
  );
}

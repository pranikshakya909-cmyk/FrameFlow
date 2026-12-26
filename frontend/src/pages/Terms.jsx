import Shell from "../components/layout/Shell";
import PageHeader from "../components/ui/PageHeader";

const sections = [
  {
    title: "Your account",
    text: "You must give a real name and an email address you can read. Keep your password private. Every new member must add a profile picture, so people know who they are talking to. Admin accounts may skip it.",
  },
  {
    title: "What you upload",
    text: "You keep the rights to every picture you upload. By uploading, you let Frameflow show it to other logged-in members. Only upload work that is yours, or that you have permission to share.",
  },
  {
    title: "Be a good neighbour",
    text: "Keep comments honest and kind. No harassment, no hate, no spam, and nothing that breaks the law. Admins can delete frames and comments that break these rules.",
  },
  {
    title: "Files and limits",
    text: "Pictures must be JPG, PNG, GIF or WEBP and no larger than 5 MB. We check the file itself, not just its name. Files that are not real images are rejected.",
  },
  {
    title: "Roles",
    text: "Members can share and edit their own frames. Mentors can also edit any frame to help with captions. Admins can remove any frame or comment, manage challenges, change roles and remove accounts.",
  },
  {
    title: "Leaving",
    text: "If an admin removes your account, your frames, comments and pictures are deleted with it. This is a course project, so do not upload anything you would not want to lose.",
  },
];

export default function Terms() {
  return (
    <Shell className="py-12 sm:py-16">
      <PageHeader kicker="House rules" title="Terms and Conditions">
        The short version of how Frameflow works. Last updated December 2026.
      </PageHeader>
      <ol className="divide-y-2 divide-ink border-b-2 border-ink">
        {sections.map((section, i) => (
          <li key={section.title} className="grid gap-x-10 gap-y-2 py-8 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1.6fr)]">
            <span className="font-display text-5xl leading-none font-extrabold text-safe">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="text-3xl">{section.title}</h2>
            <p className="max-w-2xl text-lg text-ink-2">{section.text}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

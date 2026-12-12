import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Accepting these terms",
    body: [
      "By creating an account or using Frameflow you agree to these Terms and Conditions. If you do not agree, please do not use the site.",
      "Frameflow is a student project built for a web development course. It is provided as it is, without any promise that it will always be available.",
    ],
  },
  {
    title: "2. Your account",
    body: [
      "You need to give a real name and a working email address when you register. You are responsible for keeping your password private and for everything that happens under your account.",
      "Passwords are stored in a hashed form, never as plain text. Please tell us if you think someone else has used your account.",
    ],
  },
  {
    title: "3. Content you share",
    body: [
      "You keep the rights to the frames, text and comments you post. By posting them you allow Frameflow to display them to other users on the site.",
      "Only share pictures that you took yourself or that you have permission to use.",
    ],
  },
  {
    title: "4. Respectful use",
    body: [
      "Be kind when you give feedback. Do not post content that is hateful, harassing, illegal or that shows other people without their permission.",
      "Do not try to break the site, access other people's accounts or send spam.",
    ],
  },
  {
    title: "5. Your information",
    body: [
      "We keep the details you give us (your name, email and the date you joined) only to run your account and show it back to you on your dashboard. We do not sell your information.",
    ],
  },
  {
    title: "6. Ending your account",
    body: [
      "You can stop using Frameflow at any time. We may suspend an account that breaks these terms.",
    ],
  },
  {
    title: "7. Changes to these terms",
    body: [
      "We may update these terms from time to time. When we do, the date at the top of this page will change. Using Frameflow after an update means you accept the new terms.",
    ],
  },
];

export default function Terms() {
  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <p className="text-sm font-medium tracking-wide text-gold-400 uppercase">Legal</p>
      <h1 className="mt-2 text-4xl font-semibold text-paper-100 sm:text-5xl">
        Terms and Conditions
      </h1>
      <p className="mt-3 text-sm text-ink-400">Last updated: December 2026</p>

      <div className="mt-10 flex flex-col gap-9">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl font-semibold text-paper-100">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-paper-300">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="mt-14 flex flex-wrap gap-3 border-t border-ink-700 pt-8">
        <Button to="/register">Create an account</Button>
        <Button to="/" variant="outline">
          Back to home
        </Button>
      </div>
    </Container>
  );
}

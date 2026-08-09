import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Camera, ClipboardList, MapPin, Sparkles, Wrench } from "lucide-react";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusFix — Report & Track Campus Issues" },
      {
        name: "description",
        content:
          "CampusFix lets students report broken lights, leaks, damaged desks and unsafe areas, and helps campus admins triage every issue with AI classification.",
      },
      { property: "og:title", content: "CampusFix — Report & Track Campus Issues" },
      {
        property: "og:description",
        content: "AI-assisted campus issue reporting and maintenance tracking for students and administrators.",
      },
    ],
  }),
  component: Landing,
});

const steps = [
  {
    icon: ClipboardList,
    title: "Describe the problem",
    body: "Write it the way you'd tell a friend. No forms full of jargon, no ticket codes to memorise.",
  },
  {
    icon: Sparkles,
    title: "AI structures the report",
    body: "CampusFix extracts a short title, category, priority and a recommended action for maintenance staff.",
  },
  {
    icon: BarChart3,
    title: "Track it to resolved",
    body: "Follow your report through Reported, Assigned, In Progress and Resolved with a full timeline.",
  },
];

function Landing() {
  return (
    <PageShell>
      <section className="bg-hero-grid border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-info-soft px-3 py-1 text-xs font-semibold text-info">
            <Sparkles className="h-3.5 w-3.5" /> AI-assisted triage
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
            Broken fan? Water leak? Report it in 30 seconds.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            CampusFix turns informal student complaints into structured, prioritised maintenance tickets — so campus
            management always knows what to fix first.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/report">
                Report an issue <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/admin">View admin dashboard</Link>
            </Button>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-4 sm:max-w-2xl sm:grid-cols-4">
            {[
              ["8", "categories auto-detected"],
              ["4", "priority levels"],
              ["4", "status stages"],
              ["30s", "to file a report"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-border bg-card p-3 shadow-card">
                <dt className="text-2xl font-bold text-foreground">{v}</dt>
                <dd className="mt-0.5 text-xs text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold tracking-tight">How CampusFix works</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Three steps for students, one clear queue for administrators.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <article key={s.title} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-mono text-muted-foreground">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Wrench className="h-4 w-4 text-primary" /> For students
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Pick a Location and optionally add a Specific Location
              </li>
              <li className="flex gap-2">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Attach an optional photo as evidence
              </li>
              <li className="flex gap-2">
                <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> See every report you filed and its
                live status
              </li>
            </ul>
            <Button asChild className="mt-5" variant="secondary">
              <Link to="/dashboard">Open student dashboard</Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <BarChart3 className="h-4 w-4 text-primary" /> For administrators
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Total, open, high-priority and resolved counts at a glance</li>
              <li>Filter the queue by category, priority and status</li>
              <li>Advance any ticket through the maintenance workflow</li>
            </ul>
            <Button asChild className="mt-5" variant="secondary">
              <Link to="/admin">Open admin dashboard</Link>
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

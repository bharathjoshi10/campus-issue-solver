import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, ClipboardList, Loader2, Plus } from "lucide-react";
import { EmptyState, IssueCard, StatCard } from "@/components/campusfix/IssueBits";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";
import { useStudentName, useIssues } from "@/lib/campusfix/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard | CampusFix" },
      {
        name: "description",
        content: "See campus-wide issue activity, your own reports and what maintenance is working on right now.",
      },
      { property: "og:title", content: "Student Dashboard | CampusFix" },
      { property: "og:description", content: "Campus issue activity and your report status in one place." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const issues = useIssues();
  const studentName = useStudentName();
  const mine = studentName ? issues.filter((i) => i.reporter === studentName) : [];
  const open = issues.filter((i) => i.status !== "Resolved");
  const highPriority = open.filter((i) => i.priority === "High" || i.priority === "Critical");
  const resolved = issues.filter((i) => i.status === "Resolved");

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Student dashboard</p>
            <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
              {studentName ? `Hi, ${studentName}` : "Student dashboard"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Here's what's happening around campus today.</p>
          </div>
          <Button asChild>
            <Link to="/report">
              <Plus className="mr-1 h-4 w-4" /> New report
            </Link>
          </Button>
        </header>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total issues" value={issues.length} icon={<ClipboardList className="h-4 w-4" />} />
          <StatCard
            label="Open"
            value={open.length}
            tone="warning"
            hint="Not yet resolved"
            icon={<Loader2 className="h-4 w-4" />}
          />
          <StatCard
            label="High priority"
            value={highPriority.length}
            tone="danger"
            hint="High + critical"
            icon={<AlertTriangle className="h-4 w-4" />}
          />
          <StatCard
            label="Resolved"
            value={resolved.length}
            tone="success"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
        </div>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Your recent reports</h2>
            <Link to="/my-reports" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-3">
            {mine.length === 0 ? (
              <EmptyState
                title="You haven't reported anything yet"
                description="Spotted a broken fan, a leak or an unsafe corridor? File it and campus maintenance will pick it up."
                action={
                  <Button asChild>
                    <Link to="/report">Report an issue</Link>
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {mine.slice(0, 4).map((i) => (
                  <IssueCard key={i.id} issue={i} />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Campus activity</h2>
          <p className="mt-1 text-sm text-muted-foreground">Latest issues reported by students across campus.</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {issues.slice(0, 6).map((i) => (
              <IssueCard key={i.id} issue={i} />
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

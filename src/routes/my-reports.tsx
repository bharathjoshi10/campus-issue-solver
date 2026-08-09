import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, IssueCard } from "@/components/campusfix/IssueBits";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";
import { useIssues, useStudentName } from "@/lib/campusfix/store";
import { STATUSES } from "@/lib/campusfix/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/my-reports")({
  head: () => ({
    meta: [
      { title: "My Reports | CampusFix" },
      { name: "description", content: "Track every campus issue you have reported and its current repair status." },
      { property: "og:title", content: "My Reports | CampusFix" },
      { property: "og:description", content: "Your submitted campus issues and their live status." },
    ],
  }),
  component: MyReports,
});

function MyReports() {
  const issues = useIssues();
  const studentName = useStudentName();
  const [filter, setFilter] = useState<"All" | (typeof STATUSES)[number]>("All");

  const mine = useMemo(
    () => (studentName ? issues.filter((i) => i.reporter === studentName) : []),
    [issues, studentName],
  );
  const shown = filter === "All" ? mine : mine.filter((i) => i.status === filter);

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">My reports</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {studentName
                ? `${mine.length} report${mine.length === 1 ? "" : "s"} filed as ${studentName}`
                : "Enter your name when filing a report to see your submissions here."}
            </p>
          </div>
          <Button asChild>
            <Link to="/report">
              <Plus className="mr-1 h-4 w-4" /> New report
            </Link>
          </Button>
        </header>

        <div className="mt-6 flex flex-wrap gap-2">
          {(["All", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={cn(
                "rounded-full border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent",
                filter === s && "border-primary/30 bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {s}
              <span className="ml-1.5 text-xs opacity-75">
                {s === "All" ? mine.length : mine.filter((i) => i.status === s).length}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5">
          {shown.length === 0 ? (
            <EmptyState
              title={!studentName ? "No student name saved yet" : mine.length === 0 ? "No reports yet" : `No ${filter.toLowerCase()} reports`}
              description={
                !studentName
                  ? "File a report with your name and it will appear here automatically."
                  : mine.length === 0
                    ? "Your submitted issues will appear here with their live status and full repair timeline."
                    : "Try a different status filter to see your other reports."
              }
              action={
                !studentName || mine.length === 0 ? (
                  <Button asChild>
                    <Link to="/report">
                      <ClipboardList className="mr-1 h-4 w-4" /> Report an issue
                    </Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {shown.map((i) => (
                <IssueCard key={i.id} issue={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}

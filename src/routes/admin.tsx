import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, ClipboardList, Timer } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState, IssueCard, StatCard } from "@/components/campusfix/IssueBits";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";
import { resetDemoData, useIssues } from "@/lib/campusfix/store";
import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/campusfix/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | CampusFix" },
      {
        name: "description",
        content:
          "Campus administrators can triage every reported issue, filter by category, priority and status, and move tickets to resolved.",
      },
      { property: "og:title", content: "Admin Dashboard | CampusFix" },
      { property: "og:description", content: "Triage and resolve campus maintenance issues from one queue." },
    ],
  }),
  component: AdminDashboard,
});

function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {["All", ...options].map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={cn(
              "rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent",
              value === o && "border-primary/30 bg-primary text-primary-foreground hover:bg-primary",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const issues = useIssues();
  const [category, setCategory] = useState("All");
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("All");

  const filtered = useMemo(
    () =>
      issues.filter(
        (i) =>
          (category === "All" || i.category === category) &&
          (priority === "All" || i.priority === priority) &&
          (status === "All" || i.status === status),
      ),
    [issues, category, priority, status],
  );

  const open = issues.filter((i) => i.status !== "Resolved");
  const high = open.filter((i) => i.priority === "High" || i.priority === "Critical");
  const inProgress = issues.filter((i) => i.status === "In Progress" || i.status === "Assigned");
  const resolved = issues.filter((i) => i.status === "Resolved");
  const hasFilters = category !== "All" || priority !== "All" || status !== "All";

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <header className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Administration</p>
          <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">Maintenance queue</h1>
          <p className="mt-1 text-sm text-muted-foreground">Triage, assign and resolve reported campus issues.</p>
        </header>


        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total issues"
            value={issues.length}
            hint={`${open.length} still open`}
            icon={<ClipboardList className="h-4 w-4" />}
          />
          <StatCard
            label="High priority"
            value={high.length}
            tone="danger"
            hint="High + critical, unresolved"
            icon={<AlertTriangle className="h-4 w-4" />}
          />
          <StatCard
            label="Being worked on"
            value={inProgress.length}
            tone="warning"
            hint="Assigned or in progress"
            icon={<Timer className="h-4 w-4" />}
          />
          <StatCard
            label="Resolved"
            value={resolved.length}
            tone="success"
            hint={`${issues.length ? Math.round((resolved.length / issues.length) * 100) : 0}% resolution rate`}
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-card p-4 shadow-card">
          <div className="grid gap-4 md:grid-cols-3">
            <FilterRow label="Category" options={CATEGORIES} value={category} onChange={setCategory} />
            <FilterRow label="Priority" options={PRIORITIES} value={priority} onChange={setPriority} />
            <FilterRow label="Status" options={STATUSES} value={status} onChange={setStatus} />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setPriority("All");
                setStatus("All");
              }}
              className="mt-4 text-xs font-medium text-primary hover:underline"
            >
              Clear all filters
            </button>
          )}
        </section>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {filtered.length} issue{filtered.length === 1 ? "" : "s"}
          </h2>
          <p className="text-xs text-muted-foreground">Open an issue to update its status</p>
        </div>

        <div className="mt-3">
          {filtered.length === 0 ? (
            <EmptyState
              title="Nothing matches these filters"
              description="Adjust or clear the filters above to see more of the maintenance queue."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((i) => (
                <IssueCard key={i.id} issue={i} />
              ))}
            </div>
          )}
        </div>

        {import.meta.env.DEV && (
          <div className="mt-10 rounded-xl border border-dashed border-border p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Developer tools (dev build only)
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                resetDemoData();
                toast.success("Demo data reset");
              }}
            >
              Reset demo data
            </Button>
          </div>
        )}
      </div>

    </PageShell>
  );
}

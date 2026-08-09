import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, MapPin, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  CategoryBadge,
  EmptyState,
  formatDate,
  PriorityBadge,
  StatusBadge,
} from "@/components/campusfix/IssueBits";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";
import { updateStatus, useIssues } from "@/lib/campusfix/store";
import { STATUSES, formatIssueLocation, type Status } from "@/lib/campusfix/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/issues/$issueId")({
  head: () => ({
    meta: [
      { title: "Issue Details | CampusFix" },
      {
        name: "description",
        content: "Full details of a reported campus issue: category, priority, location, photo and repair timeline.",
      },
      { property: "og:title", content: "Issue Details | CampusFix" },
      { property: "og:description", content: "Category, priority, location and repair timeline for a campus issue." },
    ],
  }),
  component: IssueDetails,
});

function IssueDetails() {
  const { issueId } = useParams({ from: "/issues/$issueId" });
  const issues = useIssues();
  const [pending, setPending] = useState<Status | null>(null);
  const issue = issues.find((i) => i.id === issueId);

  if (!issue) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Issue not found"
            description={`No report exists with the id ${issueId}. It may have been removed or the link is incorrect.`}
            action={
              <Button asChild>
                <Link to="/admin">Back to the queue</Link>
              </Button>
            }
          />
        </div>
      </PageShell>
    );
  }

  const currentIndex = STATUSES.indexOf(issue.status);

  async function change(next: Status) {
    setPending(next);
    await new Promise((r) => setTimeout(r, 450));
    updateStatus(issueId, next, `Status changed to ${next} by admin`);
    setPending(null);
    toast.success(`${issueId} marked as ${next}`);
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to queue
        </Link>

        <header className="mt-4">
          <p className="text-xs font-mono text-muted-foreground">{issue.id}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{issue.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
            <CategoryBadge category={issue.category} />
          </div>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h2 className="text-sm font-semibold">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {issue.description}
              </p>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Location</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">
                      {formatIssueLocation(issue.location, issue.specificLocation)}
                    </span>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Reported by</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                    <User className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{issue.reporter}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Reported at</dt>
                  <dd className="mt-1 text-sm font-medium">{formatDate(issue.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Last update</dt>
                  <dd className="mt-1 text-sm font-medium">{formatDate(issue.updatedAt)}</dd>
                </div>
              </dl>
            </section>

            {issue.photo ? (
              <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                <h2 className="border-b border-border p-4 text-sm font-semibold">Photo evidence</h2>
                <img src={issue.photo} alt={`Photo attached to issue ${issue.id}`} className="w-full object-cover" />
              </section>
            ) : null}

            <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" /> AI recommended action
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{issue.recommendedAction}</p>
            </section>
          </div>

          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h2 className="text-sm font-semibold">Update status</h2>
              <p className="mt-1 text-xs text-muted-foreground">Admin action — moves the ticket through the workflow.</p>
              <div className="mt-4 space-y-2">
                {STATUSES.map((s) => (
                  <Button
                    key={s}
                    variant={s === issue.status ? "default" : "outline"}
                    className="w-full justify-between"
                    disabled={pending !== null || s === issue.status}
                    onClick={() => void change(s)}
                  >
                    <span>{s}</span>
                    {pending === s ? (
                      <span className="text-xs">Saving…</span>
                    ) : s === issue.status ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : null}
                  </Button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h2 className="text-sm font-semibold">Timeline</h2>
              <ol className="mt-4 space-y-4">
                {issue.timeline.map((t, i) => (
                  <li key={`${t.status}-${i}`} className="relative pl-6">
                    <span
                      className={cn(
                        "absolute left-0 top-1 h-3 w-3 rounded-full border-2 border-card",
                        STATUSES.indexOf(t.status) <= currentIndex ? "bg-primary" : "bg-muted",
                      )}
                    />
                    {i < issue.timeline.length - 1 && (
                      <span className="absolute left-[5px] top-4 h-full w-0.5 bg-border" />
                    )}
                    <p className="text-sm font-semibold">{t.status}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(t.at)}</p>
                    {t.note ? <p className="mt-1 text-xs text-muted-foreground">{t.note}</p> : null}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

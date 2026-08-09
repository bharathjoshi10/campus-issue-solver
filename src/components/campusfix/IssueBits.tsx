import { Link } from "@tanstack/react-router";
import { CalendarClock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatIssueLocation, type Issue, Priority, Status } from "@/lib/campusfix/types";

const priorityStyles: Record<Priority, string> = {
  Low: "bg-muted text-muted-foreground border-border",
  Medium: "bg-info-soft text-info border-info/25",
  High: "bg-warning-soft text-warning border-warning/25",
  Critical: "bg-danger-soft text-danger border-danger/30",
};

const statusStyles: Record<Status, string> = {
  Reported: "bg-muted text-muted-foreground border-border",
  Assigned: "bg-info-soft text-info border-info/25",
  "In Progress": "bg-warning-soft text-warning border-warning/25",
  Resolved: "bg-success-soft text-success border-success/25",
};

const base =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cn(base, priorityStyles[priority])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {priority}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn(base, statusStyles[status])}>{status}</span>;
}

export function CategoryBadge({ category }: { category: string }) {
  return <span className={cn(base, "border-border bg-secondary text-secondary-foreground")}>{category}</span>;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function IssueCard({ issue }: { issue: Issue }) {
  return (
    <Link
      to="/issues/$issueId"
      params={{ issueId: issue.id }}
      className="block rounded-2xl border border-border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-muted-foreground">{issue.id}</p>
          <h3 className="mt-0.5 line-clamp-2 text-base font-semibold text-foreground">{issue.title}</h3>
        </div>
        <StatusBadge status={issue.status} />
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{issue.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PriorityBadge priority={issue.priority} />
        <CategoryBadge category={issue.category} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{formatIssueLocation(issue.location, issue.specificLocation)}</span>
        </span>
        <span className="flex items-center gap-1">
          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
          {formatDate(issue.createdAt)}
        </span>
      </div>
    </Link>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon: React.ReactNode;
  tone?: "default" | "warning" | "success" | "danger";
}) {
  const tones = {
    default: "bg-info-soft text-info",
    warning: "bg-warning-soft text-warning",
    success: "bg-success-soft text-success",
    danger: "bg-danger-soft text-danger",
  } as const;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", tones[tone])}>{icon}</span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

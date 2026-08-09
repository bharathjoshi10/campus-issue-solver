import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Loader2,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { CategoryBadge, PriorityBadge } from "@/components/campusfix/IssueBits";
import { PageShell } from "@/components/campusfix/SiteNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { analyzeIssue } from "@/lib/campusfix/mockAi";
import { addIssue, setStudentName } from "@/lib/campusfix/store";
import {
  CAMPUS_LOCATIONS,
  CATEGORIES,
  formatIssueLocation,
  PRIORITIES,
  type CampusLocation,
  type Category,
  type Priority,
} from "@/lib/campusfix/types";
import { cn, formatPersonName } from "@/lib/utils";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report a Campus Issue | CampusFix" },
      {
        name: "description",
        content:
          "Describe a campus problem, pick the location and add a photo. CampusFix classifies category and priority automatically.",
      },
      { property: "og:title", content: "Report a Campus Issue | CampusFix" },
      { property: "og:description", content: "Submit a campus maintenance issue in under a minute." },
    ],
  }),
  component: ReportPage,
});

type Analysis = ReturnType<typeof analyzeIssue>;

const EXAMPLES = [
  "The tube light in Block B Room 204 has been flickering all week and half the room is dark during evening lectures.",
  "Water is leaking from the pipe under the library washbasin and the floor is slippery.",
  "Garbage bins behind the canteen are overflowing and there is a bad smell.",
];

async function downscale(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function ReportPage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [studentName, setStudentNameField] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<CampusLocation | "">("");
  const [specificLocation, setSpecificLocation] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [category, setCategory] = useState<Category>("Other");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [title, setTitle] = useState("");

  const displayLocation = location ? formatIssueLocation(location, specificLocation) : "";

  async function handleAnalyze() {
    setError(null);
    if (!studentName.trim()) {
      setError("Please enter your name so maintenance can follow up if needed.");
      return;
    }
    if (description.trim().length < 15) {
      setError("Please describe the problem in at least 15 characters so it can be classified correctly.");
      return;
    }
    if (!location) {
      setError("Please select a Location.");
      return;
    }
    setAnalyzing(true);
    setAnalysis(null);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const result = analyzeIssue(description, displayLocation);
      setAnalysis(result);
      setCategory(result.category);
      setPriority(result.priority);
      setTitle(result.title);
    } catch {
      setError("The analysis service could not be reached. You can still submit and set the details manually.");
      setAnalysis(null);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Only image files can be attached.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("That photo is larger than 8 MB. Please choose a smaller image.");
      return;
    }
    try {
      setPhoto(await downscale(file));
      setError(null);
    } catch {
      setError("That photo could not be processed. Try another image.");
    }
  }

  async function handleSubmit() {
    setError(null);
    if (!studentName.trim()) {
      setError("Please enter your name before submitting.");
      return;
    }
    if (description.trim().length < 15 || !location) {
      setError("Add your name, a description and a Location before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const fallback = analysis ?? analyzeIssue(description, displayLocation);
      const formattedName = formatPersonName(studentName);
      setStudentNameField(formattedName);
      setStudentName(formattedName);
      const trimmedSpecific = specificLocation.trim();
      const created = addIssue({
        title: (title.trim() || fallback.title).slice(0, 90),
        description: description.trim(),
        location,
        specificLocation: trimmedSpecific || null,
        category,
        priority,
        reporter: formattedName,
        photo,
        recommendedAction: fallback.recommendedAction,
      });
      toast.success(`Report ${created.id} submitted`, {
        description: "Campus maintenance has been notified.",
      });
      navigate({ to: "/issues/$issueId", params: { issueId: created.id } });
    } catch {
      setSubmitting(false);
      setError("Your report could not be saved. Please try again.");
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Report an issue</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe the problem in plain language — CampusFix structures it for the maintenance team.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="space-y-2">
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                value={studentName}
                placeholder="Your full name"
                onChange={(e) => setStudentNameField(e.target.value)}
                onBlur={() => {
                  if (studentName.trim()) setStudentNameField(formatPersonName(studentName));
                }}
                required
              />
            </div>

            <div className="mt-5 space-y-2">
              <Label htmlFor="description">What's the problem?</Label>
              <Textarea
                id="description"
                rows={6}
                value={description}
                placeholder="e.g. The ceiling fan in Block A Room 12 makes a loud noise and wobbles badly during class."
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Need an example?</span>
                {EXAMPLES.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDescription(ex)}
                    className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:bg-accent"
                  >
                    Sample {i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select
                value={location}
                onValueChange={(v) => {
                  setLocation(v as CampusLocation);
                  setSpecificLocation("");
                }}
              >
                <SelectTrigger id="location" className="w-full">
                  <SelectValue placeholder="Select building or area" />
                </SelectTrigger>
                <SelectContent>
                  {CAMPUS_LOCATIONS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {location ? (
                <div className="space-y-2 rounded-xl border border-border bg-background/60 p-3">
                  <Label htmlFor="specificLocation">Specific Location (optional)</Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="specificLocation"
                      className="pl-9"
                      placeholder="e.g. Room 204, 2nd Floor, stairwell"
                      value={specificLocation}
                      onChange={(e) => setSpecificLocation(e.target.value)}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-5 space-y-2">
              <Label>Photo (optional)</Label>
              {photo ? (
                <div className="overflow-hidden rounded-xl border border-border">
                  <img src={photo} alt="Attached evidence of the reported issue" className="h-48 w-full object-cover" />
                  <div className="flex justify-end bg-muted/50 p-2">
                    <Button variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                      <Trash2 className="mr-1 h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent/40"
                >
                  <Camera className="h-5 w-5" />
                  Tap to attach a photo
                  <span className="text-xs">JPG or PNG, up to 8 MB</span>
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handlePhoto(e.target.files?.[0])}
              />
            </div>

            {error && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft px-3 py-2 text-sm text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </p>
            )}

            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5">
                <p className="text-xs font-medium text-foreground">Optional: Analyze with AI</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  After describing the problem and location, click Analyze with AI to get suggested title, category,
                  priority and recommended action. Review and edit the suggestions on the right, then submit — or skip
                  analysis and submit directly.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="secondary" onClick={() => void handleAnalyze()} disabled={analyzing}>
                  {analyzing ? (
                    <>
                      <Loader2 className="mr-1 h-4 w-4 animate-spin" /> Analyzing…
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-1 h-4 w-4" /> {analysis ? "Re-analyze" : "Analyze with AI"}
                    </>
                  )}
                </Button>
                <Button onClick={() => void handleSubmit()} disabled={submitting || analyzing}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1 h-4 w-4 animate-spin" /> Submitting…
                    </>
                  ) : (
                    <>
                      Submit report <ArrowRight className="ml-1 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary" /> AI suggestions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Optional step — results appear here after you analyze. Edit anything before submitting.
            </p>

            {analyzing ? (
              <div className="mt-4 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-8 animate-pulse rounded-lg bg-muted" />
                ))}
                <p className="text-xs text-muted-foreground">Classifying category, priority and next action…</p>
              </div>
            ) : analysis ? (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested title</p>
                  <Input className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Category</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={cn(
                          "rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-accent",
                          category === c && "border-primary/30 bg-primary text-primary-foreground",
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Priority</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={cn(
                          "rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-accent",
                          priority === p && "border-primary/30 bg-primary text-primary-foreground",
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-muted/60 p-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Recommended action
                  </p>
                  <p className="mt-1 text-sm text-foreground">{analysis.recommendedAction}</p>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RefreshCw className="h-3.5 w-3.5" /> Confidence {Math.round(analysis.confidence * 100)}% — you can
                  override anything above.
                </p>
                <div className="flex flex-wrap gap-2">
                  <PriorityBadge priority={priority} />
                  <CategoryBadge category={category} />
                </div>
              </div>
            ) : (
              <ol className="mt-4 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-muted-foreground">
                <li>Fill in the problem description and Location</li>
                <li>
                  Click <span className="font-medium text-foreground">Analyze with AI</span> to generate suggestions
                </li>
                <li>Review and edit title, category, priority and recommended action here</li>
                <li>Submit your report when ready</li>
              </ol>
            )}
          </aside>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Already filed something?{" "}
          <Link to="/my-reports" className="font-medium text-primary hover:underline">
            Check your reports
          </Link>
        </p>
      </div>
    </PageShell>
  );
}

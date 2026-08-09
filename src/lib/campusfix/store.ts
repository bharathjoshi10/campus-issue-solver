import { useSyncExternalStore } from "react";
import type { Issue, Status } from "./types";

const KEY = "campusfix.issues.v1";
const STUDENT_KEY = "campusfix.studentName.v1";

const days = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export const SEED_ISSUES: Issue[] = [
  {
    id: "CF-1042",
    title: "Exposed wire near lab socket – Block B",
    description:
      "There is an exposed wire hanging out of the socket beside the second workbench in the physics lab. Students get a small shock when plugging in equipment.",
    location: "Block B",
    specificLocation: "Room 307, 3rd Floor",
    category: "Electrical",
    priority: "Critical",
    status: "In Progress",
    reporter: "Demo Student",
    photo: null,
    recommendedAction: "Assign to campus electrician for inspection and replacement of the faulty fitting.",
    createdAt: days(1),
    updatedAt: days(0),
    timeline: [
      { status: "Reported", at: days(1) },
      { status: "Assigned", at: days(1), note: "Assigned to electrical team" },
      { status: "In Progress", at: days(0), note: "Socket isolated, replacement in progress" },
    ],
  },
  {
    id: "CF-1041",
    title: "Water leak washroom pipe – Library",
    description:
      "The pipe under the washbasin in the library washroom keeps leaking. Water spreads across the floor and it is slippery.",
    location: "Library",
    specificLocation: "Washroom, Ground Floor",
    category: "Plumbing",
    priority: "High",
    status: "Assigned",
    reporter: "Demo Student 2",
    photo: null,
    recommendedAction: "Notify plumbing team; shut off supply to the affected line before repair.",
    createdAt: days(2),
    updatedAt: days(1),
    timeline: [
      { status: "Reported", at: days(2) },
      { status: "Assigned", at: days(1), note: "Plumber scheduled for tomorrow morning" },
    ],
  },
  {
    id: "CF-1040",
    title: "Overflowing garbage bins – Canteen",
    description: "Garbage bins behind the canteen have not been cleared for two days and there is a strong smell.",
    location: "Canteen / Mess",
    specificLocation: "Back Area",
    category: "Sanitation",
    priority: "Medium",
    status: "Reported",
    reporter: "Demo Student 3",
    photo: null,
    recommendedAction: "Schedule housekeeping clean-up and increase collection frequency for this spot.",
    createdAt: days(3),
    updatedAt: days(3),
    timeline: [{ status: "Reported", at: days(3) }],
  },
  {
    id: "CF-1039",
    title: "Broken ceiling fan classroom – Block A",
    description: "The ceiling fan in the front row of the classroom makes a loud noise and wobbles badly.",
    location: "Block A",
    specificLocation: "2nd Floor",
    category: "Electrical",
    priority: "High",
    status: "Resolved",
    reporter: "Demo Student 4",
    photo: null,
    recommendedAction: "Assign to campus electrician for inspection and replacement of the faulty fitting.",
    createdAt: days(6),
    updatedAt: days(4),
    timeline: [
      { status: "Reported", at: days(6) },
      { status: "Assigned", at: days(5) },
      { status: "In Progress", at: days(5) },
      { status: "Resolved", at: days(4), note: "Fan bearing replaced and tested" },
    ],
  },
  {
    id: "CF-1038",
    title: "Damaged desks back row – Block A",
    description: "Three desks in the back row have broken writing tops with sharp splinters.",
    location: "Block A",
    specificLocation: "Ground Floor",
    category: "Furniture",
    priority: "Medium",
    status: "In Progress",
    reporter: "Demo Student",
    photo: null,
    recommendedAction: "Raise a carpentry work order to repair or swap the damaged furniture.",
    createdAt: days(5),
    updatedAt: days(2),
    timeline: [
      { status: "Reported", at: days(5) },
      { status: "Assigned", at: days(4) },
      { status: "In Progress", at: days(2), note: "Carpenter repairing two desks" },
    ],
  },
  {
    id: "CF-1037",
    title: "Dark unsafe pathway parking area",
    description:
      "The pathway from the parking area to the hostel gate is completely dark at night which feels unsafe for students walking alone.",
    location: "Parking Area",
    specificLocation: "Pathway to hostel gate",
    category: "Safety",
    priority: "High",
    status: "Assigned",
    reporter: "Demo Student 5",
    photo: null,
    recommendedAction: "Escalate to campus safety officer for immediate risk mitigation.",
    createdAt: days(4),
    updatedAt: days(3),
    timeline: [
      { status: "Reported", at: days(4) },
      { status: "Assigned", at: days(3), note: "Security + electrical joint inspection" },
    ],
  },
  {
    id: "CF-1036",
    title: "Wifi network drops lab – Admin Building",
    description: "The wifi access point on the first floor keeps dropping connection during lab sessions.",
    location: "Admin Building",
    specificLocation: "1st Floor",
    category: "IT & Network",
    priority: "Low",
    status: "Reported",
    reporter: "Demo Student 2",
    photo: null,
    recommendedAction: "Forward to IT helpdesk to diagnose the device or access point.",
    createdAt: days(7),
    updatedAt: days(7),
    timeline: [{ status: "Reported", at: days(7) }],
  },
];

let cache: Issue[] | null = null;
const listeners = new Set<() => void>();

function read(): Issue[] {
  if (cache) return cache;
  if (typeof window === "undefined") return SEED_ISSUES;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Issue[]) : SEED_ISSUES;
  } catch {
    cache = SEED_ISSUES;
  }
  return cache!;
}

function write(next: Issue[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useIssues(): Issue[] {
  return useSyncExternalStore(subscribe, read, () => SEED_ISSUES);
}

export function nextId(list: Issue[]) {
  const max = list.reduce((n, i) => Math.max(n, Number(i.id.replace("CF-", "")) || 0), 1000);
  return `CF-${max + 1}`;
}

export function addIssue(issue: Omit<Issue, "id" | "createdAt" | "updatedAt" | "status" | "timeline">) {
  const list = read();
  const now = new Date().toISOString();
  const created: Issue = {
    ...issue,
    id: nextId(list),
    status: "Reported",
    createdAt: now,
    updatedAt: now,
    timeline: [{ status: "Reported", at: now }],
  };
  write([created, ...list]);
  return created;
}

export function updateStatus(id: string, status: Status, note?: string) {
  const now = new Date().toISOString();
  write(
    read().map((i) =>
      i.id === id
        ? { ...i, status, updatedAt: now, timeline: [...i.timeline, { status, at: now, note }] }
        : i,
    ),
  );
}

export function resetDemoData() {
  write(SEED_ISSUES);
}

function readStudentName(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STUDENT_KEY);
  } catch {
    return null;
  }
}

export function useStudentName(): string | null {
  return useSyncExternalStore(subscribe, readStudentName, () => null);
}

export function setStudentName(name: string) {
  try {
    window.localStorage.setItem(STUDENT_KEY, name.trim());
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

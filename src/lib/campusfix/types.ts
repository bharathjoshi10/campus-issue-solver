export const CATEGORIES = [
  "Electrical",
  "Plumbing",
  "Furniture",
  "Sanitation",
  "Safety",
  "IT & Network",
  "Structural",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUSES = ["Reported", "Assigned", "In Progress", "Resolved"] as const;
export type Status = (typeof STATUSES)[number];

export type Issue = {
  id: string;
  title: string;
  description: string;
  location: string;
  specificLocation?: string | null | undefined;
  category: Category;
  priority: Priority;
  status: Status;
  reporter: string;
  photo?: string | null | undefined;
  recommendedAction: string;
  createdAt: string;
  updatedAt: string;
  timeline: { status: Status; at: string; note?: string | undefined }[];
};

export const CAMPUS_LOCATIONS = [
  "Block A",
  "Block B",
  "Block C",
  "Block D",
  "Library",
  "Boys Hostel",
  "Girls Hostel",
  "Canteen / Mess",
  "Main Sports Ground",
  "Parking Area",
  "Admin Building",
] as const;
export type CampusLocation = (typeof CAMPUS_LOCATIONS)[number];

export function formatIssueLocation(location: string, specificLocation?: string | null): string {
  const specific = specificLocation?.trim();
  if (specific) return `${location} — ${specific}`;
  return location;
}

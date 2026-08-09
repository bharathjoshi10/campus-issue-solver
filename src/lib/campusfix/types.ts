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

export const LOCATIONS = [
  "Block A – Ground Floor",
  "Block A – 2nd Floor",
  "Block B – Classroom 204",
  "Library – Reading Hall",
  "Boys Hostel – Wing C",
  "Girls Hostel – Wing A",
  "Canteen / Mess",
  "Main Sports Ground",
  "Parking Area",
  "Admin Building",
] as const;

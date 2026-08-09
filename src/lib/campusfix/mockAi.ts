import type { Category, Priority } from "./types";

type Analysis = {
  category: Category;
  priority: Priority;
  title: string;
  recommendedAction: string;
  confidence: number;
};

const RULES: { category: Category; words: string[]; action: string }[] = [
  {
    category: "Electrical",
    words: ["light", "bulb", "tube", "fan", "switch", "socket", "wire", "power", "electric", "shock", "short circuit"],
    action: "Assign to campus electrician for inspection and replacement of the faulty fitting.",
  },
  {
    category: "Plumbing",
    words: ["leak", "water", "tap", "pipe", "drain", "flush", "toilet", "washroom", "overflow", "seep"],
    action: "Notify plumbing team; shut off supply to the affected line before repair.",
  },
  {
    category: "Furniture",
    words: ["desk", "bench", "chair", "table", "board", "cupboard", "door handle", "broken seat"],
    action: "Raise a carpentry work order to repair or swap the damaged furniture.",
  },
  {
    category: "Sanitation",
    words: ["garbage", "trash", "dustbin", "waste", "smell", "dirty", "unclean", "mosquito", "stagnant"],
    action: "Schedule housekeeping clean-up and increase collection frequency for this spot.",
  },
  {
    category: "Safety",
    words: ["unsafe", "danger", "fire", "extinguisher", "railing", "slippery", "dark", "lock", "theft", "exposed"],
    action: "Escalate to campus safety officer for immediate risk mitigation.",
  },
  {
    category: "IT & Network",
    words: ["wifi", "wi-fi", "internet", "network", "projector", "computer", "printer", "lab pc", "server"],
    action: "Forward to IT helpdesk to diagnose the device or access point.",
  },
  {
    category: "Structural",
    words: ["crack", "ceiling", "wall", "roof", "tile", "stair", "collapse", "plaster", "window pane"],
    action: "Request civil maintenance survey and cordon off the area if unstable.",
  },
];

const CRITICAL = ["fire", "shock", "collapse", "gas", "electrocut", "injur", "flood", "exposed wire", "smoke"];
const HIGH = ["danger", "unsafe", "leak", "sparks", "no water", "dark", "blocked", "overflow", "crack", "theft", "urgent"];
const LOW = ["minor", "slightly", "cosmetic", "small", "sometimes", "paint", "squeak"];

const STOP = new Set([
  "the","a","an","is","are","was","in","on","at","of","and","to","it","this","that","there","for","with","my","our","has","have","been","not","very","please","kindly","from","near","been",
]);

function titleCase(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function analyzeIssue(description: string, location: string): Analysis {
  const text = description.toLowerCase();

  let best: { category: Category; score: number; action: string } = {
    category: "Other",
    score: 0,
    action: "Route to the general maintenance desk for triage and assignment.",
  };
  for (const rule of RULES) {
    const score = rule.words.reduce((n, w) => (text.includes(w) ? n + 1 : n), 0);
    if (score > best.score) best = { category: rule.category, score, action: rule.action };
  }

  let priority: Priority = "Medium";
  if (CRITICAL.some((w) => text.includes(w))) priority = "Critical";
  else if (HIGH.some((w) => text.includes(w))) priority = "High";
  else if (LOW.some((w) => text.includes(w))) priority = "Low";
  if (best.category === "Safety" && priority === "Medium") priority = "High";
  if (best.category === "Sanitation" && priority === "Medium" && text.length < 60) priority = "Low";

  const keywords = text
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .slice(0, 6);

  const subject = keywords.slice(0, 4).join(" ") || "campus issue";
  const shortLoc = location.split(/\s*[–—]\s*/)[0]?.trim() || location;
  const title = titleCase(`${subject}${shortLoc ? ` – ${shortLoc}` : ""}`).slice(0, 70);

  const confidence = Math.min(0.96, 0.55 + best.score * 0.12 + Math.min(description.length, 200) / 1000);

  return { category: best.category, priority, title, recommendedAction: best.action, confidence };
}

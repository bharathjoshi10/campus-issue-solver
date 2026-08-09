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

// Turns a free-text issue description into a short, natural title.
// Tries a few common complaint phrasings first; falls back to a trimmed
// version of the first sentence if none match.
function generateTitle(description: string): string {
  // Trim filler openers/adverbs that add noise but no meaning to a title.
  let clean = description.trim().replace(/\s+/g, " ").replace(/[.!]+$/, "");
  clean = clean
    .replace(/^there (is|are|has been)\s+/i, "")
    .replace(/\b(continuously|constantly|currently|completely|totally|really|very|quite|kindly|please)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const lower = clean.toLowerCase();

  const patterns: { re: RegExp; build: (m: RegExpMatchArray) => string }[] = [
    // "water leaking from the ceiling near the lab" -> "Water leak near the lab"
    {
      re: /^([\w]+(?:\s[\w]+){0,3}?)\s+(?:is|are|has been|keeps)?\s*leak(?:ing|ed|s)?\b(?:\s+(?:from|in|at)\s+[\w\s]+?)?(?:\s+(near\s+[\w\s]+))?$/,
      build: (m) => `${titleCase(m[1].trim())} leak${m[2] ? " " + m[2].trim() : ""}`,
    },
    // "the washroom tap is leaking water" -> "Leaking washroom tap"
    { re: /^(?:the\s+)?([\w\s]{2,25}?)\s+(?:is|are|has been|keeps)?\s*leak(?:ing|ed|s)?\b/, build: (m) => `Leaking ${m[1].trim()}` },
    // "X ... not working / stopped working / doesn't work"
    { re: /\b(?:the\s+)?([\w\s]{2,30}?)\s+(?:is|are|has|have)?\s*(?:stopped working|not working|isn't working|doesn't work|don't work)\b/, build: (m) => `${titleCase(m[1].trim())} not working` },
    // "X ... broken / damaged"
    { re: /\b(?:the\s+)?([\w\s]{2,30}?)\s+(?:is|are|has been|got)?\s*(?:broken|damaged|cracked)\b/, build: (m) => `Broken ${m[1].trim()}` },
    // "X keep(s) flickering/happening ..."
    { re: /\b(?:the\s+)?([\w\s]{2,30}?)\s+keeps?\s+(\w+ing)\b/, build: (m) => `${titleCase(m[2])} ${m[1].trim()}` },
    // "X is unsafe / dangerous / dirty / unclean"
    { re: /\b(?:the\s+)?([\w\s]{2,30}?)\s+(?:is|are)\s+(unsafe|dangerous|dirty|unclean|slippery)\b/, build: (m) => `${titleCase(m[2])} ${m[1].trim()}` },
    // "no water/power/light/internet ..."
    { re: /\bno\s+(water|power|electricity|light|internet|wifi|wi-fi)\b/, build: (m) => `No ${m[1]} in the reported area` },
  ];

  for (const { re, build } of patterns) {
    const m = lower.match(re);
    if (m) {
      const t = build(m).replace(/\s+/g, " ").trim();
      if (t.split(" ").length >= 2) return titleCase(t).slice(0, 70);
    }
  }

  // Fallback: use the first sentence/clause, trimmed to ~8 words.
  const firstClause = clean.split(/[,.;]/)[0] || clean;
  const words = firstClause.split(" ").filter(Boolean).slice(0, 8).join(" ");
  return titleCase(words || "Campus issue reported").slice(0, 70);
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

  const title = generateTitle(description);

  const confidence = Math.min(0.96, 0.55 + best.score * 0.12 + Math.min(description.length, 200) / 1000);

  return { category: best.category, priority, title, recommendedAction: best.action, confidence };
}

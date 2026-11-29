export const CATEGORIES = [
  "Eating",
  "Places to Stay",
  "Shopping",
  "Culture",
  "Adventure",
  "Off the Beaten Path",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICONS: Record<Category, string> = {
  Eating: "🍽",
  "Places to Stay": "🛏️",
  Shopping: "🛍",
  Culture: "🎭",
  Adventure: "⛰",
  "Off the Beaten Path": "🧭",
};

export type Verdict = "cantmiss" | "recommend" | "iftime" | "skip";

export const VERDICTS: Record<
  Verdict,
  {
    /** short label shown on entry badges */
    label: string;
    /** longer title shown while picking a verdict in the add flow */
    title: string;
    cls: string;
    symbol: string;
    color: string;
    desc: string;
  }
> = {
  cantmiss: {
    label: "Can't miss",
    title: "Can't miss",
    cls: "cantmiss",
    symbol: "★★★★",
    color: "var(--gold)",
    desc: "Plan the day around it.",
  },
  recommend: {
    label: "Highly recommend",
    title: "Highly recommend",
    cls: "recommend",
    symbol: "★★★",
    color: "var(--rose)",
    desc: "Go out of your way for it.",
  },
  iftime: {
    label: "If you have time",
    title: "If you have nothing else to do",
    cls: "iftime",
    symbol: "★★",
    color: "var(--taupe)",
    desc: "Lovely, not essential.",
  },
  skip: {
    label: "Skip it",
    title: "Skip it",
    cls: "skip",
    symbol: "✕",
    color: "#4A3038",
    desc: "Save a friend from the tourist trap.",
  },
};

export type Member = {
  id: string;
  name: string;
  email: string;
  invited_by: string | null;
  invites_remaining: number;
  member_number: number;
  joined_at: string;
};

export type Recommendation = {
  id: string;
  author_id: string;
  city: string;
  lat: number | null;
  lng: number | null;
  category: Category;
  name: string;
  note: string;
  verdict: Verdict;
  url: string | null;
  photo_path: string | null;
  created_at: string;
  author: { name: string } | null;
};

export type Invite = {
  id: string;
  code: string;
  inviter_id: string;
  invitee_name: string | null;
  invitee_email: string;
  status: "pending" | "accepted";
  created_at: string;
  accepted_at: string | null;
};

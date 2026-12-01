export const CATEGORIES = [
  "Eating",
  "Places to Stay",
  "Neighborhoods",
  "Shopping",
  "Culture",
  "Adventure",
  "Off the Beaten Path",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICONS: Record<Category, string> = {
  Eating: "🍽",
  "Places to Stay": "🛏️",
  Neighborhoods: "🏘️",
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
  edited_at: string | null;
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

/** Wording for ratings given to hotels and other places to stay. Stars and colors stay the same. */
const STAY_WORDING: Record<
  Verdict,
  { label: string; title: string; desc: string }
> = {
  cantmiss: {
    label: "Book it",
    title: "Book it",
    desc: "Worth planning the trip around.",
  },
  recommend: {
    label: "Highly recommend",
    title: "Highly recommend",
    desc: "Stay here if you can.",
  },
  iftime: {
    label: "Perfectly fine",
    title: "Perfectly fine",
    desc: "Comfortable, nothing special.",
  },
  skip: {
    label: "Stay elsewhere",
    title: "Stay elsewhere",
    desc: "Save a friend a bad night.",
  },
};

/** The label, picker title and description for a rating, worded to suit the category. */
export function verdictText(
  verdict: Verdict,
  category: Category | null | undefined,
) {
  const base = VERDICTS[verdict];
  if (category === "Places to Stay") return STAY_WORDING[verdict];
  return { label: base.label, title: base.title, desc: base.desc };
}

export type Comment = {
  id: string;
  recommendation_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author: { name: string } | null;
};

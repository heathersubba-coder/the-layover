# The Layover — Build Brief

## What it is
An invite-only travel recommendations app. Members can only join by being personally
vouched for by an existing member. Every recommendation in the app therefore comes
from someone's trusted network — never a stranger, never crowd-sourced.

Positioning line: **"A private address book of the world."**
Secondary line: "Everyone will ask where you found it."

## Target audience
Primary: women 40s–50s who love higher-end shopping, high-taste bargains, impeccable
food, and travel. Secondary: gay men. Tone is quiet luxury, not cute/playful — think
a coveted designer handbag, not a travel blog.

## Network model (confirmed)
**Model B — whole network, not just first-degree friends.** Every member got in
through a vouch chain (invited, or invited by someone who was invited). All members
can see all recommendations in the app — visibility is not limited to who personally
invited you. This is simpler to build than a circle-limited model and was the
deliberate choice over "Model A" (see-only-your-own-invitees), which was considered
and rejected.

## Invite mechanic
- New members start with a small number of invites (prototype used 2; founding
  members got more, e.g. 5).
- **Earned invites**: contributing recommendations should unlock additional invites
  (e.g. add 10 recs, earn 3 more invites). This solves cold-start content thinness
  and rewards engaged members. Not yet built in the prototype — logic is a placeholder.
- Invites are personal and named — "you vouch for someone," not an open referral link.

## Core data model
**Member**
- name, email, invited_by (member id, nullable for founding members), invites_remaining,
  member_number, joined_at

**Recommendation ("entry")**
- city/place (free text, chosen via map pin — not a rigid enum, since users can drop
  a custom pin anywhere)
- lat/lng
- category: one of **Eating, Shopping, Culture, Adventure, Off the Beaten Path**
- name of the place
- note (free text)
- rating/verdict: one of three tiers —
  - **Can't miss** — plan the day around it
  - **If you have nothing else to do** — lovely, not essential
  - **Skip it** — save a friend from the tourist trap (this tier is a key
    differentiator vs. Google/Yelp reviews — strangers won't warn you away from a
    place, friends will)
- author (member id)
- created_at

## Screens / flow (already prototyped as static HTML — see attached reference)
1. **Invite gate** — landing page styled as a "certificate of membership." Shows who
   vouched for the new member. Name entry → accept → enters the app.
2. **The Book** (home/browse tab) — feed of all entries, filterable by city (chip
   filters). Each entry card shows city tag, category tag, verdict badge, place name,
   note, and "— from [Name]" attribution line. Attribution/provenance (who
   recommended it) is a deliberate feature, not an afterthought — part of the appeal
   is seeing which friend has the taste.
3. **Add an entry** — 3-step flow:
   - Step 1: pick a location via an interactive world map (tap a preset city pin, or
     tap anywhere to drop a custom pin and name it)
   - Step 2: pick one category (5 options above)
   - Step 3: name the place, write a note, choose the verdict tier → submit
4. **Invite tab** — shows invites remaining, a form to send an invite by email/name,
   messaging about earning more invites through contribution.

## Design system (confirmed direction — "designer handbag" aesthetic)
- Palette: quilted noir (near-black) + rose/raspberry (`#B23A5E` / `#8C2547`,
  evolved from an earlier cognac-leather version at the user's request for something
  "more female"/pink, but kept luxury-dark rather than bubblegum) + gold hardware
  (`#C9A24B` / `#E3C878`) + cream/blush paper tones (`#FAF0EE`, `#FDF6F4`)
- Typography: Bodoni Moda (serif, editorial, for headlines/wordmark) + Figtree (sans,
  for body/UI)
- Motifs: CSS-drawn quilted leather texture on masthead/nav, saddle-stitch dashed
  borders on cards, a gold "clasp" mark, gold-hardware buttons with a pressed-shadow
  effect, entries styled like cards tucked in a book
- The invite/membership card is framed as a "certificate of membership," like the
  authenticity card inside a luxury handbag's dust bag
- Mobile-first — this is a phone-first product; test all flows on small viewports

## Reference implementation
A full interactive HTML/CSS/JS prototype exists (single file, using Leaflet.js for
the map, in-memory state only, no persistence). It is the source of truth for visual
design and interaction flow. Bring that file into the Claude Code project and ask
Claude Code to rebuild it with a real backend, matching the design exactly.

## What the prototype does NOT have yet (the actual build work)
- Real authentication (prototype has no login security — anyone with the link can
  act as anyone)
- A real database (prototype state is in-memory JS, wiped on refresh)
- The invite chain as real relational data (who vouched for whom — this is the
  trust graph and arguably the most valuable data the app collects)
- Earned-invite logic actually enforced
- Photo support on entries (open question — not yet decided)
- Search (open question — not yet decided: by city? by natural-language query like
  "I'm hungry in Lisbon"?)
- Member profiles (open question — not yet decided what's on them)

## Suggested build stack (for Claude Code to propose/confirm, not fixed)
Something simple enough for a solo non-engineer PM to maintain: a hosted
backend-as-a-service (e.g. Supabase or Firebase) for auth + database, deployed on
Netlify or Vercel. Avoid infrastructure that requires ongoing server management.

## Open decisions to make before/during this build (not yet answered)
1. Photos on entries — yes/no, and how (upload vs. link)?
2. Search/discovery beyond city filter chips?
3. What's on a member profile page — just their entries, or also invite history
   ("who did you bring in")?
4. Domain — thelayover.com likely taken; check availability for close alternatives.

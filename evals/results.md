# Test notes, December 2026

**Read this first.** These are small tests run by the maker of this skill, to find out what to improve. They are not proof that it is better than anything.

- One build per skill and brief. A second try could land differently, most of all where scores are close.
- The judges are AI agents of the same model family as the builders. They looked at screenshots; they did not use the pages.
- Our skill was changed between rounds. The others were tested as they were that day, and may have changed since.
- ui-ux-pro-max and frontend-design were not in round two. Other skills were not tested at all.
- Several website rules were added after round two from the judges' notes, and have not been tested since.

## How it was done

Each skill built the same page from the same brief, with the same model, tools and time guide. Judges were separate
agents that saw only screenshots in folders with shuffled letters, and scored 1 to 10. Briefs are in `briefs/`.

## Round one: before `idea.md` and the guidance for work screens

| Brief | 1st | 2nd | 3rd | 4th | Judges |
|---|---|---|---|---|---|
| Clinic front desk (app) | impeccable 8.4 | interface-design 7.9 | **tailormade-ui 6.7** | ui-ux-pro-max 6.7 | 2 |
| Sea-water pool (website) | impeccable 8.8 | **tailormade-ui 8.1** | frontend-design 8.0 | taste-skill 6.5 | 2 |

What ours lost on: weak urgency, text cut to "…", empty and error states that wiped the screen, no idea of its own, and
on the website an idea that stopped after the first screen.

## Round two: after the changes, on briefs not used while making them

| Brief | 1st | 2nd | 3rd | Judges |
|---|---|---|---|---|
| Money owed (app) | **tailormade-ui 8.5** (8.6, 8.4, 8.4) | interface-design 7.9 (8.0, 7.8, 8.0) | impeccable 6.9 (7.1, 6.8, 6.9) | 3 of 3 for first |
| Rota software (website) | **tailormade-ui 8.4** (8.5, 8.3, 8.4) | impeccable 7.3 (7.4, 7.3, 7.3) | taste-skill 7.1 (7.1, 7.1, 7.1) | 3 of 3 for first |

## Round three: against a professional template

The brief asked for a page "as clean and stunning as" Aceternity UI's Product Landing Page preview, for another product. Three
judges saw all three pages under shuffled letters and were not told what they were.

| Page | Score | Judges |
|---|---|---|
| **tailormade-ui, before `clean.md`** (yellow slide rule) | **8.7** | 8.6, 8.8, 8.8: first with all three |
| **tailormade-ui, with the first `clean.md`** (green ticks) | 8.2 | 8.2, 8.2, 8.3: second with all three |
| Aceternity UI, Product Landing Page | 7.1 | 7.7, 6.8, 6.9 |

The first `clean.md` made the page calmer (highest for "clean" with all three) and less memorable, so it did not help overall.
It was rewritten after this to put one large object first, and tested in round four.

That is one page from a library with many. It says nothing about their other pages, or about using their parts well.

## Round four: is the rewritten `clean.md` worth having?

A new brief (contract comparison software), built twice with identical copies of the skill, except that one had no `clean.md` or
`clean.css`. Both builds arrived at the same idea on their own. The third page is Aceternity UI's SaaS Landing Page preview.

| Page | Score | Judges |
|---|---|---|
| with `clean.md` | 8.3 | 8.4, 8.0, 8.5: first with two |
| without it | 8.3 | 8.2, 8.4, 8.2: first with one |
| Aceternity UI, SaaS Landing Page | 5.8 | 5.7, 6.2, 5.5 |

**A tie.** With the guide the product pictures were better (8.8 against 8.2) and the craft slightly (8.3, 8.0). Without it the page was
cleaner (8.6, 8.1) and better on a phone (8.4, 7.9). So the guide no longer hurts, as its first version did, but it has not
shown an overall gain. The lines the judges' notes pointed to were changed afterwards and are untested.

## Coverage: shadcn/ui, BoardUI, 21st.dev, Vibrant Design

Not a judged round. On 22 December 2026 the parts these sites list were compared with ours. Missing and then built: AI chat, ten kinds of chart,
event calendar, date range, tags, one-time code, number stepper, tree, panes, pages, bottom sheet, right-click menu, two shaders and
shadcn/ui themes. Tested with a real mouse and keyboard, in React, and with `app-check.mjs`. Judged in round five.

## Round five: an app against BoardUI

A fresh agent got a frozen copy of the skill and a new brief: money, assistant and calendar screens for a shared pottery studio
(`briefs/5-pottery-studio-app.md`). It was not told what it would be compared with. The other side is BoardUI's own Finance, AI Chat and Calendar
templates, photographed the same way with their advert closed and their dark mode on. Three judges, twelve pictures each, letters shuffled.

| | Built with this skill | BoardUI |
|---|---|---|
| Clear | 8.8 | 6.2 |
| Clean | 7.5 | 7.6 |
| Craft | 7.7 | 5.9 |
| Money screen | 8.6 | 7.0 |
| Assistant | 7.9 | 7.2 |
| Calendar | 8.1 | 5.5 |
| Character | 9.2 | 5.0 |
| Phone | 8.0 | 5.8 |
| Dark mode | 7.6 | 6.8 |
| **Overall** | **8.3** | **6.6** |

First with all three judges: 8.4 to 7.0, 8.1 to 6.5, 8.3 to 6.4.

**How far to trust it.** One build. AI judges, from pictures only. Not the same brief: BoardUI's pages are general templates, ours was made for one studio, which
helps a design to have character. And not fully blind: BoardUI's name is visible in its own pictures, and two judges said so.

**What it changed.** All three judges faulted the same thing in our kit: the assistant followed the end of its answer, so the question was cut off. The builder
listed twenty problems with the skill. Fixed after the round: the question now stays in view; events past midnight; `timeline` for rooms and machines;
`relief.js`; class names that clashed; a checker that failed words which can never be longer; and guidance on answer-first titles.

## From a link

Not judged, and the builds are not in this repository. Fresh agents got the skill and a link to a public hero section, once as inspiration and once to match its layout with other content and colours. By our own measure
the match had 100% of its parts in the same place at 1440 wide and 90% at 390. It missed the most important thing: the original's box draws itself up before it appears, and the agent took that for a slow page.
The tool now films how a page arrives, and the guide says to look at that first.

## Improving a page that exists

Not judged. A fresh agent got a small, cheap-looking booking page, "polish it, do not move things", and a second page that shares its stylesheet. It kept every place, word and
feature, left the shared page identical to the last pixel, made the list usable on a phone, and reported what mattered more than looks: each phone kept its own list. The skill had one
line about this kind of work; it now has `refine.md`, and the checker knows 360 wide phones, both sides of a breakpoint, windows on phones, states told by colour alone, and what was there before.

## Does it switch on by itself?

23 December 2026. `trigger.json` has 24 everyday requests: 14 for this skill, 10 near misses such as a slow dashboard query. Fresh agents saw their normal list of skills, with three rival
design skills in it, and said which one they would call first.

| Description | For us | Wrongly for us |
|---|---|---|
| Old, two agents | 12 and 11 of 14: small websites went to a rival, once an empty state | 0 of 10 |
| New, one agent | 14 of 14 | 0 of 10 |

A third run with the old description put a planning skill before ours in 4 requests. Two more agents got a plain request with no word about skills, and both called this one first (old description).
Limits: choices stated, not watched, and the new description was written after seeing the misses, so expect a little less on other requests. It has not been watched in the command line.

## Notes

The pages that were judged have since been replaced by newer examples. They are in the history of this repository, version 0.10.

Versions: impeccable 4.13.1, taste-skill 2.5.1, frontend-design 1.1.1, ui-ux-pro-max 08bf7cb, interface-design 2f9be32.

## Run it again

Give each skill a brief in a folder with a neutral letter, photograph every page the same way, shuffle the letters, and let
judges who know nothing about the skills rank the pictures. Write a new brief each time: once a brief has shaped the
guidance, it no longer proves anything.

## A user's own comparison, and the answer to it

On 23 December 2026 a user had the same work screen (a list of projects, their comments, open questions and a composer) built once with version 0.11 and once with Emil Kowalski's
emil-design-eng, and found his clean and ours cluttered. No judges were needed: ours showed "Reply" on every message, a coloured square and a coloured picture on every row, four buttons
for a choice most people never make, and wide grey scrollbars. The causes were ours: guides that said what to add and hardly what to take away, and a check that hid scrollbars.

With 0.12 an agent that had seen neither picture built the screen again from the same content. By the maker's own count on the screenshots, without outside judges: eight
action words in the conversation (Hide, Answer, View twice, Resolve, Reply three times) became two; five colours of project squares and three of avatars are gone, and one blue and one
orange are left; no name breaks into two lines. The builder also reported nine faults in the skill, which are repaired in the same version.

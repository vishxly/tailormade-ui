# What is still missing

State: version 0.15.0, 26 December 2026. Goal: 9 out of 10 or more in every judged point, honestly measured. Best so far: 8.6 overall on four new jobs, 9.1 for looks on two (`evals/results.md`, rounds fourteen and fifteen). The first point of each list matters most.

## The rule above all others: never worse than without the skill

However good a model gets on its own, with the skill it has to be better, and never worse. If it makes a 9.8 alone, the skill is there for the last 0.1 and may not cost anything. Asking for it is not enough; it has to be built in:

1. **The plain version always takes part.** One of the drafts is made without any of our advice and tools. Fresh reviewers choose without knowing which it is. Ours goes on only when it wins; otherwise the plain one does.
2. **Every later step has to win too.** After the finishing pass and after each repair, two fresh reviewers compare old and new. If the new one is not at least as good, it is taken back.
3. **Faults can only become fewer.** The check runs before and after: nothing new may appear.
4. **We measure how often it wins, not only the average.** Target: at least 9 of 10 pages better than the same model alone, none clearly worse, over 20 or more pages, for a smaller and for the largest model.

**Built in on 26 December** (`references/studio.md`). First result: four new jobs, eight of eight comparisons with the same model alone at least as good, by 0.03 to 1.3 points. Twice the plain page itself went on. Still to do: 16 more pages, a smaller model, and a lead that is clear every time instead of a tie.

What nobody can promise is a 10: reviewers hardly ever give one, and two reviewers differ by a few tenths on the same page. The winning rate is the honest measure.

## From 8 to 9.8: we will try

The owner's aim: a model that makes an 8 alone should make a 9.8 with the skill. Measured so far: 8.0 to 8.6. The highest overall mark any single judge gave one of our pages is 8.8, and no maker has reached 9 on average. So this is a direction, not a promise. One step at a time, each only after the one before is proven:

| Step | Overall | What it needs |
|---|---|---|
| 1 | 8.6, every time | **Reached on four new jobs:** 8.7, 8.7, 8.5, 8.5. Repeat on more |
| 2 | 9.0 | **Reached on one page** by the climb (`references/studio.md`): 9.3 after six rounds, above 9 in every point, first beside three pages of award lists. **A work tool** got from 8.5 to 8.9 in three rounds, with new faults: the next test is a climb followed by a finishing pass. Repeat on a work tool, an improved page and with a smaller model. Then: repair what the judges still marked down at 8.6: the page moves too far from the old one, the menu ends up under a tall picture, smaller pictures are weak (signal levers that look like pens), long names are squeezed in rows |
| 3 | 9.3 | Every picture on the page as good as the first one. Every section gets drafts and a choice, not only the opening. Three rounds of repairs with new reviewers |
| 4 | 9.5 and more | People as judges, a designer's eye for the last pass, real photographs and facts from the owner. Unknown whether AI judges give such marks at all: first show them pages that professionals admire, and see what those get |

**The top of the scale is about 9,** measured on 26 December: Stripe 9.0, Apple's AirPods Pro 8.6, Linear 8.5, our honey page 9.0 beside them (`evals/results.md`). So above 9 the marks stop telling pages apart. From there on we measure how often fresh reviewers, and one day people, prefer ours.

Two things can reach the full mark now, because they are counted and not judged: hidden faults repaired (56 of 56 once) and failures of the check (0).

## To prove

1. **The rule above** holds on four jobs. Repeat on more, and with a smaller model. Why did two of four drafts win as a first screen and lose as a finished page? Perhaps the plain page's maker thinks of the whole from the start: let the drafts' maker build the whole page too.
2. **Smaller models** gain a full point when they improve a page. Not tested: a page from nothing, a large app, a still smaller model.
3. **The finishing pass** with a reviewer in front of it brought 0.45 points on four pages, first with all twelve judges. Try it on finished pages of other makers, and see whether a second one brings anything.
4. **People as judges.** So far all judges and testers are AI agents. Three to five people who use such pages would tell more.
5. **The project memory** brought 9 against 8.5 with one builder each. Its real case is untested: several sessions, with corrections by the owner, in a React or Tailwind project.
6. **Other browsers and devices:** Safari, Firefox, a real iPhone and Android phone, a screen reader.
7. **Other coding agents** than Claude Code.

## To build or repair

1. **Improved pages still move furthest from the old look** when a draft wins: swatches in a dosing sheet that push the names aside. Reviewers of the first screen should be asked what people who know the page would miss.
2. **Six of our own samples have holes** the check now finds (`empty-area`): Hush, Kerbside, Kerf, Northwire, Sendwell and the gallery of pieces. Of the ten things reviewers mark down most (`references/refine.md`) the check measures five; next: an opening that fills the screen, a phone page that is too long, neighbours of unequal height.
2. **Forms:** a result still stands beside a missing name on the honey page after two passes. The check should fill a form half and look for a price or a thank-you.
3. **The check** reports its longest invented word in fixed labels and buttons as a fault; several builders lost time on it. It should count only where people's own words can stand. It also cannot open an address with a part after `#`.
4. **Table:** edit in the cells, hide columns, find "Zoé" when somebody types "zoe", find two words from two columns.
5. **Gantt and calendar:** refuse a move that breaks a rule, count in hours, one row for each person in the week.
6. **Rendered pictures:** steam looks like a hard lump, painted metal like plastic. Interiors were never compared. Mac and Linux are untested.
7. **`scripts/design-notes.mjs`** misses dates with a weekday, a missing main button in a list, uneven gaps, and windows opened from a table row. It reads dates and words only in English.
8. **`SKILL.md` has grown to about 1,750 words.** Largest models need only its first section: see whether that can stand alone.

## Every case, and what we know about it

"Judged" means blind, against others. The aim is the same everywhere: ahead of the same model without the skill, for a smaller and for the largest model.

| Case | What we know | What to do |
|---|---|---|
| **Improve a page** | Judged in four rounds. Smaller model +1.0, largest +0.6 with three drafts | Confirm on new pages (first point above) |
| **New website** | Judged in nine rounds: clearly first once, behind or level in the others, 8.1 and level in studio mode | Three drafts, both model sizes, two kinds of business |
| **New work tool** | Judged in four rounds: first twice (8.5 and 8.3), third once, level once | Three drafts, both model sizes, a tool used all day |
| **Large app, many screens** | One pair: level, our parts were not used | Repair the parts, then a smaller model, built over two sessions |
| **Copy a link or a picture** | Not judged. By our own measure 100% of the parts in place at 1440 wide, 90% at 390 | Reviewers say which one is the copy, on a computer, a phone and in motion |
| **One component, a form, checkout, login** | Never tested alone | Hidden tasks: wrong input, back button, autofill, password managers, a card that is refused |
| **Charts and reports** | Judged once, as part of an app | Ask readers a question: do they get the right number, and how fast? |
| **AI chat and assistants** | Judged once, as part of an app | Long answers, broken connection, stopping, sources, a wrong answer corrected |
| **Dark theme** | Judged once: 7.6 | Judge every page in both themes |
| **Launch page with movement** | The parts are tested, a whole page was never judged in motion | Let reviewers see a film, and the page with reduced motion |
| **Phone layout of a page** | Judged in every round, 8.6 with three drafts. Only in a simulated phone | A real iPhone and Android phone, one hand, sunlight, slow network |
| **Phone app, React Native** | A guide, never tested | Build one real screen and run it |
| **A project with its own system:** React, Next.js, Vue, Tailwind, shadcn/ui | Parts work in React; never tried inside a grown project | Add a screen to an open-source project: does it use what is there, and does it fit? |
| **Shop with many products, documentation, long article, e-mail, print** | Not tested | One page of each kind, starting with the shop |
| **Other languages and scripts** | The check tries very long words. Right-to-left, Hindi, Arabic, Chinese never tested | The same page in German, Hindi and Arabic |
| **Accessibility** | Contrast, names, keyboard and sizes are measured | A screen reader, 200% zoom, people who need it |
| **Very much or very odd data, weak computers** | The table was tried with 50,000 rows, the parts with 223 odd cases | An old laptop, a slow phone, an hour of use |
| **"Look at this and tell me what is wrong"** | Never measured | Easy to do: we have nine pages with hidden lists. How many of the 14 faults does a review name, how many does it invent? |
| **Unclear wishes, and wishes that change half way** | Never tested | A client who says "make it nicer", then changes their mind twice |
| **Which skill is called** | 24 everyday requests, once | Repeat with the new description and with more languages |

**Order:** improve a page, new website and new work tool first, because people ask for these most. Then the review, because it is cheap to measure. Then a project with its own system, the large app, and copying a link. The rest after that.

## Rules for every test

New pages by an outside agent, the skill frozen before anybody looks at them, neutral names, shuffled letters, two builds per maker, losses on record.

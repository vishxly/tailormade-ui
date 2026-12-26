# Test notes, December 2026

**Read this first.** These are small tests run by the maker of this skill, to find out what to improve. They are not proof that it is better than anything.

- One build per skill and brief. A second try could land differently, most of all where scores are close.
- The judges are AI agents of the same model family as the builders. They looked at screenshots; they did not use the pages.
- Our skill was changed between rounds. The others were tested as they were that day, and may have changed since.
- ui-ux-pro-max and frontend-design were not in round two. Other skills were not tested at all.
- Several website rules were added after round two from the judges' notes, and have not been tested since.

**In short, 26 December 2026.** With a plain page taking part to the end, the result was never worse than the same model alone: eight of eight comparisons, 8.6 on average against 8.3 and 7.8 (round fifteen). **The day before:** A smaller model makes clearly better pages with this skill (round fourteen). The largest model designs as well or better without our advice; three drafts with a blind choice and our render tool put it ahead of itself, and our check finds the faults it overlooked.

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

## Round six: eight skills and no skill at all

23 December 2026, version 0.12. The fairest round so far, and not a good one for us. An agent that knew nothing of the skills wrote two briefs (`briefs/6-lost-property-app.md`,
`briefs/6-goat-hire-website.md`) and ten hidden tasks for each. Nine builders made both pages with the same model and tools: the six most installed general UI skills,
interface-design, ours, and one builder without any skill. Three judges per brief scored pictures under shuffled letters. Testers who did not know the makers did the hidden tasks with a real mouse and keyboard.

| | Work tool, looks | Website, looks | Both | Tasks passed of 20 |
|---|---|---|---|---|
| ui-ux-pro-max | 7.9 | 8.5 | **8.2** | **19** |
| no skill | 7.7 | **8.6** | 8.1 | 17 |
| interface-design | 7.8 | 8.0 | 7.9 | 16 |
| **tailormade-ui** | **8.3** | 7.4 | 7.9 | 17 |
| impeccable | 7.5 | 8.2 | 7.8 | 18 |
| emil-design-eng and its sister skills | 7.8 | 7.4 | 7.6 | 17 |
| frontend-design | 7.2 | 7.9 | 7.6 | 17 |
| hallmark | 6.7 | 7.1 | 6.9 | 16 |
| taste-skill | 7.2 | 6.5 | 6.9 | 18 |

- **First on the work tool, shared sixth on the website.** Over both, first of nine for character (8.8, level with interface-design) and first impression (8.3), but seventh for hierarchy and eighth for clean (7.0).
- **Why the website lost.** `SKILL.md` told the agent to choose a picture drawn by code first. All three judges said that it looks like a toy. The best pages used one strong real photograph.
- **A builder without a skill came second.** So no skill here, ours included, can claim from this test that it reliably makes better pages.
- **Our builds took longer:** 38 and 39 minutes, the others 14 to 22. Our website was also the heaviest, 5.6 MB of page against 0.9 to 3.7.
- **Limits:** one build per skill and brief; AI judges and testers; the judges themselves called most gaps small. impeccable was version 4.13.1, not the newest.

## Round seven: after the first repairs, two builds each

24 December 2026. The causes named in round six were repaired, the skill was frozen, and only then an outside agent wrote two new briefs (`briefs/7-ferry-loading-app.md`, `briefs/7-costume-hire-website.md`).
Ours, ui-ux-pro-max and a builder without a skill made each page twice. Three judges and one tester per page, as before.

| Average of two builds | Work tool, looks | Website, looks | Tasks passed of 40 |
|---|---|---|---|
| **tailormade-ui** | **7.4** (7.6, 7.2) | 6.6 (6.6, 6.5) | 37 |
| no skill | 7.3 (7.9, 6.8) | 7.9 (8.2, 7.6) | 36 |
| ui-ux-pro-max | 7.1 (7.7, 6.4) | **8.1** (8.4, 7.7) | 37 |

- **Work tool: a tie.** The spread between two builds of the same entrant is larger than the gaps between entrants.
- **Website: last, clearly.** The repaired guide had set limits on the first screen and asked for one strong photograph. The others showed the goods themselves, a row of real costumes from every decade, with the
  form beside them. Ours showed a mood. It also made visitors send the finished message from their own mail, and repeated facts.
- **The lesson is about guides, not about costumes:** the builder without a skill was better than the same builder with our rules. Limits that sound wise made an able designer ordinary.
  `website.md` was rewritten once more: it no longer says what a page may contain, but what decides, and how to look at it a second time.

## Round eight: twelve websites, then a look at our own guide

24 December 2026, the same day, with the website guide rewritten after round seven. Two new briefs by an outside agent (`briefs/8-snooker-hall-website.md`, `briefs/8-phone-course-website.md`), two builds each.

| Average of two builds | Snooker hall | Phone course | Both |
|---|---|---|---|
| no skill | 8.0 | 8.1 | **8.0** |
| ui-ux-pro-max | 7.8 | 7.5 | 7.6 |
| tailormade-ui | 7.5 | 6.8 | 7.1 |

Highest for character (8.5) and lowest for clean and clear: the first screen was a clever tool that needed explaining. The best pages were a welcome.

**Then an experiment on the same two briefs:** a shorter guide with five points to keep in mind, and a still shorter one that says nothing before the first version stands. Three judges saw both
beside the pages of the others, under new letters. This is development, not proof: the guide had been changed after seeing these briefs.

| Average of two builds | Snooker hall | Phone course | Both | Clean |
|---|---|---|---|---|
| no skill | 7.5 | 7.9 | 7.7 | 6.9 |
| ours, nothing said beforehand | 7.6 | 7.8 | 7.7 | 7.9 |
| ours, five points | 8.0 | 7.1 | 7.5 | 8.1 |

- **Level with no skill now, no longer behind it,** and cleaner. One page of ours (8.8) was first with all three judges: its picture shows this one building, not the trade's usual symbol.
- What the judges still faulted in ours was repaired afterwards: grain in rendered pictures, no button in the header, an empty column beside the form. **These repairs have not been judged yet.**

## Round nine: the short guide

24 December 2026. Two new briefs by an outside agent (`briefs/9-mine-tour-website.md`, `briefs/9-voting-tool-website.md`), the skill frozen before anyone here read them. Two builds each, three judges per site, a tester for every page.

| | Mine tour, looks | Voting tool, looks | Both | Tasks passed of 40 |
|---|---|---|---|---|
| tailormade-ui | **7.9** (8.3, 7.4) | 7.4 (7.7, 7.1) | 7.6 | 36 |
| no skill | 7.1 (8.2, 6.0) | **8.5** (8.6, 8.3) | 7.8 | 35 |

- **A tie.** Ours won the site for a place and lost the site for a tool that is used on the page. There a rule of ours sent the form, which the brief wanted on the page at once, to the bottom.
  That rule now makes the difference between the two kinds of site. **The change has not been tested.**
- Ours were cleaner (8.0 against 7.2) and more even: the worst was 7.1, the worst without a skill 6.0.
- One page of ours passed only 7 of 10 tasks, mostly because it said "thank you" and "nothing has been sent" in one breath. That wording came from our guide and is changed.
- A shorter version of the guide was built once per site (6.9 and 7.7) and brought no gain. Its second pair of builds was stopped, because it could not have changed the decision.
- ui-ux-pro-max did not take part in this round.

**What can be said today:** on work tools the skill is level with the best we tested, on websites level with a good model that has no guide, with cleaner and more even pages. It cannot be said that it is the best in the world, and nobody
should say it about any skill on the strength of such tests.

## Round ten: studio mode

24 December 2026. The owner asked for more than 9 out of 10 in every point. More rules had made pages worse, so this time the way of working was changed (`references/studio.md`): three versions, a blind choice, up to three rounds of
repairs judged by fresh reviewers, a tester, last repairs. Two new briefs by an outside agent (`briefs/10-clear-ice-website.md`, `briefs/10-family-photos-website.md`). The rivals had one builder each and 90 minutes, with leave to start over; they
used 23, 25, 48 and 69. Six judges per site, each entrant first equally often, and a tester for every page.

| | Clear ice, looks | Family photos, looks | Both | Tasks passed of 20 |
|---|---|---|---|---|
| tailormade-ui, studio mode | 7.8 | **8.4** | 8.1 | **20** |
| ui-ux-pro-max | **8.4** | 7.9 | 8.1 | 18 |
| no skill | 7.9 | 8.1 | 8.0 | 16 |

- **Looks: a tie.** First with five of six judges on one site, last by a little on the other. No page of anyone reached 9.
- **Use: the best result of all rounds.** Both pages passed every hidden task. The tester inside the studio mode had found, among other things, a phone number that the builder had made up, and ten billion boxes that could be ordered.
- **The repairs work.** Eight new reviewers compared the pages before and after them, half in one order, half in the other: eight of eight chose the repaired page (7.2 to 8.4 and 7.4 to 8.2).
- **It is dear.** Written text about three to four times that of a rival, everything read, mostly pictures, about ten times. The time was the same, the effort was not: this is not a comparison of equals.
- One page per entrant and site. Two sites. AI judges.

## Round eleven: improving a page that exists

24 December 2026, version 0.13, normal mode. An outside agent wrote a working but clumsy page, 14 hidden faults and 10 things that must stay; another did the same for a website (`briefs/11-swarm-desk-improve/`,
`briefs/11-chimney-sweep-improve/`: the pages, the request and the hidden lists). Each entrant improved a copy of both, once, in about nine minutes. A tester went through all 24 points, three judges per page compared pictures without names.

| | Website, overall | faults repaired | Work tool, overall | faults repaired | Kept as it was, both |
|---|---|---|---|---|---|
| no skill | **8.2** | 13 of 14 | **7.7** | **10 of 14** | **20 of 20** |
| ui-ux-pro-max | 7.7 | **14 of 14** | 7.4 | **10 of 14** | 19 of 20 |
| **tailormade-ui** | 7.2 | 12 of 14 | 6.7 | 9 of 14 | **20 of 20** |

- **Last on both pages, with all six judges.** The clearest loss of all rounds.
- **The cause was our own guide.** `refine.md` said "Do not fix behaviour unasked", "Keep the density" and "Stop when it is good. Nobody asked for more." Our builders saw a price calculator that charges ten pounds too much and a
  search that breaks on a bracket, reported both and left them in. They also changed the looks least: the smallest text, the plainest first screen.
- Nobody repaired four faults of the work tool: a form that empties itself, impossible heights, delete without undo, focus lost after delete.
- One build per page and entrant. Two pages. AI judges and testers.
- Found later: our phone pictures were taken without a touch screen, so pages that enlarge their buttons for fingers (ours and that of ui-ux-pro-max) looked worse than they are. Corrected since round thirteen.

## Round twelve: the same test after the repair, with two new pages

24 December 2026, version 0.13.1. `refine.md` was rewritten: use the page wrongly on purpose, repair what contradicts the page's own words or loses input, ask only where the owner must choose, and make it clearly better in the
same places. It was frozen, and only then did we look at the two new pages (`briefs/12-pigeon-club-improve/`, `briefs/12-cheese-cellar-improve/`), whose authors chose the kinds of faults themselves. Everything else as in round eleven.

| | Website, overall | Work tool, overall | Faults repaired, both | Kept as it was, both |
|---|---|---|---|---|
| **tailormade-ui** | **8.5** | **7.4** | 28 of 28 | 18 of 20 |
| no skill | 7.5 | 7.3 | 28 of 28 | **20 of 20** |
| ui-ux-pro-max | 7.5 | 6.7 | 28 of 28 | 19 of 20 |

- **Website: first with all three judges, by about a point.** The opening shows the club's own bridge, hut and birds in its own red.
- **Work tool: level with no skill,** first with two judges of three. It was the easiest to read on a phone, but it folded each shelf of six places into two rows, and people know those places by where they lie.
- **Everybody repaired every fault.** These two lists were easier than those of round eleven, so the better number does not show that our guide finds more than the others.
- The testers found one new fault in ours: a menu that stays at the top covered the field one was typing in. Both points were added to `refine.md` after the test and have not been tested.
- One build per page and entrant. Two pages. AI judges and testers. Between rounds only our own skill was changed.

## Round thirteen: harder faults, repair rounds, and another loss in looks

25 December 2026. Three new pages (`briefs/13-meteorite-desk-improve/`, `briefs/13-falconry-sheet-improve/`, `briefs/13-piano-tuner-improve/`) with 14 hidden faults each, at least six of them visible only in a certain state or after a certain order of actions.
Ours was judged twice: as built, and after two rounds of repairs (a fresh reviewer, a tester, a blind choice between old and new). The rivals had up to 40 minutes, our first build 12. Four judges per page.

| Overall | Website | Record beside a list | Sheet filled in in place | Faults repaired of 42 | Kept of 30 |
|---|---|---|---|---|---|
| no skill | **8.5** | **8.2** | 7.0 | 38 | 28 |
| ui-ux-pro-max | 8.0 | 7.8 | 7.3 | 40 | 26 |
| tailormade-ui, after repairs | 8.0 | 7.3 | **7.6** | **41** | **29** |
| tailormade-ui, as built | 7.5 | 7.4 | 6.5 | **41** | **29** |

- **Looks: ours last on all three pages,** with and without repairs. On the morning of the test we had added a line to `refine.md`: "What was loud stays loud. Paler is not better." So our work tools kept the old beige ground, and nearly every judge wrote that they still look dated.
- **Function: the most faults repaired and the most things kept.** On the sheet, no skill missed four faults, wrong numbers saved without a word among them.
- **The repair rounds** brought half a point, nothing and one point. Useful, not a cure: on the website the reviewer asked for a more compact opening, and the best part of the page shrank.
- `refine.md` was rewritten once more: first a new skin, designed as freely as a new page, then the lists of what to try and what must stay.

## Round fourteen: who gains from the skill?

25 December 2026. The question of a user: if a strong model makes good pages without a skill, what is the skill for? Two new pages (`briefs/14-wig-room-improve/`, `briefs/14-miniature-railway-improve/`), 14 hidden faults each. Two builds per page and way, one for ui-ux-pro-max,
by a large model (Claude Opus 5.6) and by a smaller one (Claude Sonnet 5.6). Nobody got repair rounds. Four or five judges per page and line-up; they did not know that there were two models.

| Average of both pages | Overall | Each build | Faults repaired |
|---|---|---|---|
| **Smaller model,** tailormade-ui | **7.8** | 6.9, 7.8, 8.5, 7.9 | **56 of 56** |
| Smaller model, no skill | 6.8 | 7.0, 6.3, 6.6, 7.2 | 53 of 56 |
| Smaller model, ui-ux-pro-max | 6.8 | 6.8, 6.7 | 26 of 28 |
| **Large model,** no skill | **8.0** | 7.6, 8.0, 8.2, 8.2 | 55 of 56 |
| Large model, tailormade-ui | 7.6 | 6.7, 7.8, 7.9, 8.1 | **56 of 56** |
| Large model, tailormade-ui without its advice on looks | 7.5 | 7.2, 7.4, 7.3, 8.1 | 55 of 56 |
| Large model, ui-ux-pro-max | 7.6 | 7.4, 7.7 | 28 of 28 |

- **A smaller model gains a full point.** One of our four builds was first with all ten judges. A page of the smaller model with the skill comes near the large model without one; they were judged in different line-ups, so take that with care.
- **The largest model loses by reading us,** even without our advice on looks. The builders' logs show why: with the skill they began to design after six to ten minutes instead of four, ran the check five to ten times, and finished later, with fewer looks at their own page for the time.
- **What helps the largest model is the finish, afterwards.** The four pages it had made without a skill got one pass of ours: use the page wrongly, run the check once, repair, keep the look. It found 37 real faults, although three of the four pages had passed all 14 hidden points: very long
  words that push a phone page to several times its width, a second click that hits the next person, fares counted wrongly for `1e3`, lost keyboard focus. Failures of our own check went from 51 to 0. Two reviewers per page compared before and after without knowing which was which: six of eight saw no difference that matters, two preferred the finished one, none the old.
- **What also helps it: three drafts and a blind choice** (`references/studio.md`). Three helpers made only the first screen, with our render tool at hand; three fresh reviewers chose; one builder built that draft through and finished it with our check. One such page per job was judged with the two pages without a skill
  and the two made without our advice on looks. First with all six judges:

| | Wig room, overall | Railway, overall | Looks, both |
|---|---|---|---|
| Large model, three drafts and our tools | **8.5** | **8.6** | **9.1** |
| Large model, no skill (two builds each) | 8.0, 7.7 | 8.1, 8.3 | 7.7 |
| Large model, our skill without advice on looks (two builds each) | 7.3, 7.0 | 7.7, 7.3 | 7.2 |

  Limits: one page per job; eight helpers instead of one; these two pages were not tested against the hidden lists; they moved furthest from the old look ("still the same page": 7.7, no skill 8.9). A restart of the computer program blanked the reviewers' pictures for the railway, so that draft was chosen by one real vote, and the wig room's builder found
  some work of its interrupted first run. The gap to the pages without a skill is larger than any we measured before for this model, but it rests on two pages.
- **So the skill now says who should read what, and when** (`SKILL.md`, section 1).
- In the table the scores of the large model come from two line-ups; the pages without a skill were in both and got 8.0 each time.
- Two pages of one kind of job, improving what exists. AI judges and testers.

## Round fifteen: never worse than without the skill

26 December 2026. The rule from `ROADMAP.md`, built into `references/studio.md`: a plain page, made without this skill, takes part to the end; ours goes on only when fresh reviewers prefer the finished page; every later step has to win too. Four new jobs by outside agents (`briefs/15-…`): two pages from nothing,
two to improve. Against it: the same model alone, twice (one of them is the plain page that took part), and ui-ux-pro-max. All by Claude Opus 5.6, everybody had 40 minutes for a page. Four judges and a tester for each.

| Overall | **tailormade-ui** | alone, first | alone, second | ui-ux-pro-max | What went on |
|---|---|---|---|---|---|
| New website (honey house) | **8.7** | 8.7 | 8.4 | 7.7 | the plain page, 3 of 3 votes |
| New work tool (tower clocks) | **8.7** | 8.6 | 7.6 | 7.4 | ours, 2 of 3 |
| Improve a website (fairground hire) | 8.5 | 8.3 | 8.3 | **8.8** | the plain page, 3 of 3 |
| Improve a work tool (dye kitchen) | **8.5** | 7.7 | 7.2 | 7.2 | ours, 3 of 3 |
| **Average** | **8.6** | 8.3 | 7.8 | 7.8 | |
| Hidden points passed of 56 | 51 | 50 | 49 | **52** | |

- **The rule holds: in eight of eight comparisons ours was at least as good as the same model alone,** by 0.03 to 1.3 points. The smallest leads are ties: there the plain page itself went on, and only the finishing pass was ours.
- **It was needed.** Our drafts won three of four first votes clearly, one by two to one, and then lost on two of four jobs as finished pages. Without the rule we would have delivered the weaker page twice.
- **Lost to ui-ux-pro-max on the fairground page,** with all four judges: our phone menu hid five of nine links in a row that scrolls sideways. Our reviewers' words never reached the finisher.
- **Hidden points: no advantage.** The finishing pass missed a price beside a name that was not there, silent limits of 50 and 60 letters, and messages that vanish after five seconds. All of it is now in `references/refine.md`, section 3.
- It takes about 15 helpers instead of one. One job of each kind. AI judges and testers.

**The repair, the same day.** The finishing pass now starts with a fresh reviewer who names the best thing, which stays, and the worst three to five, and its list of things to try is longer. One such pass over our four pages, judged by three new judges for each against the state before and ui-ux-pro-max:

| Overall | Before | **After** | ui-ux-pro-max |
|---|---|---|---|
| New website | 8.4 | **8.7** | 7.9 |
| New work tool | 8.3 | **8.7** | 7.4 |
| Improve a website | 8.0 | **8.7** | 8.5 |
| Improve a work tool | 8.0 | **8.4** | 7.5 |
| **Average** | 8.2 | **8.6** | 7.8 |
| Hidden points of 56 | 51 | **53** | 52 |

First with all twelve judges, the fairground page too. Two limits: the list was made longer after we had seen what the testers found on these very pages, so the hidden points say little; and these judges saw three versions, the others four, so the two tables cannot be compared with each other.
One of the missed points, pale words on a picture, the check can now measure itself; it found two such places on our own landing page.

## Where is the top of the scale?

26 December 2026. Our judges have never given a page 9.5, so we asked what they give to pages that professionals admire. Three new judges saw six pages under shuffled letters, with the request to judge each for its own purpose, not for its size or name: Stripe, Linear and Apple's AirPods Pro as they were that day,
and three from round fifteen, the honey house.

| | Overall | Looks | Clear | Phone | Craft |
|---|---|---|---|---|---|
| Honey house, tailormade-ui after the second finishing pass | **9.0** | 8.9 | **9.3** | **9.2** | 8.7 |
| Stripe | **9.0** | **9.3** | 8.4 | 8.8 | **9.1** |
| Apple, AirPods Pro | 8.6 | 9.0 | 8.6 | 8.0 | 8.4 |
| Linear | 8.5 | 8.6 | 7.9 | 8.2 | 9.0 |
| Honey house, the same model alone | 8.4 | 8.4 | 8.7 | 8.6 | 8.1 |
| Honey house, ui-ux-pro-max | 8.4 | 8.2 | 9.1 | 8.7 | 8.0 |

- **About 9 is the practical top of this scale.** A 9.5 overall would mean clearly more than Stripe gets.
- **This does not say that our page is as good as Stripe's.** Judges saw still pictures; the famous pages live from movement and film, and in our pictures some of Apple's and Linear's media had not appeared. A page for one small business has an easier task. AI judges.
- A page's mark depends on what stands beside it: the same honey page got 8.7 among its rivals and 9.0 here.

**The climb.** The same honey page then went through three bold rounds (`references/studio.md`, "The climb"). Every round had to win: 3 votes to 0, three times. Then four new judges saw it beside its own state before and the famous pages again:

| | Overall | Looks | Clear | Phone | Craft |
|---|---|---|---|---|---|
| **Honey house after three rounds** | **9.2** | **9.4** | 8.9 | **9.3** | 9.0 |
| Stripe | 9.0 | 9.2 | 8.5 | 8.9 | 9.0 |
| Honey house before | 8.8 | 8.5 | **9.3** | 9.0 | 8.6 |
| The same model alone | 8.6 | 8.5 | 9.0 | 8.8 | 8.3 |
| Apple, AirPods Pro | 8.5 | 8.9 | 8.6 | 7.9 | 8.3 |
| Linear | 8.5 | 8.6 | 8.0 | 8.2 | 8.9 |

First with four of four judges. It became clearly more beautiful and a little less clear: the price form comes later now, and all four judges named the empty half beside it.

**A fourth round** went through the counted list "What reviewers mark down most" (`references/refine.md`) and the new measurement of empty areas. It won 3 to 0. Four more new judges, again first with all four:

| | Overall | Looks | Clear | Phone | Craft |
|---|---|---|---|---|---|
| **Honey house after four rounds** | **9.2** | **9.3** | **9.3** | **9.1** | **9.0** |
| After three rounds | 8.9 | 9.2 | 8.7 | 9.0 | 8.5 |
| Stripe | 8.8 | 9.0 | 8.4 | 8.7 | 8.7 |
| Apple, AirPods Pro | 8.4 | 8.9 | 8.3 | 7.7 | 8.2 |
| Linear | 8.3 | 8.3 | 7.9 | 8.0 | 8.7 |
| The same model alone | 8.0 | 7.9 | 8.8 | 8.3 | 7.8 |

**Two more rounds with references from the internet.** One agent studied seven pages of other makers, six of them with awards, wrote down what they do and what ours lacked; nothing was copied. Round five won 2 to 1, round six 3 to 0. Four new judges then saw the page beside three of those pages, chosen by the agent because they are close to the job and photograph well:

| | Overall | Looks | Clear | Phone | Craft | Award |
|---|---|---|---|---|---|---|
| **Honey house after six rounds** | **9.3** (9.3 four times) | **9.4** | **9.3** | **9.2** | **9.2** | |
| Stripe | 8.9 | 9.0 | 8.6 | 8.7 | 9.0 | |
| Honey house after four rounds | 8.8 | 8.9 | 9.0 | 8.7 | 8.6 | |
| House of Honey (an interior designer) | 8.6 | 9.1 | 8.0 | 8.5 | 8.4 | Awwwards Site of the Day, July 2026, jury 7.33 |
| De Luxbury Sea Farm | 8.1 | 8.6 | 7.4 | 7.9 | 8.5 | nominee |
| Farm Minerals | 7.4 | 8.3 | 7.1 | 6.8 | 7.1 | Awwwards Site of the Day, February 2026, jury 7.42 |

First with four of four judges. **Two things to know.** Juries of professionals give much lower marks than our AI judges: the Site of the Day winners read for this got 7.27 to 7.44 of 10, so our 9.3 is no jury mark. And those pages live from movement and film, which still pictures do not show; Farm Minerals has empty stretches in a picture that are full on the screen.

The first page of ours above 9 in every point. The marks of different line-ups cannot be compared, the distances can: 0.2 ahead of Stripe after three rounds, 0.45 after four and after six, 1.2 ahead of the same model alone. **What this is not:** one page, one try, four judges who are AI agents and saw still pictures. Stripe's page lives from movement, serves millions
and has a far harder job. The people drawn on our page are invented; a real client would have to replace or approve them.

**The same climb for a work tool.** The tower clocks tool of round fifteen, three rounds, with principles from six admired tools (among them Flighty's airport board, Things and Raycast). The rounds won 2 to 1, 2 to 1 and 3 to 0. Four new judges:

| | Overall | Looks | Clear | Phone | Craft | Hidden tasks of 14 |
|---|---|---|---|---|---|---|
| **After three rounds** | **8.9** | **9.0** | **9.0** | **8.8** | 8.6 | 13 |
| After two rounds | 8.8 | 8.9 | 8.9 | 8.5 | **8.8** | |
| Before the climb | 8.5 | 8.5 | 8.8 | 8.0 | 8.3 | 13 |
| The same model alone, first and second | 8.1, 7.7 | 7.7, 7.5 | 8.7, 7.9 | 8.6, 8.3 | 7.7, 7.8 | 13, 13 |
| ui-ux-pro-max | 7.7 | 7.3 | 8.1 | 8.1 | 7.7 | **14** |

All four judges put both climbed states before everything else, two the last one first, two the one before it: the third round brought next to nothing. The gain is smaller than for the website, and 9 is not reached. The decoration went, the urgent clocks became the list itself, the chart became busier. **And it works no better than before:** still 13 of 14 tasks,
the tester met four new faults (a double tap on the phone lands on the next clock's button), and our own check lists 20 failures, 11 of them texts that run out of their box when a very long word is put in. A finishing pass has to follow a climb.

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

The first look at this kind of work; rounds eleven and twelve are the judged ones. Not judged. A fresh agent got a small, cheap-looking booking page, "polish it, do not move things", and a second page that shares its stylesheet. It kept every place, word and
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

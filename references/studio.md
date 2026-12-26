# Studio mode: when a page has to be the best you can make

**When:** the user asks for it ("studio mode", "as good as it gets", "take your time, it matters"), or agrees when you offer it for a launch or a main page. It takes three to four times as long and uses
many times as much, because every reviewer looks at every picture; say so once. For everything else the quick way is right.

**Why it works:** the same builder makes pages of very different strength from one brief, and does not see it: in a blind test one brief gave the same builder an 8.2 and a 6.0. So: make three, let someone who did
not build them choose, and repair what outsiders see. More rules do not do this; more eyes do. In the test of this way of working eight of eight fresh reviewers preferred the page after the repairs, by about one point, and the finished
pages passed all 20 hidden tasks. They were not judged more beautiful than those of good rivals with time on their hands: do not promise that.

Use subagents for builders, reviewers and testers if you have them: they start without your thoughts. Without them do one step after another, and judge only from the pictures. Everything goes into
`studio/` beside the project and is deleted at the end.

## 1. The brief, untouched

Write the user's own words into `studio/brief.md`, with every fact, and nothing you thought of. Everyone gets this file. Decide nothing here.

## 2. Three versions

Three builders make the whole page, each alone, in `studio/a`, `studio/b`, `studio/c`. They get the brief, the technical limits, "Facts about pictures" and "Facts about forms" from `website.md`, and one question to start from:

- **a:** What would a stranger tell a friend about this page tomorrow?
- **b:** What is the shortest and calmest way to what people came for?
- **c:** What can only this customer show or say?

No design rules, no word about the others, no sample to follow. They look at their own page at 1440 and 390, use it once, and stop.

## 3. The choice

`node <skill>/scripts/studio.mjs shoot studio/round1 studio/a studio/b studio/c` photographs them alike and makes a folder for each reviewer (`1`, `2`, `3`),
in which the versions are called A, B, C in another order each time. Three fresh reviewers get their own folder, the brief and the **reviewer's card** below. Only then `studio.mjs reveal studio/round1 2B`. The version
with the best sum of ranks goes on. From the others take at most two things, and only those that at least two reviewers named as better.

## 4. Repair, and compare again

Repeat up to four times:

1. `studio.mjs keep studio/a studio/a-1` saves the present state.
2. The builder gets the reviewers' faults, worst first, and repairs the *cause*. A weak section is made anew, not polished. Nothing else changes.
3. `studio.mjs shoot studio/round2 studio/a-1 studio/a --reviewers 2`, and two **fresh** reviewers say which is better, without knowing which is new. The new one stands first for one of them and last for the other. If it is the old one, go back to it and try another way.
4. Stop when every point is 9 or more, or when two rounds bring nothing.

## 5. Use it

A tester who has seen neither code nor talk writes ten tasks from the brief alone, before opening the page: the main job, the deciding facts, a mistake and its repair, empty and wrong input, keyboard only, the
phone, an 80-letter word, honesty. Then does them with a real mouse and keyboard. Repair every failure. Last, `app-check.mjs` with `--site` for a website.

## Three drafts beside a plain page: never worse than without this skill

For any page whose look matters, new or improved, and for every model. The same model with the same brief was judged 6.7 once and 7.8 once and cannot tell which of the two it is having; and advice can cost more than it brings. So a plain page, made without this skill, takes part to the end,
and ours goes on only where fresh eyes prefer it. About a dozen helpers; say so once.

1. **The plain page.** A fresh helper makes the whole page from the user's words (and the page as it is, if there is one), into `drafts/plain`. It gets nothing from this folder and does not know that there are others.
2. **At the same time, two drafts of only what one sees first,** on a computer and on a phone: the opening of a website, the main screen of a tool with its real entries. `drafts/b` and `drafts/c`, each by a fresh helper who gets the user's words, about ten minutes, the tools (`render.md`, `photos.mjs`) and one question:
   - **b:** What would a stranger tell a friend about this page tomorrow?
   - **c:** What can only this customer show or say, and how does it look when it is real?

   A page that exists keeps its signature colour at the top, its menu in sight without scrolling, the labels where they stand: give the helpers the paragraph "In its place means" from `refine.md`.
3. **The choice.** `node <skill>/scripts/studio.mjs shoot drafts/round drafts/plain drafts/b drafts/c --reviewers 3 --first`. Three fresh reviewers, each with their own folder and the user's words: "Which one would you have built, for these people? What is its best thing, which must survive, and its worst, which must go?" Then `reveal`.
4. **Plain has won?** It is built already: go to 6. **Otherwise build the chosen draft through.** Its best thing stays as large and as strong as it was. Every further picture is as good as the first one, or there is none. Everything below keeps the level of the first screen.
5. **The whole pages against each other:** `shoot drafts/final drafts/plain drafts/ours --reviewers 3`, "Which one serves this client better, on the computer and on the phone together? The best thing of each, and its two or three worst, with the place." Ours goes on with at least two of three votes. Otherwise the plain one does.
6. **The finishing pass** on the winner (`SKILL.md`, section 1), with the reviewers' words: its best thing stays untouched, its worst things are repaired first, above all what is hidden or hard on the phone. `keep` it first, then two fresh reviewers compare. If one prefers the older state and none the newer, go back to it, and repair only what nobody can see.
7. Say in the report which one won, with the votes. Delete `drafts`.

Without helpers make the plain page first, then a second one from question c, and choose from the pictures alone, on another day if you can. That is weaker: say so.

## The climb: from good to the page one shows around

When a good page stands and the user wants the best there is. In our test one page went from 8.8 to 9.2 in three rounds, each round won three votes to none, and in the end it stood before Stripe's own page with four of four judges (`evals/results.md`). About eleven helpers and 25 minutes for each round; say so.

1. `studio.mjs keep page page-1`, `studio.mjs shoot climb/1 page --reviewers 2`.
2. **Two fresh reviewers,** both with the client's words: "This is a good page, about an 8.5. What separates it from the one page of the year that everybody in the trade shows to others? Not small repairs: the four to six steps that would change most, boldest first, one of them for the phone. A section or a picture may be made anew; the facts and
   what the client asked for stay. And its best thing, which must stay at least as strong." One looks at pictures, drama, rhythm and one unforgettable moment, the other at craft, type, order, use, and at sections that are merely correct.
3. **One builder** chooses the two or three steps that change most and does them completely, at the level of the best thing on the page. What would make the page fuller without making it better is left out. `app-check.mjs` at the end.
4. **Three fresh reviewers** choose between old and new without knowing which is which. With two of three votes the new one stays, otherwise go back.
5. **With references,** once the page is good (round five and six in our test, half a point): one helper finds five to seven pages that won awards or are widely admired and are close to the job, looks at the real pages, and writes down what they *do*: sizes, air, pace, how one screen hands over to the next, the one moment nobody forgets, how the useful part is reached.
   Then: which of these does ours lack, and how would each look here, in our own material? The builder and the reviewers get the principles. Nothing is taken over, neither text nor picture, code or layout.
6. Again from 1, three to six rounds. The last one goes through "What reviewers mark down most" in `refine.md` instead: boldness costs a little clearness (9.3 to 8.9 in our test), and this brings it back.

**Afterwards always the finishing pass** (`SKILL.md`, section 1). Bold rounds make new faults: after three of them our work tool still failed one hidden task of fourteen and had four faults it did not have before. For a tool two bold rounds are enough; the reviewers look as somebody who is called away every ten minutes, and ornament counts as a fault.

What the climb adds is drawn or told by you: people, scenes, a machine. Say in the report what the client has to check or replace.

## Repair rounds, for a page that already stands

Studio mode without the three versions, for a page you have just built or improved. It costs more than the page itself; say so, or do it when asked for the best. On three test pages it brought half a point, nothing and one point out of ten.

1. `studio.mjs keep page page-1`, then `studio.mjs shoot rounds/1 page --reviewers 1`. When a page was improved, photograph the page before as well, into another folder.
2. At the same time, both without your thoughts:
   - **a fresh reviewer** gets the pictures, the user's words and this: "What is the best thing on this page? It must not become smaller or paler. What looks timid, boxed in or dated? And what keeps this page from being a 9 that one would show to others? Six to eight faults, worst first, at least three of them on the phone. For each: where, what a person thinks or
     does because of it, the exact change. If a page before is there: what was lost that people steer by?"
   - **a tester** uses the page wrongly, with a real mouse and keyboard: the list in `refine.md`, section 2, above all what shows only in a certain state, after a certain order of actions, or with certain entries.
3. Repair the causes. What must stay, stays. `app-check.mjs` again.
4. `studio.mjs shoot rounds/1b page-1 page --reviewers 2`: two fresh reviewers say which is better, not knowing which is new. If both prefer the old one, go back to it.
5. A second round from 1 with a new reviewer. Stop when a round brings nothing, or after three.

## 6. The report

In a few lines: what was chosen and why, the last scores point by point, what outsiders still find weak, what the user must supply. Give the scores as they are. Never ask a reviewer to be kind, never leave out a low one.

## The reviewer's card

> You are choosing for a demanding client. You see only pictures; you do not know who made them or how, and do not try to find out. Read the brief, then look at the first picture of every version, in any order, and write down what you saw in one
> second. Then look at all the others.
>
> Score each version from 1 to 10 for *first impression, clear, hierarchy, clean, craft, character, phone, principles* (usability and accessibility as far as pictures show) and *overall*. 5 is ordinary paid work, 7 is good, 9 is what you
> would show to others as an example. Use the whole range. Most pages are not a 9.
>
> For each version: the one thing it does best, and its three to five worst faults. For every fault: **where** it is, **what** a visitor thinks or does because of it, and **the exact change**. A fault without a place does not count.
> Is the brief met to the letter: does what the owner wants people to do stand where the owner wants it?
> Rank the versions without ties, and say how sure you are.

## For work tools

The same way. Add the open record and the state after the main action to the pictures: `--also "index.html?item=7"`. The starting questions are: *a* what must never be overlooked, *b* what is the fewest steps for the job done most
often, *c* how does this work look in the world, drawn true to scale.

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

## Three drafts, one chosen: the small studio

For any page whose look matters, new or improved, when the whole studio would be too much. It guards against the weak day: the same model with the same brief was judged 6.7 once and 7.8 once, and cannot tell which of the two it is having.

1. **Three drafts of only what one sees first,** on a computer and on a phone: the opening of a website, the main screen of a tool with its real rows. In `drafts/a`, `drafts/b`, `drafts/c`, each an `index.html`, each by a fresh helper who gets the user's words, the page as it is if there is one,
   and nothing about the others. No finish below the first screen, no script beyond what shows. Without helpers make them one after the other: three ideas, not three shades of one.
2. `node <skill>/scripts/studio.mjs shoot drafts/round drafts/a drafts/b drafts/c --reviewers 2 --first`
3. **Two fresh reviewers,** each with their own folder and the user's words: "Which one would you have built, for these people? What is its best thing, which must survive, and its worst, which must go?" Then `reveal`. If they disagree, a third decides.
4. **Build that one through.** The best thing stays as large and as strong as it was in the draft. Take nothing from the others, except one thing that both reviewers named. Everything below keeps the level of the first screen. Then section 4 of `SKILL.md`, and delete `drafts`.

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

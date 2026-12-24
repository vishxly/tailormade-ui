# States: everything a screen can be besides full

Most screens are designed once, full of good data. People meet the other states when they are new, in a hurry or in trouble, so
that is where trust is won. Before building, write the list; beside each one: designed, or why it cannot happen.

`first time · cleared · no match · loading · part of it failed · all of it failed · no access · out of date · too many · the end`

## Empty is three things

| | It says | It offers |
|---|---|---|
| Nothing yet | What will live here | Make one, or bring them in |
| All done | That it is done, calmly | Nothing, or what comes next |
| No match | What was looked for: "Nothing for 'quarterly'" | Clear the search |

- Check *loading* before *empty*. "No projects yet" that flashes by while the list loads is the commonest fault of all.
- The frame stays: table header, filters, tabs. A tab with nothing in it stays a tab.

## Records have holes

- No picture: the same box with initials. Take the first letters of the first and last word (with `Intl.Segmenter`, so an emoji or `Ó` survives), skip Jr and III.
- Never on screen: `undefined`, `null`, `NaN`, `Invalid Date`, or 0 for a number that failed to arrive. Leave the number out.
- An empty title is "Untitled". A missing optional line is simply not there; a dash is noise.
- Text by people is shown as typed: `textContent`, never `innerHTML`.
- Fourteen tags are six and "+8". Mark the person's own row with "You", without a Remove button.
- Look at a list with every status in it at once.

## When it fails

- **Say it where it would have been.** A list that did not load says so inside the list, with Try again. A toast for that is gone before it is read.
- **One part, one failure.** A broken chart does not take the page away.
- **By kind:** offline waits and goes on by itself; a server fault offers Try again; too many requests says when; signed out asks to sign in and comes back
  to the same place; no access says who can give it; gone says so and leads back.
- Reading may repeat by itself up to three times with growing pauses. Writing repeats by itself only if doing it twice is harmless.
- Try again runs inside its button; what is on screen stays. After the third time, offer another way.
- **Keep what was typed,** after an error, a reload and a lost session. Longer text saves itself as a draft, and says so quietly.
- A background save that failed stays marked beside the title until it works. It is never only a toast.

## Changes that were shown too early

- Showing the result at once is right for small things that can be taken back. If the server says no, the old value returns *with a word about it*.
- Something deleted stays dimmed until it is really gone. A row that vanishes and comes back frightens people.
- Two people edit the same thing: save with the version you loaded. On a clash say who changed it and when, and let them choose. Never overwrite in silence.

## Waiting

- Under 0.3 s nothing; then a mark that stays at least 0.4 s, so it does not flash. From two seconds also words for what is happening; from ten "3 of 50" with Cancel; unknown: the time so far.
- Never a made-up percentage. Every wait ends, in success or in words, at the latest after 30 silent seconds.
- Waiting for *the person* is not loading: show the question.

## Old, full, finished

- A stored price, balance or status says from when it is.
- Offline: what needs the network is off or in a visible queue.
- New things arriving above what is being read wait behind "3 new".
- A list that loads more says when it is over. If page 4 fails, pages 1 to 3 stay.
- A finished order or form gives the number, what happens next and when, something to keep, and survives a reload. "Success!" is not a page.
- Before a session ends: a warning, 20 seconds or more, one button to stay.

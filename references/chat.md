# Chat with an assistant

Working part: `assets/app/chat.js` with `chat.css`. Used for real in `examples/app/ask.html` and, with charts and bookings inside
the answers, in `examples/pottery-studio/assistant.html`. If the project already has shadcn/ui,
AI Elements or the like, keep those and match the behaviour below.

## Before the chat

Ask whether it should be a chat at all. One question with one kind of answer is a search box. A fixed job ("summarise this contract") is a button on the
contract. Chat is right when people cannot know in advance what they will ask.

Then give it a place: beside the work (a panel that knows what is open) is usually better than a page of its own.

## What people judge it by

1. **It never jumps, and the question stays in sight.** A new question moves to the top and its answer grows below it, so people read from the
   start instead of chasing the end. "Latest" goes to the end. An earlier conversation opens the same way: at the last question, whole.
2. **Stop always works,** by button and Escape, and really cancels: pass `signal` to `fetch`. What was written stays.
3. **It shows its work, briefly.** Steps while it works ("Reading open orders, 23"), folded to one line when the answer starts. Real
   steps only; an invented one is a lie people find out.
4. **Claims have sources** next to the claim, opening the real record. "It can be wrong" in small print does not replace them.
5. **It asks before it acts.** Sending, paying, deleting, changing: show exactly what will happen, the full text of the message, and two
   plain buttons ("Send 3 emails", "Do not send"). Never a preselected yes that Enter would confirm.
6. **It asks when it must,** with choices to pick from, not a paragraph of questions.
7. **Nothing is lost.** The draft survives a reload, a failed answer offers "Try again", an earlier message can be changed.
8. **Answers use the product's own parts.** A table, a chart, a card for an order: `reply.show(node)`. A list of late orders in prose is a failure.

## Look

- No sparkles, no purple glow, no robot face, no "How can I help you today?". It is a part of this product, in its colours and typeface.
- The answer is plain text on the page, up to about 720px wide. Only the person's own words sit in a bubble.
- First screen: one line and three or four real questions this product can answer now, each with what it will look at.
- Pressed state, focus and Stop matter more than any loading animation. One quiet moving word is enough.

## Safety

- Treat everything the assistant writes as text. `rich()` builds the page itself, opens only web and mail links, and never loads a picture
  named in an answer: a picture address can carry private data out.
- Text in a document it reads may try to give it orders. That is why point 5 sits in the interface, not in the prompt.
- Keep the key on your server. The page talks to your server only.

## Test by hand

Send with Enter; Shift + Enter makes a line. Scroll up while it writes. Stop it halfway. Cut the connection. Paste a picture. Paste 2,000 words.
Ask for a wide table on a phone. Reload with a half-written message.

Build a product landing page for **Sendwell**, a service that delivers webhooks for developers.

"Make it as clean and stunning as this one: https://ui.aceternity.com/page-preview/product-landing-page". It is a reference for the level of finish, not a layout to copy: Sendwell needs a page of its own.

Who: backend developers and engineering leads at small and middle-sized software companies. Their own webhook code drops events, retries badly, and nobody can say what happened to one event. Main action: start free. Second: read the docs.

Real facts to use (do not invent others: no customers, quotes, logos, uptime figures or awards)
- Send one API call; Sendwell delivers it to every endpoint that subscribed.
- Retries for up to 3 days with growing gaps: 5 s, 1 min, 10 min, 1 h, 6 h, then every 12 h. Any attempt can be sent again by hand.
- Every attempt is kept for 30 days: request, response, status code, time taken.
- Each message is signed; customers check it with one line of code. Libraries for Node, Python, Go, Ruby and PHP.
- A ready-made page your own customers can use to add endpoints, choose events and see their deliveries, in your colours.
- When an endpoint keeps failing for 24 hours it is paused and its owner is told by email.
- Test mode sends to a local machine through the command line: `sendwell listen 3000`.
- Price: free for 10,000 messages a month. Then $29 a month with 100,000 included, and $0.20 per extra 1,000. Self-hosted: talk to us.

No screenshots, photographs or logo were supplied. The product may be shown as real working HTML.
Works on a phone and a desktop, and with the keyboard. Light theme is enough.

Deliver one `index.html` with its own files beside it. Plain HTML, CSS and JavaScript, no build step and no installed packages. Web fonts by link are fine.

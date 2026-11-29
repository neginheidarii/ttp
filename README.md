# The TEACH Project website

A React site for The TEACH Project (Training & Education for All Children): a scroll-told home page,
events with ticket sales, projects with a map, donations (one-time and monthly), a volunteer form,
a blog and newsletter sign-up.

Built with Vite, React 18 and React Router. The forms and payments run on small serverless functions
in `/api`, ready for Vercel. Linted with ESLint, formatted with Prettier, tested with Vitest and
Testing Library, and checked on every push by GitHub Actions.

## Run it locally

You need Node.js 20.19 or newer (`.nvmrc` pins 22; run `nvm use`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173. The functions in `/api` run inside the dev server, so everything works
locally without extra tools.

## Scripts

| Command                 | What it does                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| `npm run dev`           | Dev server with the `/api` functions                              |
| `npm run build`         | Production build into `dist`, plus `sitemap.xml` and `robots.txt` |
| `npm run preview`       | Serve the production build locally                                |
| `npm run lint`          | ESLint, including React hooks and accessibility rules             |
| `npm run format`        | Format everything with Prettier                                   |
| `npm test`              | Run the test suite once                                           |
| `npm run test:watch`    | Re-run tests as you edit                                          |
| `npm run test:coverage` | Tests with a coverage report in `coverage/`                       |
| `npm run check`         | Everything CI runs: lint, format check, tests, build              |

Run `npm run check` before pushing. The same steps run in `.github/workflows/ci.yml` on every push
to `main` and every pull request.

## Tests

Tests live in `tests/`, mirroring the source folders:

| Folder             | Covers                                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/lib`        | Calendar links and .ics invites (including time zones), money and date formatting, validation                                                                  |
| `tests/content`    | Content edits: unique ids, valid ticket prices, every `/media` file referenced actually exists                                                                 |
| `tests/api`        | Every endpoint with Stripe, Resend and Mailchimp faked: validation, demo mode, prices taken from the server, webhook signatures and duplicate-email protection |
| `tests/components` | Every route renders; the ticket flow; the volunteer role picker and form                                                                                       |

No test talks to a real service or needs keys.

## Demo mode

With no keys in `.env.local`, the whole site still works end to end, but nothing is charged, saved
or sent. Each form finishes with a clear "not connected yet" message instead. Add keys one service
at a time; each feature switches to live as soon as its keys are present.

| Feature                                         | Service   | Keys                                                                    |
| ----------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| Donations, ticket sales                         | Stripe    | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (ticket emails)            |
| Newsletter sign-up                              | Mailchimp | `MAILCHIMP_API_KEY`, `MAILCHIMP_SERVER_PREFIX`, `MAILCHIMP_AUDIENCE_ID` |
| Volunteer applications, free event registration | Resend    | `RESEND_API_KEY`, `FROM_EMAIL`, `TEAM_INBOX`                            |

Keep keys in `.env.local` (never committed) or in your host's environment settings. Don't paste them
into chat tools, tickets or documents.

## Connecting the services

### Stripe (donations and tickets)

1. Create a Stripe account and turn on test mode.
2. Copy the secret key (starts with `sk_test_`) from Developers > API keys into `STRIPE_SECRET_KEY`.
3. Try a donation with the test card 4242 4242 4242 4242, any future date and any CVC.
4. Under Settings > Customer emails, turn on receipts for successful payments.
5. Under Developers > Webhooks, add an endpoint `https://<your-domain>/api/stripe-webhook` listening to
   `checkout.session.completed`, and copy its signing secret into `STRIPE_WEBHOOK_SECRET`. This sends
   each ticket buyer their ticket email with calendar buttons and an .ics invite (needs Resend too).
6. When you're ready to go live, swap in the live key (`sk_live_`) and create the same webhook in live mode.

Monthly donations become Stripe subscriptions, so donors can be managed in the Stripe dashboard.
Ticket purchases appear under Payments, labelled with the event and tier; export them for your guest list.

### Mailchimp (newsletter)

1. In Mailchimp, go to Profile > Extras > API keys and create a key.
2. The server prefix is the part after the dash in the key (for example `us21`).
3. The audience ID is under Audience > Settings > Audience name and defaults.

Sign-ups are tagged `newsletter`. Volunteers who opt in are tagged `volunteer`.

### Resend (volunteer and registration emails)

1. Create a Resend account and verify your sending domain.
2. Set `FROM_EMAIL` to an address on that domain, for example `The TEACH Project <hello@yourdomain.org>`.
3. Set `TEAM_INBOX` to the address that should receive applications and registrations.

Volunteer applications arrive with the applicant as the reply-to address, so you can reply directly.
Free-event registrants also get a confirmation email.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. Import it in Vercel. It detects Vite automatically (build: `npm run build`, output: `dist`).
3. Add the environment variables from `.env.example` under Project Settings > Environment Variables.
   Set `SITE_URL` to your live address (for example `https://theteachproject.com`), or leave it blank to use the current domain.
4. Deploy. `vercel.json` makes page links like `/events` work on refresh, and sets security headers
   (a Content Security Policy, HSTS, no framing) and long-lived caching for built assets.
5. If you add a third-party script or embed (analytics, a video player), allow its domain in the
   `Content-Security-Policy` header in `vercel.json`, or the browser will block it.

To host somewhere else, the React site is a standard static build (`dist`), and each file in `/api`
is a plain `(req, res)` handler that can be moved to Netlify Functions or a small Node server.

## Editing content

Everything the site says lives in `src/content`, so most updates don't touch any components.

| File          | What it controls                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `site.js`     | Site address, contact email, charity number, currency, time zone, social links, donation amounts |
| `partners.js` | Partner NGOs, the featured partner, and the donation form's "Where should it go?" list           |
| `events.js`   | Events, dates, venues and ticket prices (in cents). Past events drop off automatically           |
| `history.js`  | The Events page timeline and past-event stories                                                  |
| `projects.js` | Projects and their map pins (latitude and longitude)                                             |
| `posts.js`    | Blog posts                                                                                       |

Images and video live in `public/media`. Reference them as `/media/file-name.jpg`.

## Project structure

```
.github/workflows/   CI: lint, format check, tests, build
api/                 Serverless functions: donate, tickets, subscribe, volunteer, stripe-webhook
api/_lib/            Shared server code: Stripe, Resend, Mailchimp, HTTP helpers, email templates
public/media/        Photos, video loops, logos, the world map
scripts/             Vite plugins: local /api server, sitemap and robots.txt
src/components/      Nav, footer, dialogs, forms, map, error boundary and other building blocks
src/content/         Editable site content
src/lib/             Shared helpers: API calls, calendar, formatting, validation, hooks
src/pages/           One file per page (loaded on demand, except Home)
src/styles/          Brand tokens, base styles, components, pages
tests/               Vitest suites, mirroring the folders above
```

## Before launch

- Replace every value in [square brackets] in `src/content`. Run
  `grep -rn "\[" src/content` to find them: venue and city for each event in `events.js`,
  regions, years and contacts in `projects.js`, and partner details in `partners.js`.
- Replace the EXAMPLE events and SAMPLE blog posts.
- Check `url` in `site.js` matches the live domain (it drives the sitemap and social previews).
- Set real event dates, venues and prices, and real map coordinates for each project.
- Set the contact email, charity number and social links in `site.js`.
- Check `currency` and `locale` in `site.js` (for example `cad` and `en-CA` for Canadian dollars).
- Confirm tax receipt requirements for your registration and add the right wording to the Donate FAQ.
- Fonts: the site uses Avenir Next when installed, with Nunito Sans as the web fallback. To serve
  Avenir to everyone, add licensed web font files to `public/fonts` and an `@font-face` rule in `src/styles/tokens.css`.
- Replace the sample blog posts, and check you have consent for every photo and video of children.
- Run a test donation, a ticket purchase and a volunteer application with test keys.

## Good next steps

- A headless CMS (for example Sanity or Contentful) if non-developers will edit events and posts often.
- Analytics, and a cookie notice if your analytics tool needs one.

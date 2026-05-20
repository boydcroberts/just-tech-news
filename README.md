# Just Tech News

![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat&logo=express&logoColor=white)
![Handlebars](https://img.shields.io/badge/Handlebars-6.x-f0772b?style=flat&logo=handlebarsdotjs&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6.x-52B0E7?style=flat&logo=sequelize&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.x-4479A1?style=flat&logo=mysql&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-30.x-C21325?style=flat&logo=jest&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat)

Just Tech News is a full-stack tech-news discovery app built with Express, Handlebars, Sequelize, and MySQL. Users can create an account, publish links, tag stories by topic, search the feed, discuss posts, and upvote stories in a focused Hacker News-style workflow.

Live deployment: [https://just-tech-news.vercel.app](https://just-tech-news.vercel.app)

## Screenshots

![Desktop homepage](docs/screenshots/desktop-home.png)

![Mobile discovery feed](docs/screenshots/mobile-discovery.png)

## What It Does

- Lets users sign up, log in, and keep an authenticated session.
- Lets authenticated users create, tag, edit, and delete their own posts.
- Lets authenticated users comment on posts and upvote each post once.
- Lets authenticated users save posts into a personal reading list.
- Lets visitors search, sort, paginate, and browse topic feeds.
- Shows public post lists, topic pages, post detail pages, comment threads, public user profiles, and ownership-aware dashboard controls.
- Runs locally with a traditional Express server and can deploy through Vercel or Netlify serverless adapters.

## MVP Features

- Secure password hashing with `bcryptjs`
- Session storage through MySQL-backed `connect-session-sequelize`
- Owner-only post, comment, and account mutations
- One vote per user per post
- Saved posts/bookmarks for logged-in users
- Dashboard tabs for posts, saved stories, and comments
- Read-only public contribution profiles
- Lightweight rate limiting for auth and write endpoints
- Topic tags, topic pages, search, feed sorting, and pagination
- Inline form errors and loading states
- Responsive dark UI for desktop, tablet, and mobile
- Public API responses that avoid exposing user email addresses
- Health check endpoint at `GET /healthz`
- CI-ready lint, unit tests, and npm audit commands

## Tech Stack

| Area       | Tooling                                                 |
| ---------- | ------------------------------------------------------- |
| Server     | Node.js 20+, Express 4                                  |
| Views      | Express Handlebars 6                                    |
| Data       | MySQL 8+, Sequelize 6, mysql2                           |
| Auth       | express-session, connect-session-sequelize, bcryptjs    |
| Serverless | Vercel Node handler, Netlify Functions, serverless-http |
| Quality    | Jest 30, ESLint 9, Prettier 3, GitHub Actions           |

## Local Setup

```bash
git clone https://github.com/coleyrockin/just-tech-news.git
cd just-tech-news
npm install
cp .env.example .env
```

Create the database and seed it:

```bash
mysql -u root -p < db/schema.sql
npm run migrate
npm run seeds
```

Start the app:

```bash
npm start
```

Default local URL: [http://localhost:3001](http://localhost:3001)

## Environment Variables

Copy `.env.example` to `.env` and fill in local values. `.env` is intentionally ignored and must never be committed.

| Variable         | Required            | Notes                                                         |
| ---------------- | ------------------- | ------------------------------------------------------------- |
| `SESSION_SECRET` | Production          | Required when `NODE_ENV=production`; use a long random value. |
| `DATABASE_URL`   | Production          | Preferred hosted MySQL connection string.                     |
| `JAWSDB_URL`     | Production fallback | Supported for Heroku/JawsDB-style deployments.                |
| `DB_NAME`        | Local               | Defaults to `just_tech_news_db`.                              |
| `DB_USER`        | Local               | MySQL user for local development.                             |
| `DB_PASSWORD`    | Local               | MySQL password for local development.                         |
| `DB_HOST`        | Local optional      | Defaults to `localhost`.                                      |
| `DB_PORT`        | Local optional      | Defaults to `3306`.                                           |
| `DB_SSL`         | Hosted DB dependent | Set to `true` when the hosted MySQL provider requires SSL.    |
| `PORT`           | Local optional      | Defaults to `3001`.                                           |

## Scripts

| Command                          | Purpose                               |
| -------------------------------- | ------------------------------------- |
| `npm start`                      | Start the local Express server.       |
| `npm run migrate`                | Apply pending MySQL schema migrations. |
| `npm run seeds`                  | Reset and seed database tables.       |
| `npm test`                       | Run Jest tests.                       |
| `npm run lint`                   | Run ESLint.                           |
| `npm run check`                  | Run lint and tests.                   |
| `npm run format`                 | Format supported files with Prettier. |
| `npm run deploy:preview`         | Deploy a Vercel preview.              |
| `npm run deploy:prod`            | Deploy to Vercel production.          |
| `npm run netlify:dev`            | Run Netlify's local dev server.       |
| `npm run netlify:deploy:preview` | Deploy a Netlify preview.             |
| `npm run netlify:deploy:prod`    | Deploy to Netlify production.         |

## Testing And Validation

Run before pushing:

```bash
npm run check
npm run migrate
npm audit
npm audit --omit=dev
```

For release QA, also verify the DB-backed browser flow:

1. Load schema and seed data.
2. Start `npm start`.
3. Verify search, sort tabs, topic pages, pagination, signup, login, save/unsave, dashboard saved/comments tabs, public profiles, create post with tags, edit tags, comment, upvote, delete post, logout, protected-route redirect, and `/healthz`.
4. Check desktop, tablet, and mobile layouts for overflow, cramped controls, and broken visual states.

## Deployment Notes

The app has three runtime entry points:

- `server.js` for local Node/Express.
- `api/index.js` for Vercel's Node request/response runtime.
- `netlify/functions/server.js` for Netlify Functions through `serverless-http`.

The Vercel project is wired for the app code and routes, but hosted database-backed routes require production environment variables to be configured in Vercel. At minimum, set:

```text
SESSION_SECRET
DATABASE_URL or JAWSDB_URL
DB_SSL=true if required by the hosted MySQL provider
```

Run `npm run migrate` against hosted MySQL before deploying changes that introduce new tables. The server still supports local `sequelize.sync({ force: false })` for developer convenience, but migrations are the safer path for production schema changes.

## Roadmap

Shipped in the MVP:

- Full account/session flow
- Link posting and owner dashboard
- Comments and one-vote-per-user upvotes
- Responsive dark UI with inline form feedback
- Serverless-ready Express runtime
- Lint, tests, dependency audits, and CI workflow
- Discovery v1: tags, search, sorting, topic feeds, pagination, and seeded tech topics
- Personalization v1: saved posts, dashboard tabs, and public contribution profiles

Future improvements:

- Add password reset and email verification
- Add editable profile fields, avatars, and profile links
- Add CSRF protection before broad public traffic
- Add end-to-end browser tests in CI
- Add admin moderation tools for spam or broken links
- Add safe link preview cards after SSRF protections are in place

## Known Limitations

- Hosted Vercel routes need production MySQL/session environment variables before the live deployment is fully usable.
- The app uses server-rendered Handlebars and light browser JavaScript; there is no client-side SPA state layer.
- Trending is intentionally simple: it weighs votes, comments, and recency rather than using a complex recommendation system.
- Seed content is demo/editorial-style data for local QA, not live newsroom content.

## Security Notes

- `.env`, `.netlify`, `.vercel`, and `node_modules` are ignored.
- Passwords are hashed with bcrypt before storage.
- Production requires `SESSION_SECRET`.
- Session cookies are `httpOnly`, `sameSite=lax`, and secure in production.
- Public user endpoints avoid returning email addresses.
- Auth and write endpoints have conservative in-memory rate limits.
- External post links use `rel="noopener noreferrer"`.
- Link previews are not fetched server-side yet, which avoids SSRF risk until a safe fetch policy exists.

## Credits

Built by Boyd Roberts as a full-stack MVP project.

## License

ISC

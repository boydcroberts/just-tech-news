# Just Tech News

![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat&logo=express&logoColor=white)
![Handlebars](https://img.shields.io/badge/Handlebars-6.x-f0772b?style=flat&logo=handlebarsdotjs&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6.x-52B0E7?style=flat&logo=sequelize&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.x-4479A1?style=flat&logo=mysql&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-30.x-C21325?style=flat&logo=jest&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat)

Just Tech News is a full-stack Node.js portfolio application for creating, discovering, and discussing technology links.
It uses Express, Handlebars, Sequelize, and MySQL with server-rendered views and lightweight serverless entry points for Vercel and Netlify.

Live deployment: [https://just-tech-news.vercel.app](https://just-tech-news.vercel.app)

## Screenshots

![Desktop homepage](docs/screenshots/desktop-home.png)

![Mobile discovery feed](docs/screenshots/mobile-discovery.png)

## Project status

- **MVP delivered:** account + session flow, post create/edit/delete, topic discovery, comments, upvotes, saved posts, public profiles, dashboard tabs, and rate limiting.
- **Production posture:** not fully hardened yet. Route handlers and auth checks are present, but CSRF and full deployment readiness are planned improvements.

## What it does

- Sign up, log in, and maintain a session.
- Create, edit, and delete posts with topic tags.
- Browse posts with search, sort, topic filtering, and pagination.
- Comment on posts and upvote each post once.
- Save posts to a personal reading list.
- View public contribution profiles and dashboard sections for posts/saved/comments.
- Run as local Express server or serverless adapters.

## Tech stack

| Area | Stack |
| --- | --- |
| Server | Node.js 20+, Express 4 |
| Views | Express-Handlebars |
| Data | MySQL 8+, Sequelize, mysql2 |
| Auth | express-session, connect-session-sequelize, bcryptjs |
| Runtime targets | Vercel, Netlify Functions |
| Quality | ESLint, Jest, GitHub Actions |

## Architecture snapshot

- `app.js`: Express application setup, middleware, health endpoint, and route mounting.
- `server.js`: Local start script for Node runtime.
- `api/index.js`: Vercel adapter.
- `netlify/functions/server.js`: Netlify adapter.
- `controllers/`: route handlers and route composition.
- `models/`: Sequelize models and relationship definitions.
- `utils/`: reusable query, validation, auth, and helper utilities.
- `public/javascript/`: frontend interaction scripts.
- `docs/screenshots/`: visual reference assets.

## Local setup

```bash
git clone https://github.com/coleyrockin/just-tech-news.git
cd just-tech-news
npm install
cp .env.example .env
```

Create a local database and load schema:

```bash
mysql -u root -p < db/schema.sql
```

Apply migrations and seeds (optional for full sample data):

```bash
npm run migrate
npm run seeds
```

Start:

```bash
npm start
```

Default URL: `http://localhost:3001`

## Environment variables

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Required in production; session signing key |
| `DATABASE_URL` | Preferred hosted MySQL connection string |
| `JAWSDB_URL` | Hosted MySQL fallback |
| `DB_NAME` | Local DB name |
| `DB_USER` | Local DB user |
| `DB_PASSWORD` | Local DB password |
| `DB_HOST` | Local DB host (default `localhost`) |
| `DB_PORT` | Local DB port |
| `DB_SSL` | Set `true` when hosted MySQL requires SSL |
| `PORT` | Local port (default `3001`) |

`.env` is intentionally gitignored.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Start app with local Express server |
| `npm run migrate` | Apply pending Sequelize migrations |
| `npm run seeds` | Reset and seed local DB data |
| `npm test` | Run Jest test suite |
| `npm run lint` | Run ESLint |
| `npm run check` | Run lint + tests together |
| `npm run format` | Format source files with Prettier |
| `npm run deploy:preview` | Vercel preview deploy |
| `npm run deploy:prod` | Vercel production deploy |
| `npm run netlify:dev` | Netlify local development |
| `npm run netlify:deploy:preview` | Netlify preview deploy |
| `npm run netlify:deploy:prod` | Netlify production deploy |

## Testing and validation

### Baseline checks

```bash
npm run lint
npm test
npm run check
npm audit
npm audit --omit=dev
```

### Current verification status

- `npm run lint`: pass
- `npm test`: pass (23 tests, 7 suites)
- `npm run check`: pass
- `npm audit`: pass, 0 vulnerabilities
- `npm audit --omit=dev`: pass, 0 vulnerabilities
- `npm run build`: not defined (currently fails with missing script)
- `npm run migrate`: fails if local DB connection is unavailable or not configured

### DB-backed manual QA

After DB is available:
1. Start app with `npm start`.
2. Validate route-level flows: login, signup, save/unsave, create post, edit post, delete post, comment, upvote, logout, dashboard tabs, profile, topic and search flows, `/healthz`.
3. Validate desktop/tablet/mobile layouts and empty states.

## Deployment

- Entry points are present for local and serverless runtimes:
  - `server.js`
  - `api/index.js`
  - `netlify/functions/server.js`
- Required runtime variables for hosted DB-backed features:
  - `SESSION_SECRET`
  - `DATABASE_URL` or `JAWSDB_URL`
  - `DB_SSL=true` when required by hosted DB
- `npm run migrate` should be part of deployment schema workflows.

## Security notes

- No email or password fields are exposed in public user list/profile APIs.
- Passwords are hashed with `bcryptjs`.
- Session cookies are `httpOnly` and `sameSite=lax`; secure flag is enabled in production.
- CSRF protection is not currently implemented for all state-changing browser actions.
- Rate limiting is intentionally simple and in-memory (per process).

## Known limitations

- Search and discovery features are text/relational filters; there is no semantic search.
- The project uses server-rendered views instead of an SPA state layer.
- DB migration coverage for baseline schemas should be tightened before true production-first operations.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the full execution plan for the next agent.

## Demo links

- Live site: [https://just-tech-news.vercel.app](https://just-tech-news.vercel.app)

## Credits

Built by Boyd Roberts.

## License

ISC

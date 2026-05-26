# Roadmap: Just Tech News (Next-Release Operating Plan)

## 1) Current Project Position

### Project Summary
Just Tech News is a server-rendered Node/Express community feed app with:

- user authentication and sessions,
- topic-tagged post submission,
- discovery feed with search/sort/topic pagination,
- commenting and single-vote-upvote mechanics,
- saved-posts (bookmarks),
- profile pages and dashboard views.

The app is functional as an MVP and currently deployed on Vercel and Netlify entry points.

### Current Vision
Be a high-quality, recruiter-grade demonstration of a production-like Node MVC app: secure, reliable, maintainable, and visually polished, with explicit tradeoffs and clear operational boundaries.

### Target Users
- Tech learners evaluating full-stack architecture.
- Hiring reviewers checking code quality and delivery discipline.
- Visitors interested in a lightweight tech-news aggregation workflow.

### Current Strengths
- Clean MVC separation (`views`, `controllers`, `models`, `utils`).
- Consistent database validation and route-level tests.
- Strong end-to-end guardrails for auth/permissions on mutating actions.
- Polished server-rendered UI with meaningful empty/loading/error states.
- Dual deployment architecture (Vercel + Netlify) retained without breakage.

### Current Weaknesses
- Core schema migration coverage is incomplete for MySQL production use.
- `npm run build` is documented in requested checks but does not exist.
- Some docs still mix aspirational and shipped milestones.
- Migration and DB bootstrap tooling can still surprise first-time contributors.
- `migrate` currently depends on reachable DB credentials and will fail fast when unavailable.

## 2) Current Verification Status

| Command | Result | Failure status | Recommendation |
| --- | --- | --- | --- |
| `npm run lint` | Pass | Passed | Keep required pre-commit check. |
| `npm test` | Pass (7 suites, 23 tests) | Passed | Expand coverage around error-path UX and search edge cases next. |
| `npm run check` | Pass | Passed | Keep as the default verification entrypoint. |
| `npm audit` | Pass (0 vulnerabilities) | Passed | Re-run after dependency updates only. |
| `npm audit --omit=dev` | Pass (0 vulnerabilities) | Passed | Keep as a CI sanity baseline. |
| `npm run build` | Fails: missing script | Command not available | Remove from checklists or add script intentionally if needed. |
| `npm run migrate` | Fails when local MySQL unreachable | Environment-dependent | Add DB availability checks and clearer developer instructions. |

## 3) Architecture Recommendations

1. Migration Completeness  
   - What: Add initial core-table migration coverage for `user`, `post`, `comment`, `vote` tables or a replacement bootstrap strategy documented for dev/prod parity.  
   - Why: Current startup uses Sequelize `sync` and seed scripts use `force: true`, which is convenient for local work but weak for repeatable production deploys.  
   - Impact: Higher reproducibility across environments and safer schema upgrades.  
   - Difficulty: Medium  
   - Risk: Moderate (schema alignment mismatch across environments)  
   - Dependencies: `db/migrations`, `scripts/migrate.js`, README setup docs.  
   - Files/Folders: `db/migrations`, `scripts/migrate.js`, `README.md`  
   - Order: 1  
   - Acceptance: Running migrations in a fresh DB creates required tables without manual sync hacks.  
   - Checks: `npm run migrate`, route smoke checks for post/comment/vote features.

2. Auth Config Guardrails  
   - What: Add explicit startup warning/error paths for insecure `SESSION_SECRET` and optional strong-session configuration checks in non-production too.  
   - Why: This reduces accidental leaks/staging misconfiguration and improves audit readiness.  
   - Impact: Reduced security drift between local and hosted environments.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `app.js`, `.env.example`  
   - Files/Folders: `app.js`, `.env.example`, `README.md`  
   - Order: 2  
   - Acceptance: App logs clear diagnostics when insecure defaults are in use outside local workflow.  
   - Checks: Boot startup smoke, local `npm start` with/without `SESSION_SECRET` in different NODE_ENV.

3. Error Surface Consistency  
   - What: Keep `error`/`status` shape consistent across all API responses and add documented status policy in one place.  
   - Why: Enables easier frontend handling and tests.  
   - Impact: Lower frontend bug risk and better observability.  
   - Difficulty: Medium  
   - Risk: Low  
   - Dependencies: `utils/http.js`, controllers API routes, tests.  
   - Files/Folders: `utils/http.js`, `controllers/api/*.js`, `__tests__`  
   - Order: 3  
   - Acceptance: No route returns raw stack traces to clients for non-500 status categories.  
   - Checks: targeted route tests for 4xx/5xx behavior.

4. Deployment Runtime Contract  
   - What: Publish one canonical deployment verification matrix for Vercel vs Netlify and environment parity requirements.  
   - Why: Same app currently has two runtime entry points and different config expectations.  
   - Impact: Faster onboarding and fewer deploy regressions.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `api/index.js`, `netlify/functions/server.js`, `.github/workflows/ci.yml`  
   - Files/Folders: `README.md`, `vercel.json`, `netlify.toml`, `api/index.js`, `netlify/functions/server.js`  
   - Order: 4  
   - Acceptance: New contributor can run local smoke against both modes with documented steps.  
   - Checks: Manual verification checklist in README.

## 4) Refactor Recommendations

1. Validation Centralization  
   - What: Consolidate ID/body validation helpers and ensure route handlers use shared helpers consistently.  
   - Why: Reduces repeated checks and makes validation behavior predictable.  
   - Impact: Lower defect surface and cleaner controllers.  
   - Difficulty: Medium  
   - Risk: Medium  
   - Dependencies: `utils/validation.js`, route modules  
   - Files/Folders: `utils/validation.js`, `controllers/api/*.js`  
   - Order: 2  
   - Acceptance: All mutate routes use same ID and payload validation semantics.  
   - Checks: Existing tests plus new route-level validation assertions.

2. Frontend Script Responsibility Split  
   - What: Keep one small API utility file (`public/javascript/api.js`) and move repeated submit/load status helpers to explicit reusable functions.  
   - Why: Prevents script divergence and improves maintainability of new features.  
   - Impact: Faster, safer client-side changes.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `public/javascript/*.js`, `views/**/*.handlebars`  
   - Files/Folders: `public/javascript/*`, `views/*.handlebars`  
   - Order: 5  
   - Acceptance: No duplicated status logic in at least 70% of scripts.  
   - Checks: Manual script QA in auth, post, comment, save, upvote flows.

3. Data Access Boundary Cleanup  
   - What: Keep all dashboard/profile/post query composition inside `utils/post-query.js` and data enrichment helpers instead of route duplication.  
   - Why: Keeps query behavior stable and testable.  
   - Impact: Less repeated ORM queries and easier optimization.  
   - Difficulty: Medium  
   - Risk: Medium  
   - Dependencies: `utils/post-query.js`, `utils/saved-posts.js`, route handlers  
   - Files/Folders: `utils/post-query.js`, `utils/saved-posts.js`, `controllers/home-routes.js`, `controllers/api/post-routes.js`  
   - Order: 6  
   - Acceptance: Query intent moved to helper modules and route methods become data-orchestrators only.  
   - Checks: Regression tests around fetchDiscoveryPosts and profile lists.

## 5) UI and UX Recommendations

1. Responsive Layout Assurance Pack  
   - What: Add a documented set of 4 viewport smoke routes for homepage, topic feed, dashboard, and post detail with required manual checks for overflow/tap target/contrast.  
   - Why: The app is visually polished but needs a repeatable UX checklist.  
   - Impact: Stable visual quality and easier reviewer confidence.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `README.md`, `public/stylesheets/style.css`, Playwright/browser tools  
   - Files/Folders: `docs/`, `README.md`, `public/stylesheets/style.css`  
   - Order: 4  
   - Acceptance: Visual QA can be completed without guessing expectations.  
   - Checks: Browser smoke script + screenshot evidence in `docs/screenshots`.

2. Empty-state Copy Standardization  
   - What: Standardize empty-state tone and action hints across profile, dashboard, and discovery views.  
   - Why: Improves onboarding and trust when content is absent.  
   - Impact: Better first-time user comprehension and conversion to engagement.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: Handlebars partials and sections.  
   - Files/Folders: `views/*.handlebars`  
   - Order: 7  
   - Acceptance: Empty states read naturally and align with route-level action suggestions.  
   - Checks: Manual render checks in empty DB and filtered-empty scenarios.

3. Status Semantics Consistency  
   - What: Ensure loading/error/success state handling is identical in all interaction types and persists at least one message on navigation transitions where relevant.  
   - Why: UI feedback quality is central to “professional” polish.  
   - Impact: Reduced perceived slowness and fewer support questions.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `public/javascript/*.js`, `views/layouts/main.handlebars`  
   - Files/Folders: `public/javascript/api.js`, all client scripts  
   - Order: 3  
   - Acceptance: Every submit/edit/save/delete flow has explicit success/error/loading status.  
   - Checks: `npm test` (unchanged for logic) + manual browser QA.

## 6) Performance Recommendations

1. Query Shape Review Before Growth  
   - What: Add explicit query profiling notes for expensive feed/profile pages and identify hotspots for include+aggregate patterns.  
   - Why: The current count/order approach is robust now but may increase in cost as data grows.  
   - Impact: Better baseline before scale-related regressions.  
   - Difficulty: Medium  
   - Risk: Low  
   - Dependencies: `utils/post-query.js`, `db` indexes  
   - Files/Folders: `utils/post-query.js`, `models/*.js`  
   - Order: 8  
   - Acceptance: Documented plan for adding indexes or index checks before feature growth.  
   - Checks: ExplainSQL plan notes in roadmap updates and optional local timing logs.

2. Seed/Sync Strategy Clarification  
   - What: Clarify development reset path versus migration-based production path in docs and scripts.  
   - Why: Current `seeds` uses `sync({ force: true })` which is convenient but not production safe.  
   - Impact: Prevents accidental destructive operations in non-local environments.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `scripts/migrate.js`, `seeds/index.js`  
   - Files/Folders: `scripts/migrate.js`, `seeds/index.js`, `README.md`  
   - Order: 2  
   - Acceptance: No one-run command that unintentionally wipes production data is described as default.  
   - Checks: README flow reviews and migration smoke test.

## 7) Security Recommendations

1. CSRF Defense Roadmap  
   - What: Keep CSRF as planned next hardening step for state-changing browser forms.  
   - Why: In-memory auth and server-rendered forms remain vulnerable to CSRF if exposed broadly.  
   - Impact: Higher trust boundary for auth actions.  
   - Difficulty: Medium  
   - Risk: Medium  
   - Dependencies: Middleware and session handling, form endpoints.  
   - Files/Folders: `app.js`, `controllers/api`, `public/javascript`  
   - Order: 9  
   - Acceptance: Mutating routes require verified token or safe alternative.  
   - Checks: Manual CSRF regression and negative tests.

2. Rate-limit Scope Clarification  
   - What: Keep `utils/rate-limit.js` but document that limits are in-memory and reset on restarts; include operational note for serverless scaling.  
   - Why: This avoids false expectations and security theater.  
   - Impact: Better operational transparency.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `utils/rate-limit.js`, `README.md`  
   - Files/Folders: `utils/rate-limit.js`, `README.md`  
   - Order: 4  
   - Acceptance: README explicitly states behavior per process and recommended alternatives for distributed mode.  
   - Checks: Documentation review + route-level tests.

3. Secrets and Environment Hygiene  
   - What: Reconfirm ignored files and expand docs for rotation/rotation strategy and never-commit policy.  
   - Why: Keeps repo safe for public viewing and team handoff.  
   - Impact: Lower leakage risk.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `.gitignore`, `.env.example`  
   - Files/Folders: `.gitignore`, `.env.example`, `README.md`  
   - Order: 1  
   - Acceptance: Contributors can restore local `.env` without exposing secrets in commit history.  
   - Checks: `git status --short` before/after docs-only edits.

## 8) Accessibility Recommendations

1. Form Semantics Hardening  
   - What: Review every input/button interaction state for accessible labels, descriptive error messages, and keyboard-focus order.  
   - Why: Current visuals are strong but manual consistency checks can improve screen reader support.  
   - Impact: Better inclusive UX and compliance posture.  
   - Difficulty: Medium  
   - Risk: Low  
   - Dependencies: Handlebars forms and scripts.  
   - Files/Folders: `views/*.handlebars`, `public/javascript/*.js`  
   - Order: 5  
   - Acceptance: Form controls pass logical tab order and status messages are announced.  
   - Checks: Manual keyboard-only pass + basic screen-reader check.

2. Contrast and Interaction Guidance  
   - What: Run contrast audit on action states (success/error, disabled, hover) and save-link states.  
   - Why: Some interactive surfaces are visually bold but hard to verify at a glance.  
   - Impact: Improved legibility and reduced missed interactions.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `public/stylesheets/style.css`  
   - Files/Folders: `public/stylesheets/style.css`  
   - Order: 7  
   - Acceptance: State contrast documented and fixed where below acceptable thresholds.  
   - Checks: Manual audit + screenshot proof.

## 9) SEO Recommendations

1. Metadata and Sharing  
   - What: Keep metadata compact but add canonical URLs and stable Open Graph/Twitter tags for key pages.  
   - Why: Improves discoverability and link-sharing consistency.  
   - Impact: Better external sharing fidelity.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `views/layouts/main.handlebars`, route templates.  
   - Files/Folders: `views/layouts/main.handlebars`, `views/homepage.handlebars`  
   - Order: 8  
   - Acceptance: Social previews render meaningful title/description for feed and post views.  
   - Checks: Share preview manual checks.

2. URL Stability  
   - What: Keep URL strategy predictable for sort/topic/search combos and avoid hidden-state behavior.  
   - Why: Crawlers and users benefit from stable shareable links.  
   - Impact: Reduced confusion and easier debugging.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: discovery query builders and `views/homepage`  
   - Files/Folders: `utils/post-query.js`, `controllers/api/post-routes.js`, `views/homepage.handlebars`  
   - Order: 8  
   - Acceptance: All public states can be represented via query params.  
   - Checks: Manual URL permutations + navigation tests.

## 10) Testing Strategy

- Keep unit/integration tests as source of truth for controllers and helper logic.
- Add missing route-level tests for dashboard/profile/healthz and migration failures.
- Add boundary tests for rate-limit resets and malformed query inputs.
- Add lightweight visual smoke pass list with screenshot artifacts under `docs/screenshots`.
- Keep DB-backed full flows documented in README and executed before any release push.

Recommended command baseline: `npm run lint`, `npm test`, `npm audit`, `npm audit --omit=dev`.  
DB-dependent optional checks: `npm run migrate` and `npm run seeds` in local sandbox only.

## 11) CI/CD and Deployment Recommendations

- CI currently covers lint and tests on Node 20/22 with npm audit.
- Add a preflight doc step or a dedicated `docs-check` job for README links and roadmap status.
- Keep CI failure categories split:
  - deterministic code/test failures,
  - environment-required failures (`migrate`, browser flow),
  - optional deployment warnings.
- Add deployment artifacts check to verify `docs/screenshots` exists if roadmap requires visual updates.

## 12) Documentation Improvements

1. README Simplification  
   - What: Move long feature claims into "Shipped vs Planned" sections with explicit scope.  
   - Why: Recruiter and reviewer should know what is real at glance.  
   - Impact: Clearer confidence signal.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `README.md`  
   - Files/Folders: `README.md`  
   - Order: 10  
   - Acceptance: Reader can identify implementation status in under 30 seconds.  
   - Checks: Reviewer pass checklist.

2. Setup and troubleshooting section  
   - What: Add explicit migration failures and port/DB prerequisites for local run.  
   - Why: Avoid repeated setup loops for new agents.  
   - Impact: Faster onboarding and fewer “environment unavailable” stalls.  
   - Difficulty: Low  
   - Risk: Low  
   - Dependencies: `README.md`, `.env.example`  
   - Files/Folders: `README.md`  
   - Order: 10  
   - Acceptance: One-page setup can be completed without external tribal knowledge.  
   - Checks: New-agent dry run by another team member.

## 13) GitHub Presentation Improvements

- Keep demo links, screenshot section, and deployment links current.
- Make roadmap and verification status easy to scan in README.
- Add shields for build/test/security states if CI badges are available.
- Ensure repository does not ship with large or temporary files and that commit history clearly explains planning intent.

## 14) Recruiter and Portfolio Polish

- Add a concise “What I built and why” statement at the top of README.
- Include architecture diagram text section: Express + Sequelize + MySQL + Handlebars + serverless adapters.
- Keep changelog-like milestones in roadmap rather than mixing planned and shipped in freeform lists.
- Add explicit “No hidden dependencies, no background workers” statement for transparency.

## 15) Production Readiness Checklist

Before public release candidate:
- Migrations run on empty production DB.
- `npm run lint`, `npm test`, and both audits pass.
- Manual smoke for discovery/feed/dashboard/profile/auth flows.
- Session and DB env vars validated in target platform.
- Visual QA pass on desktop, tablet, and mobile.
- No secrets in source history and `.env` remains untracked.
- `git diff --check` and `git status --short` clean.

## 16) Future Feature Ideas (Post-MVP)

- Optional profile editing controls.
- Comment threading depth improvements.
- Email digest or digest feed features.
- Moderation queue and report workflow.
- Topic follow lists and personalized ranking.

## 17) Suggested Milestone Order

1. Migration stability and startup hygiene.  
2. Setup/documentation + onboarding polish.  
3. UI/UX consistency and accessibility sweep.  
4. Security baseline expansion (CSRF, request provenance).  
5. Performance and index planning before introducing larger data sets.  

## 18) Next Agent Instructions

### First 5 tasks (in order)
1. Confirm baseline from `Current Verification Status` and `git status --short`.
2. Add migration-safe startup and environment-clarity improvements from section 3.
3. Update README setup/troubleshooting language and link to this roadmap.
4. Define one consistent verification protocol for local + hosted deployment checks.
5. Stage docs-only changes and run `npm run lint`, `npm test`, and both audit commands before creating a commit.

### Files likely involved
- `ROADMAP.md`
- `README.md`
- `scripts/migrate.js`
- `app.js`
- `.env.example`
- `.github/workflows/ci.yml`
- `db/migrations/*`

### Commands to run before making changes
- `git status --short --branch`
- `npm run lint`
- `npm test`
- `npm audit`
- `npm audit --omit=dev`

### Commands to run after making changes
- `npm run lint`
- `npm test`
- `npm audit`
- `npm audit --omit=dev`
- `git diff --check`
- `git status --short --branch`

### What not to break
- Do not alter public route behavior for existing discovery/post/comment/vote/saved actions.
- Do not remove serverless entrypoints (`api/index.js`, `netlify/functions/server.js`).
- Do not modify DB schema logic without mapping affected tables in migrations.

### When to stop and ask for human review
- Before removing or renaming a production route.
- Before adding any DB migration that changes PK/FK semantics.
- Before changing `authRateLimit`/`writeRateLimit` behavior.

### Recommended first commit message
`docs: add roadmap for next agent`

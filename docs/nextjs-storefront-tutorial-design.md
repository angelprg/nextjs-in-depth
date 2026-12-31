# Next.js storefront as a PR-by-PR tutorial: design

This repository will build the storefront for the shop API of [fast-api-in-depth](https://github.com/angelprg/fast-api-in-depth) from scratch, and teach Next.js, advanced React and advanced TypeScript in depth along the way. The README is the entry point, and the tutorial is then read in order through the pull requests. The product is one Next.js application in which customers browse, fill a cart, order and follow their order live, and in which staff later manage products, stock, images and orders. The browser talks only to the Next.js server, which holds the session and calls the shop API. The plan has 85 very small steps, listed in the [roadmap](../ROADMAP.md), and everything runs in Docker without external accounts. This document records the decisions made on 30 and 31 December 2026. The roadmap was approved on 31 December 2026.

## Terms

- **Storefront**: The Next.js application in this repository, built on top of the existing shop API. Avoid: client, web app.
- **Shop API**: The finished FastAPI project in fast-api-in-depth. Avoid: backend, server.
- **Next.js server**: The Node.js process that renders pages and runs server code. It is not the shop API. Avoid: backend.
- **Step**: One pull request of the tutorial: one main concept, one branch, one row in the roadmap. Avoid: lesson, chapter.
- **Backend for frontend (BFF)**: The rule that the browser talks only to the Next.js server, which holds the session and calls the shop API on the browser's behalf. Avoid: proxy, gateway.
- **Staff area**: The part of the storefront app where staff manage products, stock, images and orders. Avoid: admin panel, back office.
- **Feature module**: A folder that holds one business area of the storefront (its components, data access, actions and types) and exposes a small public interface. Avoid: domain, slice.
- **Cache Components**: The Next.js caching model in which nothing is cached unless code is marked with `use cache`, and a page can mix a prebuilt part with parts streamed per request. Avoid: ISR, PPR.
- **Contract**: The shop API's OpenAPI file, saved in this repository, from which TypeScript types are generated. Avoid: schema, spec.
- **End-to-end test**: A Playwright test that drives a real browser against the storefront and a running shop API. Avoid: UI test.
- **Session**: What the Next.js server remembers about a logged-in browser: its access token, refresh token and user. Avoid: login state, auth state.
- **Compound component**: A group of components that work together through shared context, such as `Tabs`, `Tabs.List` and `Tabs.Panel`. Avoid: composite component.
- **Visitor cart**: A cart kept in a cookie for someone without a session, added to the account's cart at login. Avoid: guest cart, anonymous cart.

## Why

The goal, in the words of the request: "I want to create the frontend part of that fastapi-in-depth repository. The idea is to follow the same pattern, creating a tutorial to go in depth in nextjs, and any advanced feature from TS and React, following and teaching good patterns. use reactquery if necessary. I also want to follow the same approach we used to build the fastapi part, and use PRs as tutorial chapters explaining the code we are adding and any lessons from there."

The reader is assumed to know modern JavaScript, React basics (components, props, state, effects) and everyday TypeScript, besides HTTP, Git and basic testing. Explained from zero, the first time each appears: Next.js, the features of React 18 and 19, advanced types, and the tools around them.

## Architecture

**One application, two areas.** Customer pages come first and form the MVP. The staff area is a later topic in the same application, and shares its feature modules.

**The path of a request.** Browser → Next.js server → shop API. Server components and server actions call the shop API directly from the Next.js server. Code in the browser that needs fresh data, such as React Query, calls route handlers of the Next.js server. Tokens never reach page scripts. There is one exception to the single path: image files. They go straight between the browser and the image storage, with an address and a permission that the shop API issues, so that large files do not occupy the Next.js server.

**Feature modules.** They follow the names of the shop API's modules, with thin route files in `app/`:

| Module | Covers |
|---|---|
| `catalog` | Categories, products, variants, search |
| `session` | Registration, login, refresh, logout, roles |
| `cart` | The account's cart and the visitor cart |
| `orders` | Checkout, order pages, live status, confirming and cancelling |
| `inventory` | Stock numbers and adjustments |
| `media` | Product images and uploads |

The shared component set and the API client live outside these modules and contain no business rules.

**Order of topics**, as agreed in Q17. The [roadmap](../ROADMAP.md) splits them into steps:

1. Foundations
2. Contract and API client
3. Catalog pages
4. Component set
5. Session
6. Cart and orders (**customer MVP**)
7. Live data with React Query
8. Staff area
9. Image uploads
10. Caching in depth
11. Performance and search engines
12. Browser security
13. Observability
14. Production

**Milestones.** The catalog, the customer MVP and the staff area should each be a finished product if the project stops there.

## Locked decisions

These are hard to reverse, would surprise a reader without context, and had real alternatives. The chosen option is in bold.

### 1. Customer pages first, then a staff area in the same app

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Customer pages first as the MVP, then a staff area in the same app as a later topic** | good | good | mixed | good |
| Customer pages only; staff keep using the API directly | mixed | good | good | good |
| Two separate apps, storefront and admin, in a monorepo with shared packages | good | mixed | mixed | mixed |

The two halves teach different things: customer pages are about server rendering, caching, streaming and search engines; the staff area is about dense forms, tables, optimistic updates, edit conflicts and direct uploads.

- **Customer pages only** lost because the staff area is where React Query and advanced TypeScript have their strongest use.
- **Two apps in a monorepo** lost because build tooling and shared packages would add work that teaches little about Next.js.

Known limit: the project gets longer and could stall. The milestones reduce that.

### 2. The browser talks only to the Next.js server

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Through the Next.js server only (backend for frontend). Tokens stay in httpOnly cookies that page scripts cannot read** | good | good | good | mixed |
| Browser calls the shop API directly with CORS, and keeps the tokens in memory or local storage | mixed | mixed | poor | good |
| Mixed: public catalog directly from the browser, everything with a login through the Next.js server | good | mixed | mixed | good |

Tokens stay in the Next.js server or in httpOnly cookies, which page scripts cannot read. Server components can use the session directly. The live order stream needs an `Authorization` header, which the browser's `EventSource` cannot send, so it passes through the Next.js server as well.

- **Direct calls with CORS** lost because a script injected into the page could steal the tokens.
- **The mixed version** lost because it means two paths, two kinds of errors and two sets of rules to explain.

Known limit: every browser request takes one extra hop.

### 3. Server components by default, React Query where data changes while the page is open

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Server components and server actions by default. React Query only where data changes while the page is open, introduced after a step that shows the problem without it** | good | good | mixed | good |
| React Query everywhere: server components prefetch, client components read from its cache | good | mixed | good | mixed |
| No React Query. Only what Next.js and React provide | mixed | mixed | mixed | good |

React Query is introduced after a step that shows the problem without it. Its places are staff tables, stock numbers, endless lists and live orders.

- **React Query everywhere** lost because most catalog components would become client components, data would be sent twice on the first load, and less of Next.js would be taught.
- **No React Query** lost because polling, removal of duplicate requests, retries and stale answers would have to be written by hand.

Known limit: two data paths can drift apart. The tutorial needs one written rule for choosing between them, and a step on keeping both caches in agreement after a change.

### 4. The shop API may change, in small PRs of its own

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Yes: small, separate PRs in fast-api-in-depth, after its step 85, each linked from the step here that needs it** | good | good | mixed | good |
| No: the API is finished. The Next.js server works around every gap | poor | mixed | good | poor |
| Yes, but all gaps are closed first in one batch, before step 1 here | good | mixed | mixed | good |

When a screen needs something the API lacks, a small, separate PR goes to fast-api-in-depth after its step 85, and the step here links to it. The problem is shown first where it teaches something, such as 20 extra requests for the images of 20 product cards.

- **No changes** lost because the tutorial would teach workarounds as if they were good patterns.
- **All gaps closed in one batch first** lost because the reason for each change would be invisible, and some gaps only show up while building.

Known limit: two repositories must stay in step. Each step here names the API version it needs.

### 5. Cache Components from the first page

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Cache Components from the first page, with one step that explains the previous model for reading older code** | good | good | mixed | good |
| The previous model first, then migrate to Cache Components in a later topic | mixed | mixed | mixed | good |
| Only the previous model | mixed | poor | poor | good |

Nothing is cached unless code is marked with `use cache`. One step explains the previous model, so that older code can be read.

- **The previous model first** lost because the reader would learn something only to replace it.
- **Only the previous model** lost because it is no longer the documented default for new apps.

Known limit: the model is younger, and many articles still describe the other one.

### 6. Feature modules with boundaries checked in CI

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Feature modules (`catalog`, `cart`, `orders`, `session`, `inventory`, `media`) with thin route files in `app/`, and boundaries checked in CI** | good | good | good | good |
| Everything next to its route inside `app/`, with shared code in `lib/` and `components/` | good | mixed | mixed | good |
| Folders by technical kind: `components/`, `hooks/`, `services/`, `types/` | mixed | poor | poor | good |

The boundaries are introduced when the second module exists, as in step 30 of the first tutorial. A second line separates code for the Next.js server from code for the browser.

- **Everything next to its route** lost because the customer pages and the staff area need the same business code from different routes.
- **Folders by technical kind** lost because every feature is scattered, and there are no business boundaries to check.

### 7. Our own component set, with Tailwind CSS

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| Tailwind CSS with shadcn/ui: accessible components copied into the repository, where you own and change the code | good | good | good | good |
| **Tailwind CSS with your own small component set, built step by step on native HTML such as `dialog` and `popover`; a headless library only for the hard ones** | good | good | mixed | good |
| CSS Modules and everything hand-written | mixed | mixed | mixed | good |
| A complete component library, such as MUI or Mantine | good | mixed | mixed | mixed |

Components are built step by step on native HTML such as `dialog` and `popover`. A headless library is used only for the hard ones, such as the combobox.

- **shadcn/ui** lost because its components arrive finished, so the advanced React in them would be copied rather than learned. It is the common choice at work, and a step should say so.
- **CSS Modules** lost because menus and comboboxes would be entirely hand-written, and spacing, colours and dark mode need a system of their own.
- **A complete library** lost because most of its components run in the browser, and the reader learns its API rather than React.

Known limits: about 5 to 8 steps add no shop feature, and accessibility is our responsibility. Automated checks find only part of the problems.

### 8. Generated types, hand-written API client

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Generate only the types; write a small typed fetch client ourselves. CI fails if the types no longer match the contract** | good | good | mixed | good |
| Generate types, client functions, Zod schemas and React Query hooks | mixed | good | mixed | good |
| Write Zod schemas by hand and check every response while the app runs | mixed | mixed | good | mixed |

The shop API's OpenAPI file is saved here as the contract. Types are generated from it, and CI fails if they no longer match. The small typed client on top is where mapped and conditional types are taught.

- **Generating everything** lost because the most instructive code would be hidden in generated files.
- **Zod schemas for every response** lost because they duplicate what FastAPI already publishes and cost time on every request.

Zod is still used where data really is untrusted: forms, URLs, cookies and settings.

Known limit: a response that breaks the contract is not noticed while the app runs. The end-to-end tests cover much of that.

### 9. Sessions start in cookies and move to Redis

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **Start with tokens in encrypted cookies, reproduce the logout in a test, then move the session to Redis with a lock around the refresh** | good | good | good | mixed |
| Cookies only, with parallel refreshes combined inside one Next.js process | mixed | mixed | mixed | good |
| Redis sessions from the first login step | good | good | good | mixed |

The access token lives 15 minutes, and a refresh token can be used only once. If one is used twice, the shop API assumes theft and ends the whole session. The first version keeps the tokens in encrypted httpOnly cookies. A test then reproduces the logout caused by parallel requests, and the fix moves the session to Redis with a lock around the refresh.

- **Cookies only, combined inside one process** lost because it fails with a second Next.js process.
- **Redis from the start** lost because the reader would not see why it is needed.

Known limit: every request with a login reads Redis, and the storefront depends on one more service.

### 10. Runs in Docker, with several Next.js processes

| Option | User experience | Technical correctness | Risk | Cost |
|---|---|---|---|---|
| **In Docker next to the shop API, with several Next.js processes; no external accounts** | good | good | good | good |
| On Vercel, with the shop API hosted somewhere reachable | good | good | mixed | mixed |
| Docker, plus an optional last step that deploys to Vercel | good | good | mixed | mixed |

- **Vercel** lost because the shop API would have to be public on the internet, and the platform would hide the topics worth learning: shared caches, revalidation across processes and clean shutdown.
- **An optional Vercel step at the end** lost for the same reason; nothing in the project requires it.

## Routine choices

- **Starting knowledge (Q3):** modern JavaScript, React basics and everyday TypeScript; everything beyond that is explained.
- **Length (Q6):** about 70 to 85 very small steps, with a problem and its fix in separate PRs.
- **Tests (Q11):** Vitest for logic and interactive components, Playwright against the real shop API in Docker, and a small fake API only for failures that are hard to cause. CI runs take longer because they start the API.
- **TypeScript and linting (Q12):** TypeScript 6 with ESLint and Prettier. The move to TypeScript 7 gets its own step once the lint tools support it.
- **Patterns taught on purpose (Q14):**
  - Component patterns: compound components, controlled and uncontrolled inputs, generic components, headless hooks.
  - Modern React: transitions, Suspense, `use`, `useActionState`, `useOptimistic`, `Activity`, error boundaries, and what the React Compiler changes.
  - Types that prevent mistakes: discriminated unions, branded types, `satisfies`, exhaustive checks, results as values.
  - Types that compute: mapped, conditional and template literal types, `infer`, and tests for types. Only in the API client and the table, and the PRs say when not to use them.
  - State machines with a reducer, for checkout and image upload.
- **No global client store (Q14):** server data belongs to Next.js and React Query, and filters belong in the URL. One PR explains this.
- **Extra topics (Q16):** performance, search engines, browser security and observability. Two languages and Storybook are left out.
- **Topic order (Q17):** after the MVP come React Query, the staff area and uploads, and only then caching in depth, because outdated pages need someone who changes data. The basics of `use cache` appear with the first catalog page.
- **Look (Q18):** quiet and neutral, one accent colour, light and dark mode.
- **Visitor cart (Q19):** visitors can fill a cart before logging in. The Next.js server keeps it in a cookie and adds it to the account's cart at login. `POST /cart/items` adds to the quantity each time, so a failure halfway can count items twice; that gets its own problem step and fix.
- **Pace (Q20):** the roadmap first, for approval. Then one topic of stacked PRs at a time, stopping for review after each.
- **By-hand sections (Q21):** every listed command is run in a clean folder, and the result is compared with the branch, before a PR opens.

## Working agreement

Carried over from the first tutorial, as announced at the top of the interview page:

- One main concept per PR, aiming for under 300 changed lines of code, tests and configuration. The README, other documents, lockfiles and generated files don't count, and an explanation is never shortened to save lines.
- Branches are named `NN-kebab-case`. Inside a topic they are stacked: each PR targets the branch before it. PRs are merged in order, with merge commits only, and branches are never deleted.
- Merging always needs explicit approval, and so does starting the next topic.
- PR sections: Goal, Concepts, Walkthrough, Decisions and trade-offs, Build it by hand, Try it, Common mistakes, Check your understanding, Further reading. A section that would be filler is left out.
- Every PR lists all commands needed to rebuild its step by hand, leaves the project runnable with tests and lint passing, and tests its new behavior.
- A step that only reproduces a problem stays green: its test is marked as expected to fail, and the fix removes the mark. Races are forced, not left to chance.
- The README describes only what exists. Its index entry is added in a final commit once the PR address is known; addresses are never invented. `ROADMAP.md` is kept up to date.
- Only measured numbers are reported, and anything that failed or could not be verified is stated.
- Versions and official documentation are checked again in the step that introduces each library.

## Verified facts

Checked on 30 and 31 December 2026.

**Repository and machine**

- `angelprg/nextjs-in-depth` is public, with a one-line README. Merge commits are allowed, and branches are not deleted on merge.
- Node.js 26.14.0 and npm 11.21.3 are installed. pnpm 12.31.0 is available through Corepack.
- Docker answers, but no containers are running, so the shop API has to be started before the first step that needs it.

**Latest releases on npm**

| Package | Version | Package | Version |
|---|---|---|---|
| next | 16.5.3 | vitest | 5.1.2 |
| react | 19.3.1 | @playwright/test | 1.66.1 |
| typescript | 7.1.2 | eslint | 10.17.0 |
| @tanstack/react-query | 5.109.0 | typescript-eslint | 8.79.0 |
| zod | 4.6.7 | @hey-api/openapi-ts | 0.99.0 |
| tailwindcss | 4.3.5 | openapi-typescript | 7.13.0 |

**Compatibility, from the packages' own declarations**

- `typescript-eslint` 8.79.0 and `eslint-config-next` 16.5.3 support TypeScript below 6.1 only.
- `openapi-typescript` 7.13.0 declares TypeScript 5 only. `@hey-api/openapi-ts` 0.99.0 also accepts 6.
- Next.js 16.5.3 requires Node.js 20.9 or newer.

**Next.js documentation**

- New apps made with the recommended defaults have [Cache Components](https://nextjs.org/docs/app/getting-started/caching) enabled. Existing apps opt in, and the previous model is documented on a separate page.
- The [backend for frontend guide](https://nextjs.org/docs/app/guides/backend-for-frontend) advises sending the backend only the headers it needs, and not relying on `proxy.ts` alone for authorization.

**The shop API, read from its code**

- Login takes a form and returns the tokens as JSON. The API sets no cookies.
- `GET /orders` returns only the caller's own orders. There is no list of all orders for staff.
- Products can be read only by id, not by slug.
- Product lists contain no images. They come from `/products/{id}/images`, one product at a time.
- A variant can be added and removed, but not changed, so its price cannot be edited.
- Reading stock returns only the available number. Staff see stock on hand and reserved only in the answer to a change.
- Changing a product requires its `ETag` in `If-Match`. Checkout accepts an `Idempotency-Key`.
- Prices are whole cents in EUR, and a customer can have at most 3 open orders by default.
- The login limit counts attempts per client address and account together.

## Risks

- **The project could stall.** 70 to 85 steps mean as many reviews. The milestones leave a finished product at three points.
- **The login limit changes meaning.** All logins now come from the address of the Next.js server, so the limit effectively counts per account. A stranger could then lock the owner out, which the first tutorial prevented on purpose. The session topic must pass on the visitor's address in a way the shop API can trust.
- **Parallel refreshes log customers out** until the session moves to Redis. The step that introduces login must say so.
- **The two repositories can drift apart.** The saved contract, the CI check and the named API version limit this.
- **The type generator is still in version 0.x**, so it may change in breaking ways. Only types are generated, which keeps a replacement possible.
- **Our own components may have accessibility bugs.** Keyboard tests and automated checks are part of the steps that build them.
- **A strict Content Security Policy works against prebuilt pages**, because a fresh code per request cannot be part of a stored page. The security topic has to show the trade-off and measure it.
- **CI depends on the shop API starting.** Docker Compose includes it directly from GitHub at a fixed commit. Compose 5.8.1 reads such a configuration without errors, but the services have not been started this way yet; step 08 verifies it.
- **Direct uploads need permission from the image storage.** Browsers only send files to another address if it allows that. Whether RustFS is set up for it has not been checked; step 67 does, and may need one more change in the shop API.
- **Dependencies will move.** A lockfile fixes versions, and upgrades get their own PR.

## Deferred

No question was deferred on the page. These are left for later on purpose:

- **TypeScript 7:** reopened when `typescript-eslint` and `eslint-config-next` support it.
- **Two languages:** reopened if the shop API stores product texts in more than one language.
- **Storybook:** reopened if the component set grows beyond what a simple page in the app can show.

## Open threads

None. No discussion on the page ended without a decision.

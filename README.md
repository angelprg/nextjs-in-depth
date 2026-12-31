# Next.js in depth: a storefront, one pull request at a time

## Overview

This repository builds the storefront of an online clothing shop from an empty folder and explains every step. It is a tutorial first and a product second: the code is written the way a production project of this size would be, but clarity for the reader wins over speed and number of features.

It is the second half of a pair. The shop itself, with its catalog, stock, carts and orders, is the API built in [FastAPI in depth](https://github.com/angelprg/fast-api-in-depth). This project gives it a face: pages where customers browse and order. A staff area, where the shop is run, will follow. You can follow it without having read the first one.

You read the tutorial through its **pull requests**. Each one adds a single concept, and its description explains the theory, the code and the alternatives.

## What you will learn

- Next.js with the App Router: server components, streaming, server actions and caching
- Modern React: Suspense, transitions, optimistic updates and the React Compiler
- Component design: compound components, headless hooks and accessibility
- Advanced TypeScript: types that prevent mistakes, and types that compute other types
- Sessions, token refresh and what must never reach the browser
- React Query, and when it is worth having
- Testing with Vitest, and with Playwright against the real API
- Performance, browser security, tracing and safe updates

**You should already know** modern JavaScript, the basics of React (components, props, state and effects), everyday TypeScript, HTTP and Git. These are used without explanation. Everything newer or deeper is explained the first time it appears.

## How to follow the tutorial

Every step has a number, a branch and a pull request with the same content. Branches are never deleted, so you can always return to any step.

1. Open the first pull request in the [tutorial index](#tutorial-index) and read its **Goal** and **Concepts**.
2. Check out its branch to have the project exactly as it was at that step:

   ```bash
   git switch 01-project-setup
   ```

3. Follow the **Walkthrough** with the "Files changed" tab open. Reading the PR commit by commit also works, since the commits follow a logical order.
4. Run the commands in **Try it**, then answer the questions at the end.
5. Move on to the next number.

The pull requests of a topic are stacked: each one starts from the branch before it, so its diff shows only what that step adds.

[ROADMAP.md](ROADMAP.md) lists all the planned steps. The [design document](docs/nextjs-storefront-tutorial-design.md) records the decisions behind them.

## Architecture

The project is one Next.js application. A Node.js process, called the Next.js server in this tutorial, turns the components in `src/app` into HTML. The pages share one layout: the home page with the newest products, all products, a page for each product, a search, and a size guide. Whatever is the same for everybody is rendered during the build and sent at once. The products come from the shop API for each request, and are streamed into the page when they are ready. The filters of the product list are part of its address. Only the size finder, the search and the choice of a variant also run in the browser; everything else arrives there as finished HTML. If the shop API does not answer, only the parts that need it are replaced by a message. The server refuses to start if a setting is missing or wrong.

Customers can register, log in, fill a cart, order, and follow their orders. The browser only gets a cookie with a random number. The tokens for the shop API stay on the server, encrypted in Redis, and are renewed there. Visitors can fill a cart before they log in. It is kept in a cookie, and moves into their account at the login. An order carries a key, so that sending it again after a lost answer does not order twice.

Two things change while a page is open. The stock of a product is asked for again every ten seconds, and the status of an order arrives as a stream, which our server passes on from the shop API. Both are kept in the browser by React Query.

The shop API runs next to it in Docker, together with its database. `compose.yaml` takes it from its own repository, at a fixed commit. Its description of itself is saved here as a contract, and the TypeScript types are generated from that. CI fails if the three no longer belong together.

| Path | Purpose |
|---|---|
| `src/app/` | The pages of the shop. The folders become the addresses |
| `src/app/globals.css` | The design tokens: colours and font |
| `src/app/api/` | Addresses for our own scripts in the browser, which cannot reach the shop API |
| `src/catalog/` | Everything about products |
| `src/session/` | Accounts, login and logout, and requests to the shop API as a customer |
| `src/cart/` | The cart of a customer, and the cart of a visitor |
| `src/inventory/` | How many pieces are left |
| `src/orders/` | The checkout, and the orders of a customer |
| `boundaries.mjs` | Which of these modules may use which |
| `src/shared/` | Parts that belong to no single page, and the settings |
| `src/shared/ui/` | Our own components, such as buttons. They know nothing about a shop |
| `src/shared/money.ts`, `src/shared/brand.ts` | Prices and ids that cannot be mixed up |
| `src/shared/shop-api/request.ts` | Sends every request to the shop API, and knows the type of each answer |
| `src/shared/shop-api/result.ts` | What a request returns: an answer or a problem |
| `src/shared/shop-api/endpoints.ts` | The endpoints we use, and the types computed from them |
| `src/shared/shop-api/openapi.json` | The contract: what the shop API offers |
| `src/shared/shop-api/generated/` | Types made from the contract. Never edit them by hand |
| `src/instrumentation.ts` | Runs once when the server starts, and checks the settings |
| `compose.yaml` | Starts the shop API |
| `scripts/sample-data.ts` | Fills the shop with products |
| `openapi-ts.config.ts` | Settings for generating the types |
| `.env.example` | All settings, with values for a laptop |
| `next.config.ts` | Settings of Next.js |
| `tsconfig.json` | Settings of TypeScript |
| `eslint.config.mjs` | The rules for finding likely mistakes |
| `prettier.config.mjs` | The layout of the code |
| `vitest.config.ts` | Settings of the tests, which are next to the code in files named `*.test.ts` or `*.test.tsx`. Tests of types run in `pnpm typecheck` |
| `e2e/` | Tests that use the application in a real browser |
| `playwright.config.ts` | Settings of these tests |
| `.github/workflows/ci.yml` | The checks GitHub runs on every pull request |
| `package.json` | Dependencies and the commands to work with the project |
| `pnpm-lock.yaml` | The exact version of every dependency |
| `.node-version` | The version of Node.js for this project |

### Where data lives

For each piece of data, take the first line that fits:

| The data | Lives in | Example |
|---|---|---|
| Follows from other data | Nowhere. Calculate it | The total while a quantity changes |
| Should survive a reload, or be sent to a friend | The address | Filters of the product list |
| Comes from the shop, and is right until somebody does something | Server components, and server actions that refresh the page | Products, cart, orders |
| Comes from the shop, and changes while somebody looks at it | React Query | Stock, further pages of a list, status of an order |
| Belongs to one component | `useState`, or `useReducer` for several steps | An open dialog, the checkout |
| Belongs to components that stand inside of each other | A context | The chosen variant |

There is no global store, such as Redux or Zustand, because nothing is left for it.

## Getting started

You need Git, [Node.js](https://nodejs.org/en/download) 26, [pnpm](https://pnpm.io/installation) and [Docker](https://docs.docker.com/get-started/get-docker/) with Compose.

```bash
git clone https://github.com/angelprg/nextjs-in-depth.git
```

```bash
cd nextjs-in-depth
```

Install the dependencies:

```bash
pnpm install
```

Create your own settings from the example. Git ignores the copy:

```bash
cp .env.example .env.local
```

Start the shop API. The first time, this takes some minutes:

```bash
pnpm api:up
```

Fill the shop with products:

```bash
pnpm api:sample-data
```

Its documentation is at <http://localhost:8000/docs>. `pnpm api:down` stops it and keeps the data.

Start the application. Changes appear in the browser as soon as you save a file:

```bash
pnpm dev
```

Open <http://localhost:3000>.

To see what visitors would get, build the application and start the result:

```bash
pnpm build
```

```bash
pnpm start
```

Run the tests:

```bash
pnpm test
```

`pnpm test:watch` keeps running, and repeats the affected tests after each change.

The end-to-end tests use a real browser, which has to be downloaded once:

```bash
pnpm exec playwright install --only-shell chromium
```

They build the application, start it at port 3100, and need the shop API with its sample data:

```bash
pnpm test:e2e
```

### Using a newer shop API

Change the commit in `compose.yaml` and run `pnpm api:up`. Then save the new contract and generate the types again:

```bash
pnpm api:contract
```

```bash
pnpm api:types
```

`pnpm typecheck` now lists the places that no longer fit.

### Checking the code

Check the types. It first generates types for the addresses of the pages:

```bash
pnpm typecheck
```

Find likely mistakes:

```bash
pnpm lint
```

Format the code:

```bash
pnpm format
```

GitHub Actions runs the same checks and the tests on every pull request. A second job starts the shop API, compares it with the saved contract, builds the application and runs the end-to-end tests. The steps are in [`ci.yml`](.github/workflows/ci.yml).

## Tutorial index

### 1. Foundations

| Pull request | Branch | What it teaches |
|---|---|---|
| [01: Project setup with pnpm](https://github.com/angelprg/nextjs-in-depth/pull/1) | `01-project-setup` | What a Next.js project consists of, and lockfiles with pnpm |
| [02: Code quality with TypeScript, ESLint and Prettier](https://github.com/angelprg/nextjs-in-depth/pull/2) | `02-code-quality` | What a type checker, a linter and a formatter each catch |
| [03: Pages and layouts](https://github.com/angelprg/nextjs-in-depth/pull/3) | `03-pages-and-layouts` | How folders become addresses, and why a layout stays when the page changes |
| [04: Tests and continuous integration](https://github.com/angelprg/nextjs-in-depth/pull/4) | `04-tests-and-ci` | Testing plain functions with Vitest, and checks on a clean machine for every pull request |
| [05: Server and client components](https://github.com/angelprg/nextjs-in-depth/pull/5) | `05-server-and-client-components` | What runs where, what is sent to the browser, and hydration |
| [06: Styling with Tailwind CSS](https://github.com/angelprg/nextjs-in-depth/pull/6) | `06-styling-with-tailwind` | Utility classes, design tokens and what they cost |
| [07: Typed settings](https://github.com/angelprg/nextjs-in-depth/pull/7) | `07-typed-settings` | Checking untrusted values with Zod, failing early, and keeping server code out of the browser |

### 2. Contract and API client

| Pull request | Branch | What it teaches |
|---|---|---|
| [08: The shop API in Docker Compose](https://github.com/angelprg/nextjs-in-depth/pull/8) | `08-shop-api-in-compose` | Using another repository at a fixed commit, and creating sample data through its public API |
| [09: Generated types](https://github.com/angelprg/nextjs-in-depth/pull/9) | `09-generated-types` | A contract between two projects, types generated from it, and a check that they still match |
| [10: A generic get function](https://github.com/angelprg/nextjs-in-depth/pull/10) | `10-generic-get` | Generics, `keyof` and indexed access: the address decides the type of the answer |
| [11: Types that compute other types](https://github.com/angelprg/nextjs-in-depth/pull/11) | `11-types-that-compute` | Mapped, conditional and template literal types, `infer`, and tests for types |
| [12: Types that prevent mistakes](https://github.com/angelprg/nextjs-in-depth/pull/12) | `12-types-that-prevent-mistakes` | Results instead of exceptions, exhaustive checks, and branded types for ids and money |

### 3. Catalog pages

| Pull request | Branch | What it teaches |
|---|---|---|
| [13: Product list](https://github.com/angelprg/nextjs-in-depth/pull/13) | `13-product-list` | Async server components, `use cache`, and a type of our own at the border |
| [14: End-to-end tests](https://github.com/angelprg/nextjs-in-depth/pull/14) | `14-end-to-end-tests` | Tests in a real browser, locators, and what a tool can say about accessibility |
| [15: Streaming](https://github.com/angelprg/nextjs-in-depth/pull/15) | `15-streaming` | Suspense, partial prerendering, and placeholders with the right shape |
| [16: Request waterfall](https://github.com/angelprg/nextjs-in-depth/pull/16) | `16-request-waterfall` | **Problem:** requests that wait for each other without a reason |
| [17: Parallel requests](https://github.com/angelprg/nextjs-in-depth/pull/17) | `17-parallel-requests` | `Promise.all`, components that load their own data, and `cache` |
| [18: Errors and not found](https://github.com/angelprg/nextjs-in-depth/pull/18) | `18-errors-and-not-found` | Error boundaries, time limits, and pages for what does not exist |
| [19: Product page](https://github.com/angelprg/nextjs-in-depth/pull/19) | `19-product-page` | Dynamic routes, metadata, and why the status is 200 |
| [20: Variant picker](https://github.com/angelprg/nextjs-in-depth/pull/20) | `20-variant-picker` | State and derived values, and why no effect is needed |
| [21: Filters in the address](https://github.com/angelprg/nextjs-in-depth/pull/21) | `21-filters-in-the-url` | The address as state, and input that nobody can trust |
| [22: Search while typing](https://github.com/angelprg/nextjs-in-depth/pull/22) | `22-search-while-typing` | **Problem:** an old answer replaces a new one |
| [23: Transitions](https://github.com/angelprg/nextjs-in-depth/pull/23) | `23-transitions` | `useDeferredValue`, `useTransition`, and `use` |
| [24: One request per image](https://github.com/angelprg/nextjs-in-depth/pull/24) | `24-one-request-per-image` | **Problem:** each card of a list costs a request |
| [25: Product images](https://github.com/angelprg/nextjs-in-depth/pull/25) | `25-product-images` | `next/image`, `sizes`, and a server that must not load everything |

### 4. Component set

| Pull request | Branch | What it teaches |
|---|---|---|
| [26: Button and links](https://github.com/angelprg/nextjs-in-depth/pull/26) | `26-button-and-links` | Props of real elements, `ref` as a prop, and a component that can take several forms |
| [27: Form fields](https://github.com/angelprg/nextjs-in-depth/pull/27) | `27-form-fields` | Controlled and uncontrolled fields, `useId`, and errors that everybody notices |
| [28: Dialog](https://github.com/angelprg/nextjs-in-depth/pull/28) | `28-dialog` | Refs, effects with a cleanup, and the native `dialog` |
| [29: Compound components](https://github.com/angelprg/nextjs-in-depth/pull/29) | `29-compound-components` | Components that share a context, a roving tabindex, and `Activity` |
| [30: Headless hooks](https://github.com/angelprg/nextjs-in-depth/pull/30) | `30-headless-hooks` | Hooks that only contain behaviour, and when to take a library |
| [31: Dark mode](https://github.com/angelprg/nextjs-in-depth/pull/31) | `31-dark-mode` | What the server cannot know, and a page without a flash |
| [32: Image gallery](https://github.com/angelprg/nextjs-in-depth/pull/32) | `32-image-gallery` | Two pages at the same time, and a dialog with an address |

### 5. Session

| Pull request | Branch | What it teaches |
|---|---|---|
| [33: Registration](https://github.com/angelprg/nextjs-in-depth/pull/33) | `33-registration` | Server actions, `useActionState`, and a form that works without JavaScript |
| [34: Login](https://github.com/angelprg/nextjs-in-depth/pull/34) | `34-login` | Where tokens belong, cookies in detail, and encryption that also proves something |
| [35: Module boundaries](https://github.com/angelprg/nextjs-in-depth/pull/35) | `35-module-boundaries` | What a module offers to others, and rules that a computer checks |
| [36: Protected pages](https://github.com/angelprg/nextjs-in-depth/pull/36) | `36-protected-pages` | Why a check belongs to the data, and a door that is easy to forget |
| [37: Token refresh](https://github.com/angelprg/nextjs-in-depth/pull/37) | `37-token-refresh` | Tokens that end early, and the moment when a cookie can still change |
| [38: Parallel refresh](https://github.com/angelprg/nextjs-in-depth/pull/38) | `38-parallel-refresh` | **Problem:** three tabs at once end the session |
| [39: Sessions in Redis](https://github.com/angelprg/nextjs-in-depth/pull/39) | `39-redis-sessions` | Sessions on the server, and a lock for all processes |
| [40: Login limit behind a server](https://github.com/angelprg/nextjs-in-depth/pull/40) | `40-login-limit-behind-a-server` | **Problem:** a stranger can lock the owner out |
| [41: Client address](https://github.com/angelprg/nextjs-in-depth/pull/41) | `41-client-address` | Which address in a header is true, and why it depends on the installation |

### 6. Cart and orders (MVP)

| Pull request | Branch | What it teaches |
|---|---|---|
| [42: Cart page](https://github.com/angelprg/nextjs-in-depth/pull/42) | `42-cart-page` | Pages that mix shared and personal content |
| [43: Add to cart](https://github.com/angelprg/nextjs-in-depth/pull/43) | `43-add-to-cart` | Changing data with server actions, and refreshing the page |
| [44: Optimistic updates](https://github.com/angelprg/nextjs-in-depth/pull/44) | `44-optimistic-updates` | `useOptimistic`, and going back after a failure |
| [45: Cart for visitors](https://github.com/angelprg/nextjs-in-depth/pull/45) | `45-visitor-cart` | One interface with two implementations, and who puts modules together |
| [46: Cart counted twice](https://github.com/angelprg/nextjs-in-depth/pull/46) | `46-cart-counted-twice` | **Problem:** a repeated login step adds items again |
| [47: Safe cart merge](https://github.com/angelprg/nextjs-in-depth/pull/47) | `47-safe-cart-merge` | Making a change safe to repeat |
| [48: Checkout state machine](https://github.com/angelprg/nextjs-in-depth/pull/48) | `48-checkout-state-machine` | A reducer with states that exclude each other |
| [49: Order sent twice](https://github.com/angelprg/nextjs-in-depth/pull/49) | `49-order-sent-twice` | **Problem:** a lost answer leads to a second order |
| [50: Idempotent checkout](https://github.com/angelprg/nextjs-in-depth/pull/50) | `50-idempotent-checkout` | `Idempotency-Key` from the browser to the shop API |
| [51: Order pages](https://github.com/angelprg/nextjs-in-depth/pull/51) | `51-order-pages` | Handling every state of an order |

### 7. Live data with React Query

| Pull request | Branch | What it teaches |
|---|---|---|
| [52: Polling by hand](https://github.com/angelprg/nextjs-in-depth/pull/52) | `52-polling-by-hand` | **Problem:** duplicate requests, stale answers and forgotten timers |
| [53: React Query](https://github.com/angelprg/nextjs-in-depth/pull/53) | `53-react-query` | Query keys, freshness and shared requests |
| [54: Data of the server and the browser](https://github.com/angelprg/nextjs-in-depth/pull/54) | `54-server-and-browser-data` | Handing server data to the browser, and choosing where data lives |
| [55: Endless list](https://github.com/angelprg/nextjs-in-depth/pull/55) | `55-endless-list` | Infinite queries, and noticing what becomes visible |
| [56: Live order status](https://github.com/angelprg/nextjs-in-depth/pull/56) | `56-live-order-status` | Passing a stream on, cancelling it and connecting again |

## License

[MIT](LICENSE)

# Roadmap

All 85 planned steps of the tutorial, in the order they are merged. One step is one pull request. The [design document](docs/nextjs-storefront-tutorial-design.md) explains the decisions behind the plan.

**Progress:** steps 01 to 51 have a pull request.

How to read the tables:

- **Problem** marks a step that only reproduces a problem. The step after it fixes it.
- **Needs** lists the earlier steps that a step builds on directly.
- **Needs API step** names a change in [fast-api-in-depth](https://github.com/angelprg/fast-api-in-depth) that has to be merged first. All of them are listed [at the end](#changes-in-the-shop-api).
- The README is updated in every step, so it is not repeated here.

**Milestones.** After step 25 the project is a complete catalog that visitors can browse and search. After step 51 the customer MVP is finished: customers can fill a cart, order and see their orders. After step 68 the staff area is complete, including image uploads, so every product feature exists, and the remaining steps make it faster, safer and ready to operate.

## 1. Foundations

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 01 | `01-project-setup` | pnpm, lockfiles, and what a Next.js project consists of | Smallest app that starts, README, `ROADMAP.md`, design document | None |
| 02 | `02-code-quality` | What strict TypeScript, ESLint and Prettier each catch | Type check, lint and format commands | 01 |
| 03 | `03-pages-and-layouts` | The App Router: files become routes, layouts stay in place | Shell of the shop: header, footer, two pages | 02 |
| 04 | `04-tests-and-ci` | Testing plain functions with Vitest, and continuous integration | First tests, and a workflow that runs types, lint, tests and the build on every PR | 03 |
| 05 | `05-server-and-client-components` | What runs where, what is sent to the browser, and hydration | One small interactive component, and a look at the transferred files | 03 |
| 06 | `06-styling-with-tailwind` | Utility classes and design tokens | Colours, spacing and type of the shop | 03 |
| 07 | `07-typed-settings` | Checking untrusted input with Zod, and `server-only` | Settings that stop the start if one is missing | 05 |

## 2. Contract and API client

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 08 | `08-shop-api-in-compose` | Using another repository at a fixed commit | The shop API and its sample data with one command, also in CI | 04, 07 |
| 09 | `09-generated-types` | OpenAPI as a contract between two projects | Saved contract, generated types, a CI check for differences | 08 |
| 10 | `10-generic-get` | Generics, `keyof` and indexed access types | A `get` function that knows each path and its answer | 09 |
| 11 | `11-types-that-compute` | Mapped, conditional and template literal types, `infer`, and tests for types | Path parameters, queries and bodies checked for every method | 10 |
| 12 | `12-types-that-prevent-mistakes` | Discriminated unions, exhaustive checks and branded types | Problem Details answers as results instead of exceptions; ids and money that cannot be mixed up | 11 |

## 3. Catalog pages

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 13 | `13-product-list` | Async server components, and a first look at `use cache` | Product listing from the shop API | 12 |
| 14 | `14-end-to-end-tests` | Testing the running app with Playwright, and what automated accessibility checks miss | First browser test against the real shop API, with axe, in CI | 13 |
| 15 | `15-streaming` | `Suspense`, `loading.tsx` and the static shell | Page frame at once, products when they are ready | 13 |
| 16 | `16-request-waterfall` | **Problem:** requests that wait for each other | Page with several sections and its measured timeline | 15 |
| 17 | `17-parallel-requests` | Starting early, `Promise.all`, and `cache` within one request | The same page with its new timeline | 16 |
| 18 | `18-errors-and-not-found` | Error boundaries, `notFound` and retrying | Useful pages when a product is missing or the API is down | 12, 15 |
| 19 | `19-product-page` | Dynamic routes and readable addresses | Product page by slug. **Needs API step 86** | 17, 18 |
| 20 | `20-variant-picker` | Local state, derived state, and avoiding effects | Choice of size and colour with the right price | 05, 19 |
| 21 | `21-filters-in-the-url` | The address as state, checked with Zod | Category, price, sorting and the next page survive reload and sharing | 07, 13 |
| 22 | `22-search-while-typing` | **Problem:** answers arrive in the wrong order, and typing stutters | Simple search field and a test that shows the wrong result | 21 |
| 23 | `23-transitions` | `useTransition`, `useDeferredValue` and outdated answers | Search that stays responsive and shows the last question | 22 |
| 24 | `24-one-request-per-image` | **Problem:** 20 cards cause 20 extra requests | Product cards with images, and the counted requests | 13, 19 |
| 25 | `25-product-images` | `next/image`, sizes and layout shift | Images delivered with the listing. **Needs API step 87** | 24 |

## 4. Component set

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 26 | `26-button-and-links` | Extending native props, `ref` as a prop, polymorphic components | Button and link with shared variants | 06 |
| 27 | `27-form-fields` | Controlled and uncontrolled inputs, `useId`, error messages | Text field, select and number field | 26 |
| 28 | `28-dialog` | Refs, effects with cleanup, and the native `dialog` | Dialog with correct focus | 14, 26 |
| 29 | `29-compound-components` | Sharing state through context, `use`, and `Activity` for hidden panels | Tabs with keyboard control | 14, 26 |
| 30 | `30-headless-hooks` | Separating behaviour from appearance, and when a library is the better choice | Menu on the native `popover`, and a combobox on a headless library | 14, 27 |
| 31 | `31-dark-mode` | What the server cannot know, and the flash it causes | Light and dark mode | 06, 30 |
| 32 | `32-image-gallery` | Parallel and intercepting routes | Image in a dialog with an address of its own | 25, 28 |

## 5. Session

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 33 | `33-registration` | Server actions, `useActionState`, and forms without JavaScript | Registration with errors at the right field | 12, 27 |
| 34 | `34-login` | httpOnly cookies and encryption | Login and logout, tokens kept from page scripts | 33 |
| 35 | `35-module-boundaries` | Public interfaces between feature modules | Import rules checked in CI | 34 |
| 36 | `36-protected-pages` | Checking access where data is read, and why `proxy.ts` is not enough | Account page, roles, return to the previous page after login | 34 |
| 37 | `37-token-refresh` | Expiry, and where Next.js can change cookies | Session that outlives the 15-minute token | 36 |
| 38 | `38-parallel-refresh` | **Problem:** two refreshes at once end the session | Test with several tabs that logs the customer out | 37 |
| 39 | `39-redis-sessions` | Server-side sessions and a lock shared by all processes | One refresh at a time, sessions in Redis | 38 |
| 40 | `40-login-limit-behind-a-server` | **Problem:** a stranger can lock the owner out | Test in which failed logins from elsewhere block an account | 34 |
| 41 | `41-client-address` | Which forwarded headers can be trusted | The limit counts visitors again. **Needs API step 88** | 40 |

## 6. Cart and orders (MVP)

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 42 | `42-cart-page` | Pages that mix shared and personal content | Cart page, and the count in the header without delaying the page | 35, 39 |
| 43 | `43-add-to-cart` | Changing data with server actions and refreshing the page | Add, change and remove, with messages about stock | 20, 42 |
| 44 | `44-optimistic-updates` | `useOptimistic` and going back after a failure | Quantity that reacts at once | 43 |
| 45 | `45-visitor-cart` | One interface with two implementations | Cart in a cookie for visitors, added to the account at login | 43 |
| 46 | `46-cart-counted-twice` | **Problem:** a repeated login step adds items again | Test that fails halfway through adding the cart | 45 |
| 47 | `47-safe-cart-merge` | Making a change safe to repeat | Merge with target quantities instead of additions | 46 |
| 48 | `48-checkout-state-machine` | A reducer with states that exclude each other | Checkout from review to confirmation | 43 |
| 49 | `49-order-sent-twice` | **Problem:** a lost answer leads to a second order | Test that repeats a checkout after a broken connection | 48 |
| 50 | `50-idempotent-checkout` | `Idempotency-Key` from the browser to the shop API | Checkout that can be repeated safely | 49 |
| 51 | `51-order-pages` | Exhaustive handling of every order state | Order list and details. **Customer MVP complete** | 50 |

## 7. Live data with React Query

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 52 | `52-polling-by-hand` | **Problem:** duplicate requests, stale answers and forgotten timers | Stock number kept fresh with `useEffect`, and tests that show the faults | 43 |
| 53 | `53-react-query` | Query keys, freshness and shared requests | The same number with React Query, through a route handler | 52 |
| 54 | `54-server-and-browser-data` | Handing server data to the browser cache, and choosing where state lives | First view without a loading state, and the written rule for choosing, including why there is no global store | 53 |
| 55 | `55-endless-list` | Infinite queries and watching the scroll position | Product list that continues by itself, with a way to reach the footer | 21, 54 |
| 56 | `56-live-order-status` | Passing a stream through a route handler, cancellation and reconnecting | Order page that changes when the store confirms, through the query cache | 51, 54 |

## 8. Staff area

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 57 | `57-staff-layout` | Route groups and separate layouts | Staff area behind the staff role | 35, 36 |
| 58 | `58-generic-table` | Generic components, and column types that follow the row | Typed table, used for products | 11, 57 |
| 59 | `59-staff-orders` | Mutations, and undoing them when they fail | Order list with confirm and cancel. **Needs API step 89** | 54, 58 |
| 60 | `60-product-form` | Large forms, field lists, and one schema for browser and server | Create and edit products with variants | 27, 58 |
| 61 | `61-lost-edits` | **Problem:** a conflict throws away what was typed | Two staff members edit one product | 60 |
| 62 | `62-edit-conflicts` | `ETag`, `If-Match`, and comparing three versions | Dialog that shows both changes and keeps the typed text | 28, 61 |
| 63 | `63-prices-and-stock` | Editing inside a table, with several changes under way | Prices and stock numbers. **Needs API steps 90 and 91** | 59, 60 |
| 64 | `64-two-caches-disagree` | **Problem:** the browser cache and the Next.js server show different prices | Test that edits a price and visits both pages | 63 |
| 65 | `65-one-change-two-caches` | Invalidating both sides after a change | One function per change that refreshes everything affected | 64 |

## 9. Image uploads

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 66 | `66-uploads-through-the-server` | **Problem:** size limits, and files that occupy the Next.js server | Simple upload with a server action, and its measured memory use | 60 |
| 67 | `67-direct-uploads` | Presigned uploads and an upload state machine | Files go straight to storage | 48, 66 |
| 68 | `68-upload-progress` | Progress, cancelling, previews, and limiting parallel work | Several images by drag and drop | 67 |

## 10. Caching in depth

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 69 | `69-cache-lifetimes` | Cache keys, `cacheLife`, and what belongs in the static shell | Catalog pages cached on purpose, measured before and after | 15, 65 |
| 70 | `70-cache-per-process` | **Problem:** each process has its own memory | Two processes that show different prices after an edit | 69 |
| 71 | `71-shared-cache` | A cache handler, and telling every process about a change | Cache in Redis for all processes | 39, 70 |
| 72 | `72-navigation-cache` | Prefetching, and what the browser keeps between pages | Instant navigation, and its limits after an edit | 69 |
| 73 | `73-previous-caching-model` | Reading older Next.js code | Comparison with small examples; no product change | 71 |

## 11. Performance and search engines

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 74 | `74-web-vitals-and-bundles` | Measuring first, then loading code later | Baseline of loading and reaction, and less JavaScript on customer pages | 71 |
| 75 | `75-rendering-cost` | Why components render again, what the React Compiler saves, and rendering only visible rows | Staff tables with thousands of rows, with profiles before and after | 58, 74 |
| 76 | `76-search-engines` | Metadata, canonical addresses, generated previews and structured data | Titles and previews for products, and a sitemap for a large catalog | 19, 25 |

## 12. Browser security

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 77 | `77-data-that-must-not-leak` | What crosses from server to browser | Audit of props and actions, and a test that finds secrets in the sent files | 65 |
| 78 | `78-requests-from-other-sites` | Request forgery, `SameSite` and origin checks | The same protection for server actions and route handlers | 56, 63 |
| 79 | `79-content-security-policy` | Policies, and their conflict with prebuilt pages | Policy and headers, with the measured cost of each variant | 69, 77 |

## 13. Observability

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 80 | `80-logs-and-traces` | `instrumentation.ts`, request ids, and trace context between projects | JSON logs, and one trace from the page through the shop API to the email | 71 |

## 14. Production

| # | Branch | Main concept | What gets built | Needs |
|---|---|---|---|---|
| 81 | `81-failing-gracefully` | Time limits, retries, and pages without the API | Catalog that stays readable while the shop API is down | 18, 71 |
| 82 | `82-production-image` | Standalone output, multi-stage builds and a non-root user | Small image, started by Compose | 04, 71 |
| 83 | `83-health-and-shutdown` | Readiness and finishing work in progress | Processes behind a proxy that can be replaced one by one | 56, 82 |
| 84 | `84-old-tabs-after-an-update` | **Problem:** an open page calls code that no longer exists | Test that updates the shop while a page is open | 83 |
| 85 | `85-safe-updates` | Deployment ids, shared keys, and a load test during an update | Update without failed requests, as far as measured | 84 |

## Changes in the shop API

These are separate pull requests in fast-api-in-depth, numbered after its last step, 85. Each is written when the step here that needs it is reached, and follows that repository's rules. The numbers assume that nothing else is added there first.

| # | Branch | What changes | Needed by |
|---|---|---|---|
| 86 | `86-product-by-slug` | Read a product by its slug | 19 |
| 87 | `87-images-in-lists` | Product lists contain the first image | 25 |
| 88 | `88-trusted-client-address` | The login limit uses the visitor address sent by a trusted server | 41 |
| 89 | `89-staff-orders` | Staff can list and read all orders | 59 |
| 90 | `90-change-variant-price` | Change a variant instead of removing and adding it | 63 |
| 91 | `91-staff-stock-numbers` | Staff can read stock on hand and reserved | 63 |

## How this repository gets the shop API

Docker Compose includes fast-api-in-depth directly from GitHub, at a fixed commit. The same command works on a laptop and in CI, and no copy of the API is kept here. A step that needs an API change moves the commit forward. Compose 5.8.1 reads such a configuration without errors; starting the services this way is verified in step 08.

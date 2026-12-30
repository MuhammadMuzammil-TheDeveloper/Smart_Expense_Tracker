# Test report

Smart Expense Tracker with Analytics, Phase 10. Tests run on 24 December 2026 on Windows 11 with
Node.js 24, against a local MongoDB server and the production build of the frontend.

## Summary

| Part | Tool | Result |
| --- | --- | --- |
| Backend unit and API tests | Jest, Supertest | 270 of 270 passed (20 files) |
| Frontend tests | Vitest, React Testing Library | 35 of 35 passed (8 files) |
| Code rules | ESLint, backend and frontend | No findings |
| Full user flow in production mode | Chrome 159, Edge 159 | Passed, see note 1 |
| Responsive layout | Chrome, 96 page views | Passed, after one fix |
| Usability test with people | Manual | **Open, see below** |
| Deployed version | Manual | **Open, see below** |

## Tests of the 3D interface, 29 December 2026

The backend did not change. The browser tests used the production build and a separate test database.

| Check | Result |
| --- | --- |
| Frontend tests | 37 of 37 passed (9 files) |
| Full user flow, Chrome 159 and Edge 159 | 43 of 43 checks passed in each |
| Accessibility rules (axe) and sideways scrolling, 13 pages, 5 widths, light and dark | 0 problems, after one fix |
| Less movement requested | Pictures stand still, 0 animations |
| Browser without 3D | All names and amounts are shown as text |
| Movement on a laptop with Intel Iris Xe graphics | 60 frames per second |
| Overview with 1,000 transactions, 5 loads | Amounts after 0.75 to 1.5 s, 3D after 1.2 to 4.0 s, first load slowest |
| Real phones, Firefox, Safari | **Not tested** |

One frontend test ran into its time limit once, while two browsers and three test runs used the
computer at the same time. It passed in every run on its own.

## Earlier results

The later audit, the corrected bugs and the tests of the new design are in
[QA_AUDIT_REPORT.md](QA_AUDIT_REPORT.md).

Repeat the automated tests with `npm run lint` and `npm test` in `backend` and in `frontend`.

## Full user flow

The backend ran with `NODE_ENV=production`, the frontend with the security headers of `vercel.json`,
and a local mail server received the emails.

| Step | Expected | Chrome | Edge |
| --- | --- | --- | --- |
| Register | Overview opens | Pass | Pass |
| Budget of Rs 1,000, expense of Rs 850 | Alert: 85% used | Pass | Pass |
| Another expense of Rs 200 | Alert: exceeded by Rs 50 | Pass | Pass |
| Open `/analytics` directly | Charts appear | Pass | Pass |
| Download PDF and CSV | Files are saved | Pass | Pass |
| Log out, request a password reset | Email arrives over an encrypted connection | Pass | Pass |
| Set a new password, log in | Overview opens | Pass | Pass |
| Unknown address | "Not found" page | Pass | Pass |
| Page code cannot be loaded | Page with "Load again" | Not run | Pass |
| Server needs 6 seconds to answer | "The server is starting", then the page | Not run | Pass |

Savings goals and the admin area are covered by the API tests and the layout check, not by this flow.

**Note 1.** In one round of three parallel runs, two runs stopped because the amount field was empty
after the script had typed into it. It did not happen again in more than 230 repetitions of that
step, and slow loading does not clear the field. The cause was not found. It is probably the timing
of the script, but watch for it in the usability test.

## Security

| Check | Result |
| --- | --- |
| Other users and admins cannot change or delete somebody's records (all 4 modules) | Pass |
| Requests without a valid login are refused | Pass |
| Database operators in queries (`?type[$ne]=...`) are refused | Pass |
| A request cannot choose the owner of a record | Pass |
| HTML in text is returned as plain data; the frontend never inserts raw HTML | Pass |
| Password guessing, reset emails and mass registration are limited | Pass |
| Security headers; private answers are not stored (`Cache-Control: no-store`) | Pass |
| No real `.env` file, database URI or key found in the Git history | Pass |
| `npm audit --omit=dev` | 0 known problems |

`npm audit` with development tools reports 0 as well. `overrides` in `backend/package.json` brings in
the corrected versions of `glob` and `minimatch`, which Jest and nodemon use.

## Performance

An account with 1,000 transactions, local server, production build, 5 page loads each:

| Page | Slowest load | Requirement |
| --- | --- | --- |
| Overview | 0.2 s | 3 s |
| Transactions | 0.2 s | |
| Analytics, 12 months | 0.7 s | |
| Budgets | 0.3 s | |

The deployed version is slower because of the internet connection, most of all when the free server
has been asleep.

## Responsive layout and keyboard

All 16 pages were opened at 360, 414, 768, 1024 and 1440 pixels in dark mode, and at 360 pixels in
light mode too, with very long names and amounts. No page scrolls sideways. On the Budgets page, 19
keyboard stops all showed a visible focus outline.

## Problems found and solved in this phase

| Problem | Solution |
| --- | --- |
| Budget card was wider than a 360 pixel screen with very large amounts | The amounts wrap |
| Successful registrations were not limited | At most 50 per address in 15 minutes |
| Browsers could store private answers | `Cache-Control: no-store` |
| The app gave up after 10 seconds, but a sleeping free server needs longer | It waits 60 seconds and explains the delay |
| A crash or missing page code showed a technical error | Error page with a way out |

## Open: tests by the team

Fill in real results only.

| Test | Tester and date | Result |
| --- | --- | --- |
| Firefox: register, add a transaction, download a PDF | | |
| Real Android phone | | |
| Real iPhone | | |
| CSV opened in Excel | | |
| Deployed app: list in the README, section Deployment, step 6 | | |

Usability test: give 3 to 5 people these tasks without helping them. Note the time and where they
hesitate.

| Task | Person 1 | Person 2 | Person 3 |
| --- | --- | --- | --- |
| Create an account and add an expense | | | |
| Set a budget for food and find out how much is left | | | |
| Find the category with the highest spending | | | |
| Download this month's report | | | |
| Create a savings goal | | | |

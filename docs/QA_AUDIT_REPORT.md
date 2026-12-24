# Final QA audit report

Smart Expense Tracker with Analytics. Audit date: 24 December 2026.
Reference: the project proposal of 17 November 2026.

**Sections 1 to 11 describe the state before the fixes. Section 12 has the state afterwards.**

No source code was changed during this audit. All tests that write data used local test databases
with new test accounts, which were deleted afterwards. The Atlas database was not used for testing.

## 1. Result

**The application works and is ready for a local demonstration. The project is not yet complete
according to the proposal.**

| Open point | Why it matters |
| --- | --- |
| The application is not deployed | Objective 6 and the first expected outcome of the proposal |
| A user cannot change their profile | "Profile management" is in the scope of the proposal |
| No usability test with people | The proposal asks for one in the test report |
| Not tested in Firefox | The proposal names Chrome, Firefox and Edge |
| No database backup is set up | The proposal names backups through Atlas |

No critical bug was found. No user could read or change another user's data in any test.

## 2. Test statistics

| Test run | Checks | Passed | Failed |
| --- | --- | --- | --- |
| Backend unit and API tests (Jest, Supertest) | 247 | 247 | 0 |
| Frontend tests (Vitest, React Testing Library) | 25 | 25 | 0 |
| ESLint, backend and frontend | 2 | 2 | 0 |
| Production build of the frontend | 1 | 1 | 0 |
| Audit of the API | 286 | 274 | 12 |
| Database failure, restart, 30 users at once | 8 | 7 | 1 |
| Interface flow in Chrome 159 | 49 | 46 | 3 |
| Interface flow in Edge 159 | 49 | 46 | 3 |
| Dialogs, downloads, phone navigation (both browsers) | 10 | 8 | 2 |
| Layout: 128 page views at 6 widths (3 runs) | 3 | 3 | 0 |
| API timeout and page speed | 2 | 2 | 0 |

Backend line coverage is 96%. Frontend coverage was not measured.

The failed checks are explained in section 6, with these exceptions:

- Five failed API checks are one finding: five possible addresses for changing a profile (BUG-01).
- One failed API check was a wrong expectation of the test: a broken address gives 404, not 400.
- One failed API check asked whether the app itself refuses plain HTTP. HTTPS is the task of the
  hosting service, so this counts as not tested.
- Three interface checks (focus after Escape, PDF, CSV) failed at first in both browsers because of
  mistakes in the test script. They passed after the script was corrected and count as passed.
- In parallel runs the test browser crashed four times on different pages while the computer was low
  on memory. The same pages passed without a crash when run alone. The cause was not proven.

## 3. Architecture

| Layer | Finding |
| --- | --- |
| Frontend | React 19, React Router, Tailwind CSS, Recharts. One folder per feature. |
| Backend | Express 5: routes, controllers, services, repositories, models. Only repositories use Mongoose. |
| Database | The five collections of the proposal, with the unique index on `users.email` and the index on transactions (`userId`, `date`) |
| Validation | Joi checks every body, query and id. Unknown fields are refused. |
| Placeholder code | No TODO, mocked API or invented chart data. The home page shows an example budget to visitors. |

The code follows the structure in the README. No part needs to be rewritten.

## 4. Compliance matrix

"Tested" means a test was executed in this audit. Evidence names the test file or the audit check.

### Functional requirements

| Requirement | Implemented | Tested | Result | Evidence |
| --- | --- | --- | --- | --- |
| FR1 Register with name, email, password | Yes | Yes | PASS | `auth.test.js`; 10 kinds of wrong input refused; 8 simultaneous sign-ups gave 1 account |
| FR2 Login, users limited to their own data | Yes | Yes | PASS | `security.test.js`; two accounts and an admin tried every module |
| FR3 Add, edit, delete income and expenses | Yes | Yes | PASS | `transactions.test.js`; done through the interface in Chrome and Edge |
| FR4 Default and custom categories | Yes | Yes | PASS | `categories.test.js`; Food, Transport, Bills, Education exist. See BUG-04 |
| FR5 Monthly budget per category | Yes | Yes | PASS | `budgets.test.js`; 6 simultaneous requests gave 1 budget |
| FR6 Alert at 80% and 100% | Yes | Yes | PASS | Table "Budget limits" below; alerts seen in the interface |
| FR7 Charts: trend, category share, income vs. expense | Yes | Yes | PASS | Totals equal an independent calculation from 150 transactions |
| FR8 Filter and search by date, category, type, amount | Yes | Yes | PASS | 12 filters compared with an independent calculation |
| FR9 Monthly report as PDF and CSV | Yes | Yes | PASS | Files saved, opened and read; totals correct. See BUG-02, BUG-14 |
| FR10 Create and track savings goals | Yes | Yes | PASS | `goals.test.js`; 5 calculations, 20 simultaneous deposits |
| FR11 Admin views users, manages default categories | Yes | Yes | PASS | `admin.test.js`; 7 admin requests by a normal user gave 403. See BUG-05 |

### Non-functional requirements

| Requirement | Implemented | Tested | Result | Evidence |
| --- | --- | --- | --- | --- |
| Passwords hashed with bcrypt | Yes | Yes | PASS | Database record checked: bcrypt, cost 12 |
| JWT-protected routes | Yes | Yes | PASS | 13 requests without login and 10 with bad tokens or headers gave 401 |
| Input validation and sanitization | Yes | Yes | PASS | See section 5; small gap in BUG-11 |
| HTTPS in production | Depends on hosting | No | NOT TESTED | Not deployed. The API sends the HSTS header. |
| Dashboard within 3 s for 1,000 transactions | Yes | Yes | PASS | Slowest of 6 loads: 0.4 s, measured on this computer. See section 7 |
| Responsive from 360 px | Yes | Yes | PASS | 128 page views at 360, 375, 390, 768, 1024, 1440 px, none scrolls sideways |
| A new user can add a transaction without instructions | Unknown | No | NOT TESTED | Needs people |
| Consistent error messages | Yes | Yes | PARTIALLY IMPLEMENTED | One format everywhere, but a database failure gives a general message after 10 s (BUG-03) |
| Database backups through Atlas | No | No | NOT IMPLEMENTED | Nothing in the project or README sets one up |
| Modular code, ESLint, README | Yes | Yes | PASS | ESLint reports nothing |
| Chrome | Yes | Yes | PASS | Version 159 |
| Edge | Yes | Yes | PASS | Version 159 |
| Firefox | Unknown | No | NOT TESTED | Not installed on the test computer |

### Modules and features

| Requirement | Implemented | Tested | Result | Evidence |
| --- | --- | --- | --- | --- |
| Login, logout | Yes | Yes | PASS | Logout makes the token invalid on the server |
| Password reset | Yes | Yes | PASS | Link works once and expires. Sending real email was not tested. |
| Profile management | View only | Yes | PARTIALLY IMPLEMENTED | BUG-01 |
| USER and ADMIN roles | Yes | Yes | PASS | A role sent at registration is refused |
| Default categories protected from users | Yes | Yes | PASS | Edit and delete give 403 |
| Used category cannot be deleted | Yes | Yes | PARTIALLY IMPLEMENTED | Works, except for simultaneous requests (BUG-04) |
| Notes, payment methods, sorting, pages | Yes | Yes | PASS | 5 methods, 4 orders, pages compared |
| Budget progress after edit and delete | Yes | Yes | PASS | Amount, month, category and type changed, then deleted |
| Income does not count towards a budget | Yes | Yes | PASS | Spent amount unchanged |
| Chart: monthly spending trend | Yes | Yes | PASS | 22 months without gaps |
| Chart: category share (pie) | Yes | Yes | PASS | Amounts and percentages correct |
| Chart: income vs. expense | Yes | Yes | PASS | Every month correct |
| Chart: budget progress | Yes | Yes | PASS | On Overview, Analytics and Budgets |
| Top spending categories | Yes | Yes | PASS | Order and amounts correct |
| Charts follow new, edited, deleted records | Yes | Yes | PASS | 50, then 70, then 0 |
| Empty dashboard | Yes | Yes | PASS | New account shows guidance |
| Date-range reports, empty reports | Yes | Yes | PASS | PDF and CSV of all three kinds opened |
| Special characters in reports | Mostly | Yes | PARTIALLY IMPLEMENTED | CSV correct; PDF loses emoji and Chinese (BUG-14) |
| Admin: users and statistics | Yes | Yes | PASS | No hashes, amounts or notes are sent |
| Advanced feature: savings goal with monthly need | Yes | Yes | PASS | Also reached, overdue and due-today goals |
| Deployment on Vercel, Render, Atlas | Prepared | No | NOT IMPLEMENTED | Configuration files exist, no live address |
| Automatic tests on GitHub | File exists | No | NOT TESTED | Never run |
| Test report with usability test | Partly | No | PARTIALLY IMPLEMENTED | Usability part of `TEST_REPORT.md` is empty |

### Budget limits

| Spent of the limit | Expected | Actual |
| --- | --- | --- |
| 79.99% | No alert | No alert |
| 80% | Warning | Warning |
| 80.01% | Warning | Warning |
| 99.99% | Warning | Warning |
| 100% | Limit reached | Limit reached |
| 100.01% and 125% | Limit reached | Limit reached |

## 5. Security

| Test | Result | Evidence |
| --- | --- | --- |
| 1 to 6. Access to another user's transactions, budgets, goals, categories, reports | PASS | A second user and an admin got 404 or their own empty lists |
| 7. Normal user on admin addresses | PASS | 403 |
| 8. Altered tokens | PASS | Changed user, other secret, `alg: none` and HS512 refused |
| 9, 10. Expired token, missing or wrong header | PASS | 401 |
| 11. NoSQL injection | PASS | Operators in body and query refused with 400 |
| 12. XSS | PASS | Script in a note is shown as text and not run |
| 13. Mass assignment | PASS | `role`, `userId`, `isBlocked`, `_id` and others refused |
| 14. Passwords in answers | PASS | No hash in login or admin answers |
| 15. Details in error messages | PASS | No stack trace, path or database address |
| 16. Bypassing validation | PASS | 50+ wrong inputs refused; one gap, BUG-11 |
| 17. CORS | PASS | Only the configured frontend is allowed |
| 18. Rate limiting | PARTIALLY IMPLEMENTED | Works per address, not per account (BUG-06) |
| 19. Environment variables | PASS | Server refuses to start with missing or weak values and does not print them |
| 20. HTTPS in production | NOT TESTED | Not deployed |

Good to know: the login token is kept in the browser's local storage. That is common, but it makes
protection against XSS important. The app has that protection and a strict security policy in
`vercel.json`.

## 6. Bugs

Critical: 0. High: 1. Medium: 5. Low: 9.

### BUG-01, High, Authentication: profile cannot be changed

- **Description:** The Account page only shows name, email and role. A logged-in user cannot change
  their name or password. The only way to a new password is the reset email.
- **Steps:** Log in and open Account.
- **Expected:** Profile management, as in the proposal's scope.
- **Actual:** No form, and the API has no address for it (404).
- **Location:** `frontend/src/features/auth/pages/AccountPage.jsx:28`,
  `backend/src/routes/auth.routes.js:40`
- **Fix:** Add `PATCH /auth/me` for the name and `POST /auth/change-password`, which asks for the
  current password and ends other sessions. Add both forms to the Account page.

### BUG-02, Medium, Reports: a large PDF blocks the server for everyone

- **Description:** The PDF is created in one piece. Meanwhile the server answers nobody.
- **Steps:** Download a PDF for a period with 5,000 transactions, the allowed maximum.
- **Expected:** Other users are not affected.
- **Actual:** Blocked for 2.9 s. With 1,000 transactions 1.0 s. A free Render server is slower, so
  the time there will be longer (not measured).
- **Location:** `backend/src/services/reportPdf.service.js:247`
- **Fix:** Create the PDF in a worker thread, or pause between pages. Simplest: lower the PDF limit.

### BUG-03, Medium, Backend: slow and unclear answer when the database is down

- **Steps:** Cut the database connection while the server runs, then open Transactions.
- **Expected:** A quick 503 with a clear message.
- **Actual:** 500 "Something went wrong on the server" after 10 s. The server does not crash and
  reconnects by itself.
- **Location:** `backend/src/config/database.js:29`,
  `backend/src/middlewares/errorHandler.middleware.js:30`
- **Fix:** Answer 503 "The database is not available. Try again shortly." when the connection is
  down, before running the request.

### BUG-04, Medium, Categories: a category can be deleted while it is being used

- **Description:** The check "is it used?" and the deletion are two steps. A transaction saved in
  between loses its category.
- **Steps:** Send "delete category" and "add transaction" with that category at the same moment.
- **Expected:** One of them is refused.
- **Actual:** 21 of 25 forced attempts left transactions without a category. They are shown as
  "Deleted category", still count in totals, and can be edited. Rare in normal use. By reading the
  code, the admin's default categories have the same weakness (not tested).
- **Location:** `backend/src/services/category.service.js:83` and `:158`,
  `backend/src/services/transaction.service.js:90`
- **Fix:** After saving, check the category again and undo the transaction if it is gone, or use a
  MongoDB transaction.

### BUG-05, Medium, Admin: two admins can remove each other

- **Steps:** With two admins, let both change the other to USER at the same moment.
- **Expected:** At least one admin remains.
- **Actual:** No admin remained. Only `scripts/setRole.js` can repair this. Very rare.
- **Location:** `backend/src/services/admin.service.js:42`
- **Fix:** After removing an admin, count the active admins and undo the change if none is left.

### BUG-06, Medium, Security: password guessing is limited per address only

- **Steps:** Try wrong passwords for one account from 25 different addresses.
- **Expected:** The account is protected after some attempts.
- **Actual:** All 25 attempts were checked. From one address, blocking after 20 works.
- **Location:** `backend/src/middlewares/rateLimiter.middleware.js:23`
- **Fix:** Add a second limit that counts failed logins per email.

### Low severity

| ID | Module | Steps and actual result | Expected | Location | Fix |
| --- | --- | --- | --- | --- | --- |
| BUG-07 | Login | Session ends while using the app: the login page opens without a reason | "Your session has ended. Please log in again." | `RouteGuards.jsx:47` | Show the message on the login page |
| BUG-08 | Analytics | Only the budget request fails: the budget chart is missing without a message | Message and "Try again" | `AnalyticsPage.jsx:128` | Show `budgets.error` |
| BUG-09 | Transactions | Open `/transactions?foo=1`: "foo is not allowed" instead of the list | Unknown names ignored | `TransactionsPage.jsx:18` | Send only known filters |
| BUG-10 | Transactions | API accepts tomorrow's date. The form does not offer it. The one-day tolerance is intended for time zones, but applies to everyone | Today at most | `transaction.validator.js:11` | Keep, or allow only while it is already tomorrow somewhere (UTC+14) |
| BUG-11 | Categories | API accepts a name made of invisible characters | 400 | `category.validator.js:4` | Refuse names without a visible character |
| BUG-12 | Analytics | The pie chart is hidden from screen readers but can still receive keyboard focus | No focus stop | `CategoryShareChart.jsx:42` | Take the chart out of the Tab order |
| BUG-13 | Navigation | Phones and tablets have no Reports link in the menu, only links inside Overview and Analytics | Reports in the menu | `AppLayout.jsx:29` | Add it to the top bar |
| BUG-14 | Reports | Emoji and Chinese characters in a note are missing in the PDF. Urdu and accents are correct | Shown or replaced by a sign | `reportPdf.service.js:5` | Print "?" for characters the font lacks |
| BUG-15 | Dependencies | `npm audit` reports 19 moderate problems in backend development tools. Installed programs of the server: 0 | 0 | `backend/package.json` | Update when Jest publishes a fix |

### Seen, but not counted as bugs

- Two identical API requests create two transactions. In the interface, a double click sends only one.
- A stopped server is reported after 60 s. This is intended, because free hosting wakes up slowly.
- `TRUST_PROXY_HOPS` must be checked after deployment, otherwise all visitors may share one limit.

## 7. Performance

Production build and a local database on this computer. A deployed version will be slower.

| Page, 1,000 transactions | Load times of 6 visits | API requests |
| --- | --- | --- |
| Overview | 0.15 to 0.37 s | 6 |
| Analytics, 12 months | 0.52 to 1.05 s | 3 |
| Transactions | 0.14 to 0.24 s | 3 |
| Budgets | 0.12 to 0.70 s | 2 |
| Reports | 0.11 to 0.16 s | 2 |

- **Slow phone:** the first visit to Overview with a simulated slow connection (1.6 Mbit/s) and a
  slower processor took 2.4 to 3.0 s with compressed files, right at the limit. A sleeping free
  server adds up to a minute.
- **API:** with 1,000 transactions every tested request took 15 to 33 ms (median). With 50,000 at
  most 240 ms.
- **30 users at once, 600 requests:** 95% answered within 0.28 s, no mixed-up data.
- **Unnecessary requests:** none sent twice.
- **Memory:** 38 MB before and 36 MB after 2,008 server requests. The browser grew from 17.2 to
  18.1 MB over 160 page changes. No sign of a leak.
- **Large reports:** 5,000 rows as CSV 0.24 s, as PDF 3.1 s. More rows are refused with a message.

| Query | Index used | Note |
| --- | --- | --- |
| Monthly totals, budgets, goals, categories | Yes | Reads only the needed records |
| Newest transactions | Partly | Sorts in memory, because the index lacks `createdAt`. Unimportant below 50,000 records |
| Admin: usage of categories, active users | No | Reads all transactions. 0.1 s with 56,000 |
| Reset link | No | Reads all users. Unimportant at this size |

## 8. Findings by area

| Area | Missing or weak |
| --- | --- |
| Frontend | BUG-01, 07, 08, 09, 12, 13. The accessibility scan (axe) at 360 and 1440 px found only BUG-12. |
| Backend | BUG-01, 02, 03, 05, 06, 10, 11, 14 |
| Database | BUG-04, no backup, two admin queries without an index |
| Automated tests | No tests for a database failure or for the server start. Frontend tests do not cover transactions, goals, reports or admin pages. The browser tests of this audit are not part of the repository. |

## 9. Not tested

Firefox, Safari, real phones, sending real email, the CSV file in Excel, the deployed application,
the Atlas connection under load, and people using the app.

## 10. Recommended order of fixes

| Step | Work | Risk for existing features |
| --- | --- | --- |
| 1 | BUG-01 profile and password | Low, only adds new parts |
| 2 | BUG-03, 05, 06 | Low, small changes in the backend |
| 3 | BUG-04, 02 | Medium, changes saving and PDF creation |
| 4 | BUG-07, 08, 09, 12, 13 | Low, small changes in the frontend |
| 5 | BUG-11, 14, then decide on BUG-10 | Low |
| 6 | Deploy, then check HTTPS, email, speed and visitor addresses | None for the code |
| 7 | Set up a backup, test in Firefox and on phones, usability test with 3 to 5 people | None |

For every fix: write a test that fails first, make the smallest change, run all tests, then commit
that step alone, so it can be undone alone.

## 11. Readiness

| Purpose | Assessment |
| --- | --- |
| Local demonstration | Ready |
| Deployment | Can start now. Steps 1 and 2 are better done first. |
| Final submission according to the proposal | Not ready until BUG-01, deployment, backup, Firefox and usability tests are done |

## 12. After the fixes

All 15 bugs were corrected on 24 December 2026, and the interface got a new design.

| Bug | Solution | Checked by |
| --- | --- | --- |
| BUG-01 | Name and password can be changed on the Account page. The email address stays fixed, because a new one would have to be confirmed by email. | `auth.test.js`, `account.test.jsx`, browser |
| BUG-02 | The PDF is created in small steps. With 5,000 transactions the longest block is 0.16 s instead of 2.9 s. | `pdf.test.js`, measurement |
| BUG-03 | 503 at once, with a clear message | `databaseDown.test.js` |
| BUG-04 | The category is checked again after saving and after deleting. Also for budgets and default categories. | `simultaneous.test.js`; default categories have no test for simultaneous requests |
| BUG-05 | The last admin cannot be removed, also not at the same moment | `admin.test.js` |
| BUG-06 | 20 wrong passwords per account in 15 minutes, from all addresses together. A password reset unlocks the account. | `accountLimit.test.js` |
| BUG-07 | The login page says that the session has ended | `account.test.jsx`, browser |
| BUG-08 | Message and "Load budgets again" | `pages.test.jsx`, browser |
| BUG-09 | Unknown parameters are ignored | `pages.test.jsx`, browser |
| BUG-10 | Tomorrow is accepted only once it has begun somewhere on Earth | `transactionDate.test.js` |
| BUG-11 | Invisible characters are removed from names and titles | `categories.test.js`, `auth.test.js` |
| BUG-12 | The pie chart no longer receives focus | Browser, axe |
| BUG-13 | Phones and tablets have a menu with all pages | `pages.test.jsx`, browser |
| BUG-14 | "?" in place of a character the font lacks | `pdf.test.js` |
| BUG-15 | `npm audit` reports 0 | `npm audit` |

| Test after the fixes | Result |
| --- | --- |
| Backend tests | 270 of 270 |
| Frontend tests | 35 of 35 |
| Whole flow in Chrome 159 and Edge 159 | 53 of 53 in each |
| Layout and accessibility (axe, WCAG A and AA): 13 pages at 360, 375, 390, 768, 1024 and 1440 px | No sideways scrolling. One contrast problem on the transactions page, corrected and checked again. |
| Admin pages at 4 widths | No findings |
| "Reduce motion" setting of the device | Nothing moves on 13 pages |
| Overview with 1,000 transactions | Content visible after 0.18 to 0.27 s on this computer |
| Animations during 6 page changes | 60 frames a second, longest gap 67 ms |

The audit scripts of section 2 were not run again as a whole. The new tests cover the corrected points.

**Still open:** deployment (HTTPS, real email, speed online), database backup, Firefox, real phones and
the usability test with people.

# Smart Expense Tracker with Analytics

A MERN web application for recording income and expenses, setting budgets and understanding spending.
Web Engineering course project.

**Current state: Phase 10, integration and final testing.** The project foundation, authentication with USER/ADMIN roles,
categories, income and expense records, monthly budgets with alerts, savings goals, an analytics page
with charts, PDF and CSV reports, and an admin area are in place.
These are all modules of the proposal. The project is prepared for deployment, see
[Deployment](#deployment). Test results are in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Requirements

- Node.js 22.22 or newer (`node -v`)
- A MongoDB Atlas account (free), see [MongoDB Atlas setup](#mongodb-atlas-setup)

## Quick start

Use two terminals. Commands start from the `smart-expense-tracker` folder and are for PowerShell.

**Terminal 1, backend**

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Open .env and set MONGODB_URI and JWT_SECRET before continuing
npm run dev
```

**Terminal 2, frontend**

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

`Copy-Item` overwrites an existing `.env`, so run it only the first time.

Open <http://localhost:5173>. The footer of the home page shows whether the API and database respond.

| Command | Folder | Purpose |
| --- | --- | --- |
| `npm run dev` | backend | Start the API and restart it when code changes |
| `npm start` | backend | Start the API without watching (production) |
| `npm test` | backend | Run the automated tests (see [Automated tests](#automated-tests)) |
| `npm run dev` | frontend | Start the Vite development server |
| `npm run build` | frontend | Create the production build in `dist/` |
| `npm test` | frontend | Run the interface tests |
| `npm run preview` | frontend | Serve the production build locally |
| `npm run lint` | backend, frontend | Check the code with ESLint |

Restart the servers after editing a `.env` file.

## Environment variables

`backend/.env`

| Variable | Example | Where it comes from |
| --- | --- | --- |
| `PORT` | `5000` | Any free port. If you change it, update `VITE_API_BASE_URL` too. |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `MONGODB_URI` | (secret) | MongoDB Atlas, see below |
| `CLIENT_URL` | `http://localhost:5173` | Address of the frontend. Only this origin is allowed by CORS. |
| `JWT_SECRET` | (secret) | Signs login tokens. Generate it with the command below. |
| `JWT_EXPIRES_IN` | `1d` | How long a login lasts: a number followed by `m`, `h` or `d` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | (secret) | Email account that sends reset links. Optional in development, required in production. |
| `DNS_SERVERS` | `8.8.8.8` | Optional, see [If it does not connect](#if-it-does-not-connect) |
| `TRUST_PROXY_HOPS` | `1` | Optional, production only, see [Deployment](#deployment) |

Generate a `JWT_SECRET` (each developer and each deployment uses its own):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Without `SMTP_HOST`, password reset links are printed in the backend terminal instead of being emailed.

`frontend/.env`

| Variable | Example | Where it comes from |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Backend address plus `/api` |

Everything starting with `VITE_` ends up in the browser and is public. Never put secrets there.
`.env` files are ignored by Git; only the `.env.example` templates are committed.

## MongoDB Atlas setup

Atlas sometimes renames its buttons. If a label differs, look for the closest match.

1. **Create an account.** Go to <https://www.mongodb.com/cloud/atlas/register>, sign up with email or
   Google, and verify your email if asked. You can skip any introductory questions.
2. **Create a project.** Open the **Projects** menu in the top navigation bar and choose to create a
   new project. Name it `smart-expense-tracker`, keep the other defaults and confirm. Make sure this
   project is selected in the navigation bar.
3. **Create a cluster.** Click **Project Overview** in the sidebar, then **Create**. Select the free
   **M0** option, choose a provider and the region nearest to you, keep or change the name, and click
   **Create**. A **Security Quickstart** window opens.
4. **Create a database user.** In that window enter a username, for example `expense_app`, and a
   password. Letters and numbers only is easiest. Save the password somewhere safe, then click
   **Create Database User**. This user is for the application and is separate from your Atlas login.
5. **Allow your IP address.** Click **Add My Current IP Address**, then **Finish and Close**. If your
   internet connection later gives you a new IP address, add it again under **Network Access**.
   Avoid `0.0.0.0/0`: it lets any computer attempt to log in.
6. **Get the connection URI.** In the sidebar, under **Database**, click **Clusters**. Click **Connect**
   next to your cluster, choose **Drivers**, and select **Node.js**. Copy the string that starts with
   `mongodb+srv://`.
7. **Replace the placeholders.** Replace the username and password placeholders with the values from
   step 4, and remove the `<` and `>` characters. If the password contains characters such as
   `@ : / ? # %`, they must be URL-encoded (`@` becomes `%40`, `#` becomes `%23`).
8. **Add the database name.** Put `smart_expense_tracker` after the host's `/` and before the `?`:

   ```text
   mongodb+srv://USERNAME:PASSWORD@CLUSTER_HOST/smart_expense_tracker?retryWrites=true&w=majority
   ```

   MongoDB creates the database when the first data is saved, so it does not appear in Atlas yet.
9. **Save it.** Open `backend/.env` and paste the whole URI on the same line, without spaces or quotes:

   ```text
   MONGODB_URI=mongodb+srv://...
   ```

10. **Verify it.** Run `npm run dev` in `backend`. A working connection prints:

    ```text
    MongoDB connected (database: smart_expense_tracker)
    Server running on http://localhost:5000 (development)
    ```

### If it does not connect

| Message mentions | What to do |
| --- | --- |
| `MONGODB_URI is empty` | Paste the URI into `backend/.env` and save the file |
| username or password is wrong | Check the database user (not your Atlas login) and URL-encode special characters |
| cluster address could not be found | Copy the URI again; set `DNS_SERVERS=8.8.8.8` in `backend/.env`; try another network |
| database did not respond | Add your current IP under **Network Access** and check the cluster is running |

## Test the API with Postman

1. Start the backend.
2. In Postman, click **New** and choose **HTTP**.
3. Select **GET**, enter `http://localhost:5000/api/health` and click **Send**.

Expected: `200 OK`

```json
{
  "success": true,
  "message": "API is healthy",
  "data": { "status": "ok", "database": "connected", "timestamp": "..." }
}
```

| Also try | Expected |
| --- | --- |
| `GET http://localhost:5000/api/unknown` | `404`, "Route not found: GET /api/unknown" |
| `POST http://localhost:5000/api/health` with raw JSON body `{bad` | `400`, "Request body is not valid JSON" |

If the database connection drops while the API is running, the health check returns `503`.
Postman ignores CORS, so test CORS with the frontend: the home page footer should say "All systems connected".

## Authentication

| Endpoint | Body | Result |
| --- | --- | --- |
| `POST /api/auth/register` | `name`, `email`, `password` | `201`, `{ user, token }`. The role is always `USER`. |
| `POST /api/auth/login` | `email`, `password` | `200`, `{ user, token }` |
| `GET /api/auth/me` | none, needs token | `200`, `{ user }` |
| `PATCH /api/auth/me` | `name`, needs token | `200`, `{ user }` |
| `POST /api/auth/change-password` | `currentPassword`, `newPassword`, needs token | `200`, `{ user, token }`. Ends all other logins. |
| `POST /api/auth/logout` | none, needs token | `200`. Ends all logins of this account. |
| `POST /api/auth/forgot-password` | `email` | `200`, the same answer whether or not the account exists |
| `POST /api/auth/reset-password` | `token`, `password` | `200`. The link works once, for 15 minutes. |

"Needs token" means the header `Authorization: Bearer <token>`.

- Passwords are hashed with bcrypt. They need 8 or more characters with a letter and a number.
- Each token carries the user's `tokenVersion`. Logging out or resetting the password increases it in the
  database, which makes every earlier token invalid.
- Per IP address and 15 minutes: 20 failed register, login or reset attempts, and 5 reset emails.
  Restarting the backend clears these counters.

### Make someone an admin

Nobody can choose the ADMIN role while registering. Register the first admin's account
normally, then run this. Later admins can be chosen in the admin area.

```powershell
cd backend
node scripts/setRole.js someone@example.com ADMIN
```

### Protect routes in later modules

```js
router.get('/', authenticate, controller.list);                             // any logged-in user
router.get('/users', authenticate, authorize(ROLES.ADMIN), controller.list); // admins only
```

`authenticate` sets `req.user`. Always filter by `req.user.id`, so users only reach their own data. In the
frontend, put private pages inside the `RequireAuth` route in `router.jsx`.

## Categories

Every category is for either `expense` or `income`. Default categories are shared by all users and are
added to the database the first time the backend starts (see `backend/src/config/defaultCategories.js`).
Users add their own next to them, and only they can see, edit or delete those.

All endpoints need a token.

| Endpoint | Body | Result |
| --- | --- | --- |
| `GET /api/categories` | none | `200`, `{ categories }`: defaults plus the user's own. Add `?type=expense` or `?type=income` to filter. |
| `POST /api/categories` | `name`, `type`, optional `icon` | `201`, `{ category }` |
| `PATCH /api/categories/:id` | `name` and/or `icon` | `200`, `{ category }`. The type cannot change. |
| `DELETE /api/categories/:id` | none | `200` |

- A name can be used once per type, ignoring upper and lower case. Default names count as used (`409`).
- A category that transactions use cannot be deleted (`409`). Deleting a category deletes its budgets.
- Changing a default category returns `403`. Another user's category returns `404`.
- Allowed icons are listed in `backend/src/models/category.model.js` and drawn by
  `frontend/src/features/categories/categoryIcons.js`. Add new icons to both.

## Transactions

All endpoints need a token, and users only ever reach their own transactions.

| Endpoint | Body | Result |
| --- | --- | --- |
| `GET /api/transactions` | none | `200`, `{ transactions, summary, pagination }` |
| `GET /api/transactions/:id` | none | `200`, `{ transaction }` |
| `POST /api/transactions` | `categoryId`, `amount`, `date`, optional `note`, `paymentMethod` | `201`, `{ transaction, budgetAlert }` |
| `PATCH /api/transactions/:id` | any of the same fields | `200`, `{ transaction, budgetAlert }` |
| `DELETE /api/transactions/:id` | none | `200` |

- `type` (income or expense) is not sent. It follows from the category.
- `amount` is more than 0, with at most 2 decimals. `date` is `YYYY-MM-DD` and not in the future.
- `paymentMethod` is `cash` (default), `card`, `bank-transfer`, `mobile-wallet` or `other`.

Filters for `GET /api/transactions`, which can be combined:

| Parameter | Meaning |
| --- | --- |
| `search` | Text in the note or in the category name |
| `type`, `categoryId`, `paymentMethod` | Exact match |
| `from`, `to` | Date range, both days included |
| `minAmount`, `maxAmount` | Amount range, both ends included |
| `sort` | `newest` (default), `oldest`, `highest` or `lowest` |
| `page`, `limit` | Page number and size (20 by default, 100 at most) |

`summary` holds the income, expense and balance of all matching transactions, not only of the returned page.

## Budgets

A budget is a limit for one expense category in one month. All endpoints need a token.

| Endpoint | Body | Result |
| --- | --- | --- |
| `GET /api/budgets?month=2026-12` | none | `200`, `{ month, budgets, summary }` |
| `POST /api/budgets` | `categoryId`, `month`, `limitAmount` | `201`, `{ budget }` |
| `POST /api/budgets/copy-previous` | `month` | `200`, `{ copied }` |
| `PATCH /api/budgets/:id` | `limitAmount` | `200`, `{ budget }` |
| `DELETE /api/budgets/:id` | none | `200` |

- Each budget has `spent`, `remaining`, `percentUsed` and `status`. They are calculated from the
  transactions, so they are never out of date.
- `status` is `ok`, `warning` (from 80%) or `exceeded` (from 100%).
- `budgetAlert` in the transaction responses is the budget that this change moved to 80% or 100%,
  otherwise `null`. Each level alerts once, not with every expense after it.
- A second budget for the same category and month returns `409`.
- `copy-previous` copies the limits of the month before and keeps budgets that already exist.

## Savings goals

All endpoints need a token.

| Endpoint | Body | Result |
| --- | --- | --- |
| `GET /api/goals` | none | `200`, `{ goals, summary }` |
| `POST /api/goals` | `title`, `targetAmount`, `targetDate`, optional `savedAmount` | `201`, `{ goal }` |
| `PATCH /api/goals/:id` | any of the same fields | `200`, `{ goal }` |
| `POST /api/goals/:id/savings` | `amount` | `200`, `{ goal }` with the amount added |
| `DELETE /api/goals/:id` | none | `200` |

- Each goal has `remaining`, `percentSaved`, `monthsLeft`, `monthlySaving` and `status`
  (`active`, `reached` or `overdue`).
- `monthlySaving` is the remaining amount divided by the months left, rounded up to the next paisa.
  A started month counts as a month.
- `targetDate` cannot be in the past. An overdue goal keeps its date until you change it.
- Savings are separate from transactions: adding to a goal does not record an expense.

## Analytics

| Endpoint | Result |
| --- | --- |
| `GET /api/analytics?from=2026-07&to=2026-12` | `200`, `{ from, to, summary, months, categories }` |

- Needs a token. Both months are included, and a range has 24 months at most.
- `months` has the `income`, `expense` and `balance` of every month, also of months without transactions.
- `categories` has the expense categories, largest first, with `amount`, `count` and `percent`
  (the share of all spending).
- The charts are drawn with Recharts. That library loads only when the analytics page is opened.
- Above them, the spending stands as 3D coins, one stack per category. See [3D pictures](#3d-pictures).

## Reports

| Endpoint | Result |
| --- | --- |
| `GET /api/reports?month=2026-12` | `200`, the summary: totals, categories and budgets |
| `GET /api/reports/pdf?month=2026-12` | `200`, a PDF file |
| `GET /api/reports/csv?month=2026-12` | `200`, a CSV file |

- All need a token. Instead of `month`, send `from=2026-12-01&to=2026-12-15`: both days are
  included, 366 days at most.
- The PDF has the totals, the categories and every transaction. A report of a whole month also has
  the budgets.
- The CSV has one row per transaction. A note that a spreadsheet would run as a formula starts with
  an apostrophe.
- A file has 5,000 transactions at most.
- The PDF uses the Vazirmatn font (`backend/assets/fonts`, SIL Open Font License), because it has
  Latin and Urdu letters.

## Admin

All endpoints need the token of an ADMIN. Everybody else gets `403`.

| Endpoint | Result |
| --- | --- |
| `GET /api/admin/statistics` | `200`, counts of users and records, sign-ups per month, top categories |
| `GET /api/admin/users` | `200`, `{ users, pagination }`. Optional: `search`, `role`, `status` (`active` or `blocked`), `page`, `limit` |
| `PATCH /api/admin/users/:id` | `200`. Send `role`, `isBlocked` or both |
| `GET /api/admin/categories` | `200`, the default categories with their number of transactions |
| `POST /api/admin/categories` | `201`. Send `name`, `type` and, if wanted, `icon` |
| `PATCH /api/admin/categories/:id` | `200`. Send `name`, `icon` or both |
| `DELETE /api/admin/categories/:id` | `200` |

- A blocked user is logged out at once and cannot log in. The records are kept.
- Admins cannot change their own role or block themselves.
- A default category stays while users have transactions or budgets in it, and so does the last one
  of each type (`409`).
- Admins see counts only, never amounts, notes or the names of custom categories.

## Automated tests

`npm test` in `frontend` runs the interface tests (Vitest and React Testing Library). They need
nothing else. Vitest is used there because it reads the existing Vite configuration.

The backend tests use Jest and Supertest, and need a MongoDB server on this computer
(`mongodb://127.0.0.1:27017`). Set `TEST_MONGODB_SERVER` to use another one.

```bash
cd backend
npm test
```

They create databases named `expense_tracker_test_1`, `_2` and so on, and delete them at the end.
They never use the database from `backend/.env` and never send email.

| Folder | What it covers |
| --- | --- |
| `tests/unit` | Dates, money, budget alerts, monthly saving, checks of `.env` |
| `tests/api` | Every endpoint: normal use, wrong input, private data, limits |

GitHub runs ESLint, all tests and the frontend build after every push (`.github/workflows/ci.yml`).

## Deployment

The frontend runs on Vercel, the backend on Render and the database on MongoDB Atlas, all on free
plans. Push the project to GitHub first. Type secrets only into Render, never into a file of the
repository.

**1. Email account.** Free Render services cannot use the mail ports 25, 465 and 587, so Gmail does
not work there. Use a mail service that accepts port 2525, for example Brevo. Create an account,
confirm your sender address and create an SMTP key.

**2. Backend on Render.** Choose **New > Blueprint** and select the repository. Render reads
`render.yaml` and asks for these values:

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | The Atlas URI. Prefer a second database user with its own password. |
| `CLIENT_URL` | Not known yet: enter `https://example.com` and correct it in step 5 |
| `SMTP_HOST` | For Brevo `smtp-relay.brevo.com` |
| `SMTP_USER`, `SMTP_PASS` | SMTP login and SMTP key |
| `EMAIL_FROM` | The confirmed sender address |

`JWT_SECRET` is generated by Render.

**3. Database access.** In Render, open the service and choose **Connect > Outbound** to see its IP
ranges. Add them in Atlas under **Network Access**, then deploy again. `0.0.0.0/0` also works but lets
every computer try to log in, so avoid it. Then open `https://YOUR-API.onrender.com/api/health`: it
must say "API is healthy".

**4. Frontend on Vercel.** Choose **Add New > Project**, select the repository and set **Root
Directory** to `frontend`. Add the variable `VITE_API_BASE_URL` with the value
`https://YOUR-API.onrender.com/api`, then deploy.

**5. Connect both.** In Render, set `CLIENT_URL` to the Vercel address, for example
`https://your-app.vercel.app`. Vercel's preview addresses are different, so use the main one.

**6. Check it.**

- Register, add a transaction, download a PDF, and reload the page on `/analytics`.
- Request a password reset and open the link from the email.
- Check the visitor address. The limits against password guessing count per address. Open
  `/api/health` with the browser's developer tools (Network tab) on two different internet
  connections, for example Wi-Fi and mobile data. The remaining number `r` in the `RateLimit` header
  must count down separately. If both count down together, raise `TRUST_PROXY_HOPS` by one and
  repeat. Do not set it higher than needed, because visitors could then fake their address.

Good to know:

- A free Render service sleeps after some idle time. The first request then takes up to a minute, so
  open the app shortly before a presentation. Keep the local version ready as a backup.
- `frontend/vercel.json` allows requests only to `*.onrender.com`. For another backend address, change
  `connect-src` there.
- After changing `VITE_API_BASE_URL`, deploy the frontend again.

## Architecture

A modular monolith: one backend application, with each module split into the same layers.

```text
Request -> Route -> Controller -> Service -> Repository -> Model -> MongoDB
```

| Layer | Responsibility |
| --- | --- |
| `routes` | Map URLs to controllers |
| `controllers` | Read the request and send the response |
| `services` | Business rules |
| `repositories` | The only layer that talks to the database |
| `models` | Mongoose schemas |
| `validators` | Joi schemas for request input, applied by the `validate` middleware |

All API responses share one shape:

```text
Success: { "success": true,  "message": "...", "data": ... }
Error:   { "success": false, "message": "...", "errors": [] }
```

The frontend groups code by feature. `src/features/auth` is the pattern to follow: each feature has its
own `components`, `hooks`, `pages` and `services`. Code used by several features goes in the shared folders.

### Interface

| Layout | Used for |
| --- | --- |
| `PublicLayout` | Home page and "page not found" |
| `AuthLayout` | Login, registration and password reset |
| `AppLayout` | Everything after login: sidebar on desktop, tab bar on mobile |

Colours are defined once in `frontend/src/index.css`, for light and dark mode. Use their names
(`bg-surface`, `text-muted`) instead of fixed colours, so both modes keep working. Green, amber and red are
reserved for the state of a budget. The amounts in the home page example are not stored anywhere.

### 3D pictures

The coin jars and coin stacks are real 3D, drawn with `three` (MIT licence) in `frontend/src/three`.
`components/Scene3D.jsx` puts them on a page. The library loads when the first picture comes into view.

| Picture | Shows |
| --- | --- |
| Coin stacks on the overview and analytics pages | Spending per category, the highest stack is the largest |
| Jars on the budgets page | Percentage used, with rings at 80% and 100% |
| Jars on the savings goals page | Percentage saved |
| Jar on the transactions and reports pages | Share of the income that is spent |
| Jars on the home and login pages | Example amounts, not real data |

- Drag a picture to turn it. Click a jar or stack and its coins jump.
- The names and amounts are normal text, so screen readers and browsers without WebGL 2 show them too.
- Pictures pause when they are out of view, and stand still when the device asks for less movement.

### Adding a module later

1. Add `<module>.model.js`, `.validator.js`, `.repository.js`, `.service.js`, `.controller.js` and
   `.routes.js` in the matching backend folders.
2. Register its routes in `backend/src/routes/index.js`.
3. Create `frontend/src/features/<module>` and add its pages to `frontend/src/routes/router.jsx`.
4. Add its link to `navItems` in `frontend/src/layouts/AppLayout.jsx`.

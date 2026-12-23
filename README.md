# Smart Expense Tracker with Analytics

A MERN web application for recording income and expenses, setting budgets and understanding spending.
Web Engineering course project.

**Current state: Phase 4, transactions.** The project foundation, authentication with USER/ADMIN roles,
categories, and income and expense records with search and filters are in place. The remaining modules
(budgets, savings goals, analytics, reports, admin) are added one at a time in later phases.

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
| `npm run dev` | frontend | Start the Vite development server |
| `npm run build` | frontend | Create the production build in `dist/` |
| `npm run preview` | frontend | Serve the production build locally |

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
| cluster address could not be found | Copy the URI again; try another network or DNS server |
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

Nobody can choose the ADMIN role while registering. Register the account normally, then:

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
- A category that transactions use cannot be deleted (`409`).
- Changing a default category returns `403`. Another user's category returns `404`.
- Allowed icons are listed in `backend/src/models/category.model.js` and drawn by
  `frontend/src/features/categories/categoryIcons.js`. Add new icons to both.

## Transactions

All endpoints need a token, and users only ever reach their own transactions.

| Endpoint | Body | Result |
| --- | --- | --- |
| `GET /api/transactions` | none | `200`, `{ transactions, summary, pagination }` |
| `GET /api/transactions/:id` | none | `200`, `{ transaction }` |
| `POST /api/transactions` | `categoryId`, `amount`, `date`, optional `note`, `paymentMethod` | `201`, `{ transaction }` |
| `PATCH /api/transactions/:id` | any of the same fields | `200`, `{ transaction }` |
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

### Adding a module later

1. Add `<module>.model.js`, `.validator.js`, `.repository.js`, `.service.js`, `.controller.js` and
   `.routes.js` in the matching backend folders.
2. Register its routes in `backend/src/routes/index.js`.
3. Create `frontend/src/features/<module>` and add its pages to `frontend/src/routes/router.jsx`.
4. Add its link to `navItems` in `frontend/src/layouts/AppLayout.jsx`.

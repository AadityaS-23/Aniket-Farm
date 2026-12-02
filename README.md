# Aniket Farmhouse — 3-tier app

A faithful 3-tier rebuild of the original single-file `indexnew.html`:

- **Frontend** — React (Vite). Node is the build/dev toolchain only, not a backend.
- **Backend** — Java 21 + Spring Boot 3 (Maven), opens in Eclipse.
- **Database** — Google Sheets, via the Google Sheets API v4 using a service account.

The 8 views, their `#home … #admin` hashes, all markup/CSS/classNames, the 9 images,
role gating, booking logic, validation, message strings and the demo-mode fallback are
ported unchanged. The only behavioural change from the original is that passwords are
stored as BCrypt hashes.

```
aniket-farmhouse-site/
├─ frontend/                 # React + Vite
│  ├─ public/images/         # the 9 images (logo + b..i), extracted from the original
│  ├─ src/
│  │  ├─ views/              # Home, Overview, Pricing, Contact, Login, Signup, Book, Admin
│  │  ├─ components/         # Nav, Footer
│  │  ├─ store.jsx           # auth state, routing/gating, session rows
│  │  ├─ lib.js              # api() helper + validators (VITE_API_BASE_URL; empty => demo)
│  │  └─ styles.css          # the original <style> block, unchanged
│  ├─ index.html
│  └─ .env.example
└─ backend/                  # Spring Boot
   ├─ src/main/java/com/aniketfarm/
   │  ├─ web/ApiController.java     # POST /api  { action, ...payload }
   │  ├─ web/CorsConfig.java
   │  ├─ service/FarmService.java   # login/signup/forgot/contact/book
   │  └─ sheets/SheetsService.java  # Google Sheets API v4 client
   └─ src/main/resources/application.properties
```

---

## 1. Run the frontend

```
cd frontend
npm install
npm run dev
```

Opens on <http://localhost:5173>.

- **Demo mode (no backend):** copy `.env.example` to `.env` and leave `VITE_API_BASE_URL`
  empty (or delete the line). The app runs the exact browser-only behaviour — demo
  accounts, in-session tables, demo messages.
  - Admin: `admin@aniketfarm.demo` / `demo1234`
  - Guest: `guest@aniketfarm.demo` / `demo1234`
- **Live mode:** set `VITE_API_BASE_URL=http://localhost:8080/api` in `.env`, then restart
  `npm run dev`. All calls go to the Spring Boot backend.

## 2. Run the backend

```
cd backend
mvn spring-boot:run
```

Starts on <http://localhost:8080>. It needs the Google config below before it will start
(it verifies the Sheet on boot and creates missing tabs).

In **Eclipse**: File ▸ Import ▸ Existing Maven Projects ▸ select `backend/`. Run
`AniketFarmApplication` as a Java Application (set the environment variables below in the
Run Configuration ▸ Environment tab).

---

## 3. Google Sheet — schema

Create one Google Sheet. The backend creates these tabs with these exact header columns
on first run if they are missing (so you can also just let it build them):

**Users**

| name | email | phone | passwordHash | role | createdAt |
|------|-------|-------|--------------|------|-----------|

**Bookings**

| bookingId | name | email | phone | package | checkin | checkout | guests | nights | total | notes | status | createdAt |
|-----------|------|-------|-------|---------|---------|----------|--------|--------|-------|-------|--------|-----------|

**Enquiries**

| name | email | phone | message | createdAt |
|------|-------|-------|---------|-----------|

> The old `AniketFarmhouse.gs` Apps Script used different headers. Use a **new** Sheet,
> or delete its old tabs, so this schema is created cleanly.

## 4. Service-account setup (step by step)

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create (or pick)
   a project.
2. **APIs & Services ▸ Library ▸** search **Google Sheets API ▸ Enable**.
3. **APIs & Services ▸ Credentials ▸ Create credentials ▸ Service account.** Give it a
   name and create it (no roles are required for Sheets sharing).
4. Open the service account ▸ **Keys ▸ Add key ▸ Create new key ▸ JSON ▸ Create.** A
   `*.json` key file downloads. Keep it private — **never commit it.**
5. Copy the service account's email (looks like
   `name@project-id.iam.gserviceaccount.com`).
6. Open your Google Sheet ▸ **Share** ▸ paste that email ▸ give it **Editor** ▸ Send.
7. Copy the Sheet **ID** from its URL:
   `https://docs.google.com/spreadsheets/d/`**`<ID>`**`/edit`.

## 5. Backend environment / `application.properties`

`backend/src/main/resources/application.properties` reads these (shown with their env-var
names). Set them as environment variables, or edit the file directly:

| Variable | Required | Meaning |
|----------|----------|---------|
| `GOOGLE_SPREADSHEET_ID` | **yes** | the Sheet ID from step 7 |
| `GOOGLE_SA_KEY_PATH` | **yes** | absolute path to the downloaded JSON key |
| `CORS_ORIGINS` | no | React origin (default `http://localhost:5173`) |
| `MAIL_HOST` | for `forgot` email | e.g. `smtp.gmail.com` |
| `MAIL_PORT` | no | default `587` |
| `MAIL_USERNAME` | for `forgot` email | SMTP username |
| `MAIL_PASSWORD` | for `forgot` email | SMTP password — for Gmail, a **16-char App Password**, not your login password |
| `MAIL_FROM` | for `forgot` email | the sender address shown |

Example (PowerShell, one session):

```powershell
$env:GOOGLE_SPREADSHEET_ID = "1AbC...."
$env:GOOGLE_SA_KEY_PATH    = "C:\keys\aniket-sa.json"
$env:MAIL_HOST             = "smtp.gmail.com"
$env:MAIL_USERNAME         = "you@gmail.com"
$env:MAIL_PASSWORD         = "abcd efgh ijkl mnop"
$env:MAIL_FROM             = "you@gmail.com"
mvn spring-boot:run
```

If email is left unconfigured, `forgot` still returns `{ok:true}` (no account disclosure);
it just skips sending the mail.

---

## API contract (unchanged)

Frontend posts JSON `{ action, ...payload }` to `POST /api` (as `text/plain`, which avoids
a CORS preflight). Actions:

| action | payload | response |
|--------|---------|----------|
| `login` | `{email,password}` | `{ok:true,name,email,role}` \| `{ok:false,error}` |
| `signup` | `{name,phone,email,password}` | `{ok:true,name,email,role}` \| `{ok:false,error}` |
| `forgot` | `{email}` | `{ok:true}` (emails a temp password; no account disclosure) |
| `contact` | `{name,email,phone,message}` | `{ok:true}` |
| `book` | `{name,email,phone,package,checkin,checkout,guests,nights,total,notes}` | `{ok:true,bookingId}` \| `{ok:false,error}` |

- Passwords are stored and compared with BCrypt.
- `bookingId` is `BK` + `yyMMddHHmmss` + 2 random chars.
- Booking `status` is written as `New request`.
- On a booking with no phone, the backend fills it from the Users sheet by email.

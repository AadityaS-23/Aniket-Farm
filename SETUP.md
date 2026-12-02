# Setup — step by step

Do the parts in order. **Part A** gets the website running in demo mode (no backend,
no Google account needed). **Parts B–E** connect the Java backend, Google Sheets and email.

> **What this app does**
> - 8-page farmhouse site (home, overview, pricing, contact, login, signup, book, admin).
> - Sign up / log in, booking requests, and contact enquiries saved to Google Sheets.
> - **Booking calendar** that greys out days already taken by a *confirmed* booking.
> - **Admin dashboard** with live data and a **Confirm** button per request.
> - **Password reset by 6-digit email code** (valid 10 minutes).
> - On confirm, the customer is **emailed** to make the partial/advance payment.

---

## Part A — Run the frontend (demo mode)

### A1. Install Node.js (one time)
Install Node 18+ (includes `npm`) from <https://nodejs.org>, or in PowerShell:
```powershell
winget install OpenJS.NodeJS.LTS
```
Reopen the terminal, then check: `node -v` and `npm -v`.

### A2. Start the site
```powershell
cd aniket-farmhouse-site\frontend
npm install
npm run dev
```
`npm install` also pulls the calendar library (react-day-picker). Open the URL it prints
(default <http://localhost:5173>).

Demo mode — everything works in the browser, nothing is saved:
- Admin: `admin@aniketfarm.demo` / `demo1234`
- Guest: `guest@aniketfarm.demo` / `demo1234`

**If you only want the website, stop here.**

---

## Part B — Install the backend tools (one time)

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install Apache.Maven
```
Reopen the terminal, then verify `java -version` says **21** and `mvn -version` works.
(If not found, log out and back in so the PATH updates.)

---

## Part C — Google Sheet + service account (one time)

### C1. Create the Sheet
Make **one new, empty** Google Sheet. The backend creates `Users`, `Bookings`, `Enquiries`
with the right columns on first run. Copy the Sheet **ID** from its URL (between `/d/` and `/edit`).

> If you reuse an old Sheet, first delete any old `Users` / `Bookings` / `Enquiries`
> tabs (or clear them completely), so the new columns line up.

### C2. Create the service account
1. [Google Cloud Console](https://console.cloud.google.com/) → create/pick a project.
2. **APIs & Services → Library →** enable **Google Sheets API**.
3. **APIs & Services → Credentials → Create credentials → Service account** → create it.
4. Open it → **Keys → Add key → Create new key → JSON** → a `.json` downloads. Keep it
   private (e.g. `C:\Keys\aniket-sa.json`). **Never commit or share it.**
5. Copy the service-account email (`…@….iam.gserviceaccount.com`).

### C3. Share the Sheet
In the Sheet → **Share** → paste that email → **Editor** → Send.

---

## Part D — Email (for reset codes + booking confirmations)

You need an SMTP sender. Easiest is a **personal Gmail** with an App Password:
1. Turn on **2-Step Verification**: <https://myaccount.google.com/security>
2. Create an **App Password**: <https://myaccount.google.com/apppasswords> → it shows a
   **16-character code**. Copy it.

> If App Passwords says "not available", the account is a work/school (Workspace) account
> with it disabled — use a personal `@gmail.com`, or a provider like Brevo
> (`smtp-relay.brevo.com`). Email is optional: without it, reset codes are printed to the
> backend console so you can still test.

---

## Part E — Configure and run the backend

### E1. Edit `backend\src\main\resources\application.properties`
Use **no quotes**, and **forward slashes** in the key path (`\` is an escape char here):

```properties
# Google
app.google.spreadsheet-id=PASTE_YOUR_SHEET_ID
app.google.service-account-key-path=C:/Keys/aniket-sa.json

# CORS — add 5174 too in case Vite picks that port
app.cors.allowed-origins=http://localhost:5173,http://localhost:5174

# Email (Gmail example)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=youraddress@gmail.com
spring.mail.password=your16charAppPassword
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
app.mail.from=youraddress@gmail.com

# Number shown in the confirmation email for the advance/partial payment
app.booking.payment-number=+91 93099 73567
```
- `spring.mail.password` = the 16-char **App Password** (not your Gmail login password).
- `app.mail.from` must be set and match `spring.mail.username` for Gmail.

### E2. Start it
```powershell
cd aniket-farmhouse-site\backend
mvn spring-boot:run
```
First run downloads dependencies (a few minutes), verifies the Sheet, and creates the tabs.
Backend runs on <http://localhost:8080>. A clear boxed message appears if Google config is
wrong (missing ID, key not found, API not enabled, or Sheet not shared).

> Eclipse: **File → Import → Existing Maven Projects →** pick `backend`. Put the same values
> in **Run Configurations → Environment**, then run `AniketFarmApplication`.

### E3. Point the frontend at the backend
```powershell
cd aniket-farmhouse-site\frontend
copy .env.example .env
```
`.env` already has `VITE_API_BASE_URL=http://localhost:8080/api`. Restart `npm run dev`.
The login/signup demo notes now say "Connected".

---

## How to use it

### Make someone an admin
Sign up normally, then in the Sheet's **Users** tab set that row's **`role`** cell
(column E) to `admin`. Log out and back in → the **Dashboard** appears (admins only see
the Dashboard in the nav).

### Confirm a booking (and block its dates)
A new booking arrives as **"New request"** and does NOT block dates yet. On the Dashboard,
click **Confirm** on that row → status becomes **confirmed** in the Sheet, the customer gets
a confirmation email with the payment number, and those dates are now **greyed out** in the
booking calendar for everyone else.

### Reset a forgotten password
Login page → **Forgot password?** → enter email → a **6-digit code** is emailed (valid 10
min) → enter the code + a new password → it's saved to the Sheet. (Owner shortcut: you can
also type any temp password directly into a user's `passwordHash` cell; it's re-secured on
their next login.)

---

## Quick reference

| What | Where |
|------|-------|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8080/api` |
| Demo admin / guest | `admin@aniketfarm.demo` / `guest@aniketfarm.demo` — password `demo1234` |
| Make admin (live) | Users tab → `role` column → `admin`, then re-login |
| Go live | `frontend/.env` → `VITE_API_BASE_URL=http://localhost:8080/api`, restart dev |

Full details and the API contract are in `README.md`.

# Crowd Management System

This is my submission for the **Kloudspot Frontend Software Engineer** technical assessment.

It's a single-page dashboard where a venue operator can log in, see how crowded a site is right now, compare today with yesterday, look at visitor demographics, get live entry/exit alerts, and go through every visitor's entry and exit in a paginated table. All the data comes from the backend APIs given in the Swagger docs, plus the Socket.IO server for live updates.

**Live demo:** https://crowd-management-system-amber.vercel.app

---

## Screenshots

### Login
The login screen follows the Figma layout. For the background I drew my own illustration (`public/login-bg.svg`): a city at night with a crowd in front and location pins for the sites. The password field has a show/hide toggle, and a wrong password shows an inline error under the form.

![Login page](docs/screenshots/login.png)

![Login with wrong password](docs/screenshots/login-error.png)

### Overview dashboard
Live occupancy, today's footfall and average dwell time, each compared with yesterday. Below that are the hourly occupancy chart (the red LIVE line marks the current hour) and the demographics charts.

![Overview dashboard](docs/screenshots/overview.png)

### Live alerts
The bell in the header shows how many new entry/exit alerts came in. Clicking it opens the list for the selected site, coloured by severity (high = red, medium = amber, low = green).

![Live alerts panel](docs/screenshots/alerts.png)

### Crowd Entries
Every visit with entry time, exit time and dwell time. People who haven't left yet get a "Still inside" tag. The table is paginated on the server, 10 rows per page.

![Crowd entries table](docs/screenshots/crowd-entries.png)

---

## Features

**Login**
- Email / login ID and password, with a show/hide password button
- Inline error message for wrong credentials (comes straight from the API)
- After login you go to the dashboard, or back to the page you were trying to open
- All other pages are protected, so you can't open them without logging in

**Overview**
- Live Occupancy, updated in real time through Socket.IO (no polling)
- Today's Footfall and Average Dwell Time
- "x% more / less than yesterday" on every card. Today is compared with yesterday *up to the same time*, otherwise today would always look lower in the morning
- Hourly occupancy area chart with a LIVE marker
- Demographics donut (male vs female %) and a male vs female timeline chart
- Today / Yesterday switch

**Live alerts**
- Bell icon with an unread counter
- Alert list for the selected site: who entered or exited, which zone, what time, and severity

**Crowd Entries**
- Name, sex, entry time, exit time and dwell time for each visit
- "Still inside" tag for people who haven't exited yet
- Pagination with page numbers, previous/next and "Showing 1–10 of 3,978 entries"
- Refresh button to load the newest visitors

**General**
- Site dropdown in the header (data from `GET /api/sites`), remembered after refresh
- All times are shown in the **site's own time zone** (Dubai Mall in Dubai time, Tokyo Station in Tokyo time, and so on)
- Loading, error (with a "Try again" button) and empty states on every page
- Collapsible sidebar
- Works on normal desktop screen sizes (tested at 1024px, 1440px and 1920px)

---

## Tech Stack

| What | Why I picked it |
|---|---|
| **React 19** | Component-based, and it's what I'm most comfortable with |
| **Vite** | Very fast dev server and build. Create React App is deprecated now |
| **React Router** | For the three pages without page reloads |
| **Axios** | Interceptors let me attach the token to every request in one place, and log out automatically when the token expires |
| **Recharts** | Charts written as React components, and they resize with the screen |
| **socket.io-client** | The backend runs a Socket.IO server, so a plain WebSocket wouldn't work with it |
| **Plain CSS** with CSS variables | Kept it simple. All the colours from the Figma design are in one place at the top of `index.css` |

I didn't use Redux or any state library. The app only shares three things (logged-in user, selected site, live socket data), and React Context was enough for that.

---

## Getting Started

You need **Node.js 20.19 or newer** (the current Vite version needs it).

```bash
# 1. install packages
npm install

# 2. (optional) create a .env file - the app already falls back to the staging URL
cp .env.example .env

# 3. start the dev server
npm run dev
```

Then open http://localhost:5173 and log in with the staging test account shared in the assessment email.

Other commands:

```bash
npm run build     # production build into /dist
npm run preview   # serve the production build locally
```

### Environment variable

| Name | Default | What it is |
|---|---|---|
| `VITE_API_BASE_URL` | `https://hiring-dev.internal.kloudspot.com` | Backend address for both the REST APIs and Socket.IO |

---

## Project Structure

```
src/
├── api/                  # everything that talks to the backend
│   ├── client.js         # axios instance, adds the token, handles 401/403
│   ├── authApi.js        # POST /api/auth/login
│   ├── sitesApi.js       # GET  /api/sites
│   └── analyticsApi.js   # footfall, dwell, occupancy, demographics, entry-exit
├── context/
│   ├── AuthContext.jsx   # login state (JWT in sessionStorage)
│   ├── SiteContext.jsx   # list of sites + selected site
│   └── SocketContext.jsx # one Socket.IO connection for the whole app
├── components/           # Sidebar, Header, StatCard, charts, Pagination, AlertsBell...
├── pages/
│   ├── LoginPage.jsx
│   ├── OverviewPage.jsx
│   └── CrowdEntriesPage.jsx
├── utils/
│   ├── time.js           # "today at this site" -> fromUtc / toUtc
│   ├── format.js         # number, dwell time and time formatting
│   └── jwt.js            # reads name / expiry from the token
├── App.jsx               # routes
├── config.js             # reads VITE_API_BASE_URL
└── index.css             # all styles
```

---

## APIs Used

| Screen | Endpoint |
|---|---|
| Login | `POST /api/auth/login` |
| Header (site dropdown) | `GET /api/sites` |
| Overview, Today's Footfall | `POST /api/analytics/footfall` |
| Overview, Avg Dwell Time | `POST /api/analytics/dwell` |
| Overview, Occupancy chart | `POST /api/analytics/occupancy` |
| Overview, Demographics | `POST /api/analytics/demographics` |
| Crowd Entries | `POST /api/analytics/entry-exit` (paginated) |
| Live Occupancy + alerts | Socket.IO events `live_occupancy` and `alert` |

The Overview sends its 7 requests (today + yesterday for the comparisons) at the same time with `Promise.all`. On the production build the dashboard shows up in about 3–4 seconds after login, which is inside the 2–5 second target in the brief.

---

## How some parts work

**Auth.** After login the JWT is saved in `sessionStorage`. An axios request interceptor adds `Authorization: Bearer <token>` to every call. A response interceptor watches for 401/403. If the token has expired, it clears it and sends you back to the login page. The token is never logged anywhere.

**Time zones.** Every site has its own time zone in `/api/sites`, and the backend groups the hourly data by the site's local time. So "today" for Dubai Mall has to start at midnight *in Dubai*, not midnight on my laptop. `utils/time.js` works this out with the browser's built-in `Intl` API, so I didn't need a date library.

**Live data.** One Socket.IO connection is opened after login and closed on logout. `live_occupancy` events update the Live Occupancy card, and `alert` events go into the bell list (only the latest 100 are kept). The page doesn't poll the APIs for this.

**Pagination.** The table asks the server for 10 rows at a time. The time window is fixed when the table loads. Otherwise new visitors arriving every second would push rows from page 1 onto page 2 while you're clicking through. The Refresh button loads a new window.

---

## Things I noticed about the API

While building this I tested the endpoints directly and found a few things that aren't in the Swagger docs:

1. **The socket needs the token.** Connecting without it gives an `Authentication error`, so I pass it with `io(url, { auth: { token } })`.
2. **An expired or invalid token returns 403, not 401.** A missing token returns 401. I handle both.
3. **`entryLocal` / `exitLocal` in the entry-exit API are actually UTC**, not the site's local time. (The `local` field in the occupancy buckets *is* local, which is what confused me at first.) So in the table I format `entryUtc` / `exitUtc` in the site's time zone myself.
4. **`toUtc` is inclusive.** Asking for a full day up to midnight returns an extra empty bucket for the next day, so I end full days 1 ms before midnight.
5. The `gender` field in the entry-exit records isn't in the Swagger schema, but the API does return it, and the table needs it.
6. Data only goes back about two days, so there's a Today/Yesterday switch instead of a full date picker.

---

## Known limitations

- The Figma login page uses an office photo in the background. I couldn't export that image, so I made my own SVG illustration in the same colours instead.
- The design shows profile photos, but the API doesn't have any, so I show initials instead.
- The language switch (En / ع) from the design isn't built. It's not part of the brief.
- If your session expires while you're on Crowd Entries, after logging in again you land on Overview instead of going back to Crowd Entries.
- The JS bundle is about 245 KB gzipped, mostly because of the chart library.

## What I'd do with more time

- Write tests with Vitest + React Testing Library (the pagination and time-zone helpers would be the first ones)
- Move to TypeScript
- Lazy-load the charts so the login page loads less JavaScript
- Show live updates on the occupancy chart too, not only on the card
- A proper date range picker once there's more history in the backend

---

## Deployment

The app is deployed on **Vercel** at https://crowd-management-system-amber.vercel.app and redeploys on every push to `main`. Because it's a single-page app, `vercel.json` rewrites every path to `index.html`, so refreshing on `/entries` doesn't give a 404.

---

Thanks for reading! 🙂

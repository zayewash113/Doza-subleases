# CLAUDE.md — Doza Subleases

Guidance for AI assistants working in this repository.

---

## Project Overview

**Doza Subleases** is a client-side sublease marketplace web application targeting college students. Users can browse, post, and inquire about sublease listings. All data persists in the browser's `localStorage` — there is no backend, database, or API.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18.2.0 |
| Build Tool | Vite 4.4.5 |
| Icons | lucide-react 0.263.1 |
| Language | JavaScript / JSX (ES modules) |
| Styling | Inline Tailwind-like utility classes + minimal CSS |
| Font | Montserrat (Google Fonts) |
| Data Persistence | Browser `localStorage` only |

No TypeScript. No CSS preprocessor. No state management library. No testing framework.

---

## Directory Structure

```
/
├── index.html              # HTML entry point; mounts <div id="root">
├── package.json            # Scripts and dependencies
├── vite.config.js          # Vite config; base path = /doza-subleases/
├── SRC/
│   ├── main.jsx            # React 18 createRoot entry point
│   ├── App.jsx             # Entire application (~1069 lines, single component)
│   ├── App.jsx.txt         # Backup copy of App.jsx (not imported anywhere)
│   └── index.css           # CSS reset + Montserrat font import
└── CLAUDE.md               # This file
```

> **Note:** The source directory is `SRC/` (uppercase), not `src/`.

---

## Available Scripts

```bash
npm run dev       # Start Vite dev server (hot reload)
npm run build     # Production build → dist/
npm run preview   # Serve the production build locally
```

Install dependencies first if `node_modules/` is absent:

```bash
npm install
```

---

## Architecture

### Single-Component Design

The entire application lives in `SRC/App.jsx` as one large exported default function component `SubleaseApp`. There are no sub-components, no separate files per feature, and no context providers.

### View Routing

Navigation is managed with a `view` state variable (no React Router):

| `view` value | What renders |
|---|---|
| `'landing'` | Hero/marketing landing page |
| `'browse'` | Listings grid with search & filters |
| `'post'` | Form to create a new listing |
| `(selectedListing !== null)` | Listing detail panel + chat |

### State Variables

```js
view               // 'landing' | 'browse' | 'post'
listings           // Array of all listing objects
selectedListing    // The listing currently being viewed (or null)
currentUser        // Logged-in user object (or null)
showAuth           // Boolean — authentication modal visibility
authMode           // 'login' | 'signup'
searchTerm         // String — current search input
showFilters        // Boolean — filter panel visibility
filters            // { maxPrice, minBedrooms, duration }
authForm           // { email, password, name }
messages           // Array of chat messages for the selected listing
newMessage         // String — current message input
showChat           // Boolean — chat panel visibility
formData           // All fields for the new listing form
```

### Key Functions

| Function | Purpose |
|---|---|
| `loadCurrentUser()` | Reads `current_user` from localStorage |
| `loadListings()` | Reads `listings` array from localStorage |
| `loadMessages(listingId)` | Reads `chat_<listingId>_<userId>` from localStorage |
| `sendMessage()` | Appends a message and saves to localStorage |
| `handleAuth(e)` | Login or signup — saves user to localStorage |
| `handleLogout()` | Removes `current_user` from localStorage |
| `handleSubmit(e)` | Creates a new listing, computes `duration`, saves to localStorage |
| `handleContactClick()` | Opens chat panel; redirects to auth if not logged in |
| `filteredListings` | Derived array — filters by `searchTerm`, `maxPrice`, `minBedrooms`, `duration` |

---

## Data Models

### User Object (localStorage key: `current_user`)

```js
{
  id: String,         // Date.now().toString()
  email: String,
  name: String,
  createdAt: String   // ISO 8601 (signup only)
}
```

**Important:** Authentication is entirely simulated. Login creates a new user object each time with a new `id` derived from `Date.now()`. There is no password validation.

### Listing Object (localStorage key: `listings` — array)

```js
{
  id: String,         // Date.now().toString()
  title: String,
  address: String,
  city: String,
  state: String,
  college: String,
  rent: String,       // Stored as string, parsed as float for comparison
  bedrooms: String,   // Stored as string, parsed as float for comparison
  bathrooms: String,
  startDate: String,  // Date input value
  endDate: String,    // Date input value
  duration: String,   // 'short' | 'semester' | 'year' (computed from dates)
  description: String,
  amenities: String,
  imageUrl: String,
  userId: String,
  userName: String,
  userEmail: String,
  createdAt: String   // ISO 8601
}
```

**Duration logic:**
- `months >= 8` → `'year'`
- `months >= 4` → `'semester'`
- Otherwise → `'short'`

### Chat Messages (localStorage key: `chat_<listingId>_<userId>`)

```js
// Array of:
{
  id: String,         // Date.now().toString()
  sender: String,     // userId
  senderName: String,
  text: String,
  timestamp: String   // ISO 8601
}
```

---

## Styling Conventions

- **Brand color:** `#a0c249` (Doza Green) — stored in the `dozaGreen` constant in App.jsx
- All Tailwind utility classes are applied as JSX `className` strings (Tailwind is NOT installed as a package; classes are interpreted at runtime via Vite's CDN setup or passed directly)
- Custom colors and any non-standard values are applied via inline `style` props: `style={{ color: dozaGreen }}`
- Typography: Montserrat at weights 400, 600, 700, 800, 900
- Border-radius favors `rounded-2xl` and `rounded-3xl`
- Responsive breakpoints use `sm:` and `md:` prefixes

---

## Development Conventions

### Adding Features

Because the entire app is one component, when adding features:
1. Add state variables near the top of `SubleaseApp`, grouped by concern
2. Add handler functions after state declarations
3. Add rendering logic inside the appropriate `view` branch in the return JSX

### Modifying Listings / Filters

The `filteredListings` derived value is recalculated on every render. If adding a new filter field, update:
1. The `filters` initial state object
2. The filter predicate inside `filteredListings`
3. The filter UI in the browse view's filter panel

### Modifying Data Persistence

All reads/writes go through `localStorage`. When adding a new data type:
- Define a consistent key convention (e.g., `listings`, `current_user`, `chat_<id>_<userId>`)
- Use `try/catch` around all `localStorage` calls (existing pattern)
- Parse with `JSON.parse` and serialize with `JSON.stringify`

### No Build-Time Tailwind

Tailwind classes work because the Vite dev server resolves them via the `@vitejs/plugin-react` Babel transform, not a PostCSS pipeline. Do not attempt to add `tailwind.config.js` or a PostCSS config without first installing `tailwindcss` as a dev dependency.

---

## Vite Configuration

```js
// vite.config.js
base: '/doza-subleases/'
```

All asset paths are prefixed with `/doza-subleases/`. This is required for GitHub Pages deployment. Do not remove or change this without a corresponding deployment configuration update.

---

## What Does NOT Exist (Do Not Assume)

- No backend, server, or API routes
- No database (PostgreSQL, SQLite, etc.)
- No authentication service (no JWT, sessions, or cookies)
- No environment variables (no `.env` files)
- No tests (no Jest, Vitest, or Playwright)
- No CI/CD pipeline
- No TypeScript or `tsconfig.json`
- No ESLint or Prettier configuration
- No Tailwind CSS package (utility classes used as strings only)
- No React Router
- No component library (MUI, Chakra, etc.)
- No state management library (Redux, Zustand, etc.)

---

## Common Tasks

### Run locally

```bash
npm install
npm run dev
# Opens at http://localhost:5173/doza-subleases/
```

### Reset all data

Open the browser console on the running app and run:

```js
localStorage.clear()
location.reload()
```

### Add a sample listing for testing

Open the browser console:

```js
const listing = {
  id: Date.now().toString(),
  title: 'Test Apartment',
  address: '123 Main St',
  city: 'Austin',
  state: 'TX',
  college: 'UT Austin',
  rent: '800',
  bedrooms: '2',
  bathrooms: '1',
  startDate: '2025-08-01',
  endDate: '2025-12-31',
  duration: 'semester',
  description: 'Nice place near campus',
  amenities: 'WiFi, Gym',
  imageUrl: '',
  userId: 'test',
  userName: 'Test User',
  userEmail: 'test@example.com',
  createdAt: new Date().toISOString()
};
const existing = JSON.parse(localStorage.getItem('listings') || '[]');
localStorage.setItem('listings', JSON.stringify([...existing, listing]));
location.reload();
```

---

## Git Workflow

- Primary development branch: `master`
- Claude-managed branches follow the pattern: `claude/<session-id>`
- Remote: `origin` (GitHub — `zayewash113/Doza-subleases`)
- No pre-commit hooks are configured

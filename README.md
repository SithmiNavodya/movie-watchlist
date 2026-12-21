# Movie Watchlist & Review Management

A personal, single-user full-stack web application for organizing movies, tracking viewing status and watch history, recording personal ratings (1–10) and reviews, and exploring viewing statistics — built with React, Node.js/Express, and local JSON file persistence (no database required).

---

## Features

- **Movie Management**: Create, view, edit, and delete movie records with full metadata (title, release year, genre, runtime, director, poster URL, synopsis).
- **Watchlist Workflow**: Track titles across `PLANNED`, `WATCHING`, and `WATCHED` with one-click status transitions.
- **Watch History**: Automatically records completion dates (`watchedDate`) when marking a movie as `WATCHED` (editable at any time).
- **Ratings & Reviews**: Assign personal ratings from `1` to `10` and write or edit personal reviews.
- **Favorites**: Mark and unmark favorite movies with a dedicated Favorites view.
- **Search & Multi-Criteria Filters**: Search by title and filter by genre, release year, status, or minimum rating.
- **Dashboard**: Summary KPI cards (Total movies, Watched, Watchlist, Average rating) and recently added titles.
- **Statistics & Visualizations**: Interactive Recharts charts for genre distribution, monthly viewing activity, rating distribution, watch status breakdown, and total watch time.
- **Cinematic Dark UI**: Responsive desktop & mobile layout using Inter typography and proposal color palette (`#E50914`, `#101827`, `#243044`, `#F9FAFB`, `#FACC15`).
- **Safe File Persistence**: Serialized write queue and atomic temp-file + rename saves to `backend/data/movies.json`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, Axios |
| **Visualization & Icons** | Recharts, Lucide React |
| **Backend** | Node.js, Express.js, CORS |
| **Data Storage** | Local JSON file (`backend/data/movies.json`) |
| **Testing** | Node.js built-in test runner (`node:test`, `node:assert/strict`) |

---

## Architecture

```text
Browser (UI)
  -> React Frontend (Pages, Forms, Recharts)
    -> Express Backend (Validation, CRUD, Statistics)
      -> Local JSON File (Serialized Atomic Persistence)
```

---

## Repository Structure

```text
movie-watchlist/
├── backend/
│   ├── data/
│   │   └── movies.json           # Persistent local JSON storage
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized 404 & JSON error middleware
│   ├── routes/
│   │   ├── movies.js             # /api/movies CRUD & filter routes
│   │   └── statistics.js         # /api/statistics route
│   ├── services/
│   │   ├── movieService.js       # Movie business logic & filtering
│   │   ├── statisticsService.js  # Viewing statistics calculations
│   │   └── storageService.js     # Serialized atomic JSON file storage
│   ├── tests/
│   │   └── api.test.js           # Automated API & persistence tests
│   ├── utils/
│   │   └── validation.js         # Schema validation & error classes
│   ├── app.js                    # Express app configuration
│   ├── server.js                 # HTTP server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── moviesApi.js      # Axios REST client & error helper
│   │   ├── components/
│   │   │   ├── FeedbackStates.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieFormModal.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── pages/
│   │   │   ├── AllMoviesPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── FavoritesPage.jsx
│   │   │   ├── MovieDetailsPage.jsx
│   │   │   ├── StatisticsPage.jsx
│   │   │   ├── WatchedPage.jsx
│   │   │   └── WatchlistPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── plan.md
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** v18+ (tested with Node.js v24)
- **npm** v9+

### 1. Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Run Backend API (Port `5000`)

```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:5000/api`.

### 3. Run Frontend App (Port `5173`)

In a second terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

### 4. Production Build (Frontend)

```bash
cd frontend
npm run build
```

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check (`{ status: "ok" }`) |
| `GET` | `/api/movies` | List movies; supports query params: `search`, `genre`, `year`, `status`, `rating`, `minRating`, `isFavorite` |
| `GET` | `/api/movies/:id` | Retrieve a single movie (`404` if not found) |
| `POST` | `/api/movies` | Create a new movie (`201` on success, `400` on validation failure) |
| `PUT` | `/api/movies/:id` | Update details, status, rating, review, `watchedDate`, or `isFavorite` (`400` / `404` on error) |
| `DELETE` | `/api/movies/:id` | Delete a movie record (`200` on success, `404` if not found) |
| `GET` | `/api/statistics` | Return collection summary, total watch time, genre distribution, viewing activity, and rating distribution |

### Movie Data Model

```json
{
  "id": "uuid",
  "title": "Space Journey",
  "releaseYear": 2024,
  "genre": "Sci-Fi",
  "duration": 138,
  "director": "Elena Vance",
  "posterUrl": "https://example.com/poster.jpg",
  "description": "A deep-space odyssey.",
  "status": "WATCHED",
  "rating": 9,
  "review": "Visually stunning and memorable.",
  "isFavorite": true,
  "addedDate": "2026-12-17T09:00:00.000Z",
  "watchedDate": "2026-12-17"
}
```

---

## Automated Tests & Verification Results

Run the automated backend API & persistence test suite:

```bash
cd backend
npm test
```

### Latest Test Results (`npm test --prefix backend`)

- **7 / 7 test cases passed (0 failures)**:
  1. `GET /api/health` returns `200 OK`.
  2. Validation rejects missing/blank titles, invalid statuses, out-of-range ratings (`0`, `11`), invalid poster URLs, and malformed JSON (`400`).
  3. Full CRUD lifecycle (`POST`, `GET`, `PUT`, `DELETE`) works and auto-populates `watchedDate` when marked `WATCHED`.
  4. Missing movie IDs return clear `404` errors on `GET`, `PUT`, and `DELETE`.
  5. Search and multi-criteria filtering (`search`, `genre`, `year`, `status`, `rating`, `minRating`, `isFavorite`) accurately reflect stored records.
  6. `GET /api/statistics` accurately computes totals, watched/watchlist/favorites counts, average rating, total watch time, genre percentages, and monthly viewing activity.
  7. Movie records persist across backend restarts and handle concurrent writes without data loss or corruption.

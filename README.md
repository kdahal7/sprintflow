# SprintFlow — Team Task & Bug Triage Board (MERN)

**SprintFlow** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) engineering task and bug-triage workspace designed to help small engineering teams organize projects, prioritize defects, track workflow transitions (`To Do → In Progress → In Review → Done`), and collaborate via triage comments and resolution notes.

### Live Demo
- **Frontend (Vercel):** https://sprintflow-green.vercel.app/
- **Backend API Health (Render):** https://sprintflow-2kta.onrender.com/api/health  
  *(Note: The Render free-tier backend may take ~30 seconds to wake up on the very first request after idle.)*

---

## Practical Problem Solved

Small teams often lose track of bug severity, ownership, and root-cause notes across scattered chat messages or spreadsheets. SprintFlow provides a lightweight, structured board backed by MongoDB where:
- Every project maintains an uppercase key (e.g., `WEB`, `API`) and atomically assigns sequential issue keys (`WEB-1`, `API-1`).
- Engineers can filter by project, issue type (`bug`, `task`, `improvement`), priority (`low`–`critical`), or search across keys/titles/tags/assignees.
- Live sprint counters (`Total`, `To Do`, `In Progress`, `In Review`, `Done`, `Critical`, `Bugs`) are computed directly via MongoDB aggregation pipelines.

---

## Features & Functionality

- **Project Management:** Create projects with validated uppercase keys (`2–6` letters) and view open/total issue counts per project.
- **Task & Bug Triage Board:**
  - Switch seamlessly between **4-column Kanban Board** and **List Table** views.
  - One-click status movement (`←` / `→`) between `To Do`, `In Progress`, `In Review`, and `Done`.
  - Full **Issue Detail Modal** for editing fields, saving resolution notes, adding triage comments, or deleting issues.
- **Search & Multi-Facet Filtering:** Real-time filtering by project, keyword (`issueKey`, `title`, `description`, `assignee`, `tags`), type, and priority.
- **Validation & Centralized Error Handling:**
  - Rejects malformed MongoDB `ObjectId`s (`400 Bad Request`).
  - Handles duplicate project keys (`409 Conflict`) and Mongoose schema enum/length violations cleanly.
  - Live `/api/health` database connectivity pill in the header.
- **Automated API & Integration Tests:** Built with Node's native `node:test` runner and `supertest` (`server/tests/api.test.js`).

---

## Technologies Used

- **Database:** MongoDB Atlas & Mongoose ODM (`v8.9.5`)
- **Backend:** Node.js (`v22.19.0`), Express.js (`v4.21.2`), CORS, Morgan, dotenv
- **Frontend:** React (`v19.0.0`), Vite (`v6.0.11`), custom CSS responsive grid/modal UI
- **Testing:** `node:test`, `node:assert/strict`, `supertest` (`v7.0.0`)
- **AI Engineering Tooling:** [CodeZero (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) VS Code extension

---

## Application Architecture

```text
sprintflow/
├── docs/                              # Dashboard & CodeZero screenshots
├── server/
│   ├── .env.example                   # Environment variable template
│   ├── src/
│   │   ├── config/db.js               # Mongoose connection setup
│   │   ├── models/
│   │   │   ├── Project.js             # Project schema & atomic issue counter
│   │   │   └── Issue.js               # Issue & embedded Comment schemas + indexes
│   │   ├── middleware/
│   │   │   ├── validate.js            # AppError, asyncHandler, ObjectId validation
│   │   │   └── errorHandler.js        # Centralized 400 / 404 / 409 / 500 JSON responses
│   │   ├── controllers/
│   │   │   ├── projectController.js   # Project CRUD & cascade cleanup
│   │   │   └── issueController.js     # Issue CRUD, atomic keys, summary aggregation, comments
│   │   ├── routes/
│   │   │   ├── projectRoutes.js
│   │   │   └── issueRoutes.js
│   │   ├── app.js                     # Express app factory (testable without listening)
│   │   ├── seed.js                    # Sample data seeder
│   │   └── server.js                  # HTTP entrypoint
│   └── tests/api.test.js              # API validation & live MongoDB integration tests
└── client/
    ├── vite.config.js                 # Dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── api/client.js              # Fetch wrapper & typed error propagation
        ├── components/
        │   ├── Header.jsx
        │   ├── SummaryBar.jsx
        │   ├── FilterBar.jsx
        │   ├── KanbanBoard.jsx
        │   ├── IssueModal.jsx
        │   ├── CreateIssueModal.jsx
        │   └── CreateProjectModal.jsx
        ├── App.jsx
        └── App.css
```

### Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server & MongoDB connection status |
| `GET` | `/api/projects` | List all projects with open/total counts |
| `POST` | `/api/projects` | Create project (unique uppercase key) |
| `DELETE` | `/api/projects/:id` | Delete project and cascade-delete its issues |
| `GET` | `/api/issues` | Filter issues (`project`, `status`, `priority`, `type`, `q`) |
| `GET` | `/api/issues/summary` | MongoDB aggregation summary by status, priority, type |
| `POST` | `/api/issues` | Create issue with atomic sequential `issueKey` |
| `PATCH` | `/api/issues/:id` | Update issue fields, status, or resolution note |
| `POST` | `/api/issues/:id/comments` | Atomically append a triage comment (`$push`) |
| `DELETE` | `/api/issues/:id` | Delete an issue |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ (tested on `v22.19.0`) & **npm** (`10.9.3`)
- A **MongoDB** connection string (local MongoDB or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free cluster)

### 1. Clone the Repository
```bash
git clone https://github.com/kdahal7/sprintflow.git
cd sprintflow
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/sprintflow?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
```
*(If your MongoDB password contains special characters like `@`, URL-encode them—e.g. `%40`.)*

### 3. Seed Sample Data & Run Tests
```bash
npm run seed
npm test
```

### 4. Frontend Setup
```bash
cd ../client
npm install
```

---

## Running the Application

Start the backend and frontend in two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser and verify the header pill shows **`MongoDB: Connected`**.

---

## Testing & Debugging

- **Automated API & Integration Suite (`server/tests/api.test.js`):** Uses Node's built-in `node:test` runner and `supertest` (**5/5 passing** against live MongoDB Atlas):
  1. `/api/health` structured DB connectivity status
  2. `404` JSON fallback for unknown routes
  3. `400` validation for malformed MongoDB `ObjectId` route parameters
  4. `400` validation for invalid project IDs in body/query filters
  5. End-to-end MongoDB CRUD, duplicate project key (`409`), enum validation (`400`), whitespace comment rejection (`400`), atomic comment `$push` (`201`), aggregation `/api/issues/summary` (`200`), and cascade delete
- **Bugs Identified & Fixed During Development:**
  - **Test key regex mismatch (`api.test.js`):** Initial test suite generated alphanumeric keys (`TST...`), triggering a `400` from the `[A-Z]{2,6}` schema rule; updated test generator to emit uppercase letters.
  - **Non-atomic comment push (`issueController.js`):** Replaced `comments.push()` + `.save()` with atomic `Issue.findByIdAndUpdate(..., { $push: ... })` + whitespace validation to prevent concurrent comment overwrites.
  - **Production CORS alignment:** Verified live Vercel → Render cross-origin headers and configured `CLIENT_ORIGIN` on Render for `https://sprintflow-green.vercel.app`.

---

## Screenshots

### SprintFlow Kanban Board & Live Aggregation Metrics
![SprintFlow Kanban Board](docs/sprintflow-board.png)

### CodeZero Repository Graph (`kdahal7/sprintflow`)
![CodeZero Code Graph](docs/codezero-graph.png)

---

## AI Development Experience (Using CodeZero / `frigga.code0`)

During development, the [CodeZero VS Code extension (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used across **4 concrete engineering activities**, with every output independently verified against the codebase and automated tests:

1. **Architecture & Module Coupling Verification (`CodeZero: Graph`):**
   - **Task:** Indexed `kdahal7/sprintflow` in CodeZero's module graph (`Modules` view) to inspect how `server/src` (`routes`, `controllers`, `models`, `middleware`, `config`) and `client/src` (`components`, `api`) depended on each other.
   - **Outcome & Verification:** Confirmed clean separation between Express routing, controller business logic, Mongoose schemas, and React UI components with no circular imports.

2. **Backend Concurrency & Error-Handling Review (`CodeZero Chat`):**
   - **Task:** Asked CodeZero to audit `server/src/controllers/issueController.js` and `server/src/middleware/errorHandler.js` for duplicate-key prevention and update/comment edge cases.
   - **What CodeZero Helped With:** Verified the two-step validation + atomic `$inc` counter pattern in `createIssue` (`Project.findByIdAndUpdate`), **and surfaced a real concurrency race condition in `addComment`** (which originally used `issue.comments.push(...)` + `issue.save()` instead of an atomic update).
   - **Independent Verification & Fix:** Inspected `issueController.js` lines 175–190, refactored `addComment` to use atomic `Issue.findByIdAndUpdate(..., { $push: { comments: ... } }, { new: true, runValidators: true })` with explicit whitespace validation, added a negative test case (`"   "` → `400`) in `server/tests/api.test.js`, and verified all **5/5** integration tests passed against MongoDB Atlas.

3. **Full-Stack Card-Move Data Flow Trace (`CodeZero Chat`):**
   - **Task:** Asked CodeZero to trace clicking a column move arrow (`←` / `→`) in `client/src/components/KanbanBoard.jsx` through `App.jsx` and `client.js` to `PATCH /api/issues/:id`.
   - **Outcome & Verification:** Independently cross-checked every cited line (`e.stopPropagation()` preventing modal flicker, `runAction` serializing moves and refreshing summary stats, `findByIdAndUpdate` with `runValidators: true`). Also noted CodeZero's observation that UI updates wait for `loadData()` rather than using optimistic UI, which was documented as a known limitation.

4. **Change Inspection & Repo Hygiene (`CodeZero: Git Tree` & `Inline Blame`):**
   - **Task:** Used CodeZero's `Git Tree` and `Inline Blame` to verify staged changes and confirm `.gitignore` excluded `server/.env` and `node_modules/` before pushing to GitHub.
   - **Outcome & Verification:** Verified via `git status -u` and GitHub remote push that zero credentials or build artifacts were committed.

---

## Known Limitations & Future Improvements

- **No Authentication / Multi-User Auth:** Assignees and comment authors are currently free-text names to keep triage friction-free; adding JWT auth is a natural next milestone.
- **Unrestricted Status Transitions & Optimistic UI:** Cards can move directly between any columns (`todo` ↔ `done`) and update after the `PATCH` + `loadData()` round-trip completes.
- **No Drag-and-Drop:** Uses accessible `←` / `→` buttons on cards; HTML5/pointer drag-and-drop can be layered onto `KanbanBoard.jsx`.

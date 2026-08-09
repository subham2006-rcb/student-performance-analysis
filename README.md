# Student Performance Analysis — MongoDB edition

Two pieces:
- **server/** — Express + Mongoose REST API. Owns MongoDB, hashes passwords, issues login tokens.
- **client/** — Your React GUI (`StudentPerformanceApp.jsx`) rewired to call that API instead of browser storage.

## 1. Get MongoDB running

Pick one:
- **Local**: install MongoDB Community Server, then it listens on `mongodb://127.0.0.1:27017` by default.
- **Cloud (easiest)**: create a free cluster at mongodb.com/atlas, click "Connect" → "Drivers" and copy the connection string.

## 2. Backend setup

```
cd server
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGODB_URI` — your local or Atlas connection string
- `JWT_SECRET` — any long random string (this signs login sessions)
- `CLIENT_ORIGIN` — where your React app runs (default `http://localhost:5173`)

Run it:
```
npm run dev
```
You should see `Connected to MongoDB` and `API running on http://localhost:5000`.

## 3. Frontend setup

In a separate terminal, create your Vite app (skip if you already have one from before):
```
npm create vite@latest student-performance-app -- --template react
cd student-performance-app
npm install
npm install lucide-react
```

Copy `client/StudentPerformanceApp.jsx` into that project's `src/` folder, and replace `src/main.jsx` with `client/main.jsx` from this project (it just imports and renders the app). Delete Vite's default `App.jsx`/`App.css` — they're unused.

If your API isn't on `http://localhost:5000`, copy `client/.env.example` to `.env` in the Vite project root and set `VITE_API_BASE`.

Run it:
```
npm run dev
```
Open the printed URL (usually `http://localhost:5173`).

## How data flows now

- Registering/logging in calls `POST /api/auth/student/...` or `/api/auth/faculty/...`. Passwords are hashed with bcrypt before they ever touch MongoDB.
- A successful login returns a JWT, stored in the browser's `localStorage` under `spa_session` so refreshing the page keeps you logged in.
- Every other request (profile, attendance, marks) sends that token in an `Authorization: Bearer <token>` header; the server checks it and checks the role (a student can only read/edit their own record, faculty can read/write any).
- Attendance and marks are stored per student in their own MongoDB collections (`attendances`, `marks`), one document per day / per subject — saving again for the same day or subject updates it rather than duplicating it.

## Collections you'll see in MongoDB

| Collection | Holds |
|---|---|
| `students` | rollno, name, password hash, regno, address |
| `faculties` | facultyId, name, password hash |
| `attendances` | rollno, date, status, which faculty marked it |
| `marks` | rollno, subject, value, which faculty last updated it |

## Notes

- This is set up for local development. Before deploying anywhere public: serve the API over HTTPS, and don't commit your real `.env` file (only `.env.example` is meant to be shared).
- The "take attendance" button always marks *today's* date; if you need faculty to backdate attendance, the API already accepts an optional `date` field in `POST /api/faculty/attendance` — you'd just add a date picker in the UI to send it.

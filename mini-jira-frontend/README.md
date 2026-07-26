# Mini Jira — Frontend

A React 19 + Vite frontend for the Mini Jira FastAPI backend. Linear/Jira/Notion‑inspired UI: white theme, soft shadows, rounded corners, fully responsive.

## Tech stack

React 19 · Vite · React Router v7 · Axios · Tailwind CSS · Radix primitives (styled as shadcn/ui-style components) · React Hook Form · TanStack Query · Lucide Icons · Sonner

## Getting started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and expects the FastAPI backend at `http://127.0.0.1:8000` (see `src/api/axios.js` to change the base URL).

## ⚠️ Backend CORS

Your FastAPI backend does not currently include CORS middleware, so requests from the Vite dev server (`http://localhost:5173`) will be blocked by the browser. Add this to `main.py` before the app starts handling requests:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Project structure

```
src/
  api/          Axios instance + one file per resource (auth, users, projects, tasks, members)
  components/   Reusable UI: Sidebar, Navbar, Layout, cards, dialogs, Loader, EmptyState, Skeleton…
  components/ui/  Small shadcn-style primitives (Button, Input, Card, Dialog, Select, Tabs, …)
  contexts/     AuthContext — JWT, current user, login/register/logout
  hooks/        useAuth
  pages/        One file per route (Login, Register, Dashboard, Projects, ProjectDetails, Tasks, TaskDetails, Members, Profile, NotFound, Unauthorized)
  routes/       ProtectedRoute wrapper
  utils/        cn() class merger, date/badge/avatar formatting helpers
```

## Notes on backend gaps

- The backend has no "list all users" endpoint, so **Add member** and **task assignee** fields take a raw numeric user ID rather than a searchable people-picker. Swap this out easily once such an endpoint exists — just update `src/components/AddMemberDialog.jsx` and `src/components/TaskFormDialog.jsx`.
- `GET /projects/` only returns projects the current user **owns**, so "Members" and "Projects" only show your own projects for now.
- The JWT (`POST /auth/token`) expires after 30 minutes server-side; the Axios interceptor in `src/api/axios.js` catches any `401` response, clears local storage, and redirects to `/login` automatically.

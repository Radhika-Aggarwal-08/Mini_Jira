# Mini Jira — Full Stack

This package has both halves of the app, ready to run against each other:

```
mini-jira-backend/    Your FastAPI backend (CORS enabled so the frontend can reach it)
mini-jira-frontend/   The React frontend
```

## 1. Database

You need a Postgres database matching `mini-jira-backend/database.py`:

```
postgresql://postgres:radhu@localhost/mini_jira_Database
```

Create it (adjust user/password if yours differ):

```bash
createdb -U postgres mini_jira_Database
```

Or edit `mini-jira-backend/database.py` to point at whatever Postgres instance you have.

## 2. Start the backend

```bash
cd mini-jira-backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

It should come up at `http://127.0.0.1:8000`. Visit `http://127.0.0.1:8000/docs` — if you see the Swagger UI with all your routes, the backend is healthy.

**What I added to your backend:** `CORSMiddleware` in `main.py`, allowing requests from `http://localhost:5173`. Without it, the browser blocks every request the frontend makes, even though the backend itself would respond fine. I also added `python-multipart` to `requirements.txt` — `/auth/token` needs it to parse the login form, and FastAPI throws a startup error without it.

## 3. Start the frontend

In a **second terminal**:

```bash
cd mini-jira-frontend
npm install
npm run dev
```

It should come up at `http://localhost:5173`.

## 4. Try it end to end

1. Open `http://localhost:5173` → you'll land on `/login`.
2. Click "Create one" → register a user.
3. Log in → you should land on the Dashboard with your stat cards (all zero until you create data).
4. Create a project on the Projects page, then create a task on the Tasks page and drag it across the kanban columns — that drag actually calls `PUT /tasks/{id}` and persists the new status.

If anything fails at step 4, open the browser's Network tab — with CORS fixed, you should see real `200`/`201` responses instead of failed/blocked requests. Paste me the response body of whichever call fails and I'll debug it with you.

## Known limitations (backend, not frontend)

- No "list all users" endpoint exists, so **Add member** (Members/Project pages) and **assignee** (task form) take a raw numeric user ID rather than a searchable picker.
- `GET /projects/` only returns projects the logged-in user **owns** — projects you're a member of (not owner) won't show in the Projects list yet.
- `GET /User/` currently returns the full user row, including `hashed_password`. It's not used by the frontend, but if you want it stripped from the API response, add a `response_model` to that route — say the word and I'll do it.

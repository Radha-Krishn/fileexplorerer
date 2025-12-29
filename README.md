# File Explorer (Assignment)

This repo demonstrates a minimal file explorer with optimistic UI updates.

What is included:
- frontend: React app (Vite-ready) with a simple file tree UI
- backend: Express server with SQLite persistence and endpoints for tree management

Data model
- Each node is stored as a row in `nodes` with fields: id, name, type (file|folder), parent_id

Optimistic updates
- The frontend updates local state immediately when an action is performed,
  then calls the backend.
- If the backend fails, the frontend reverts the change and shows an error.

Run instructions (quick):
- Backend: cd backend && npm install && npm start
- Frontend: cd frontend && npm install && npm run dev
- Tests: cd frontend && npm test  # runs Vitest unit tests

See README files in `/frontend` and `/backend` for more details.


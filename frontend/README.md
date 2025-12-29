# Frontend (Vite + React)

This is a minimal React app demonstrating the file tree with optimistic updates.

Run:
- cd frontend
- npm install
- npm run dev

Behavior:
- Fetches the tree from backend `/tree` on load
- Creates, renames, and deletes nodes optimistically: UI updates immediately, and API call is made in the background. If it fails, UI reverts and an alert is shown.

Notes:
- Deleting a folder is performed recursively on the backend; the frontend now removes the folder and all nested descendants optimistically to match server behavior.
- To run unit and integration tests: `cd frontend && npm test` (uses Vitest and Testing Library).

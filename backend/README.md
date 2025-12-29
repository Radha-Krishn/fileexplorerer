# Backend (Express + SQLite)

Endpoints:
- GET /tree -> { nodes: [...] }
- POST /folder -> { name, parent_id } -> creates folder
- POST /file -> { name, parent_id, content } -> creates file
- PUT /rename -> { id, name }
- DELETE /node -> { id }

DB: SQLite database stored in `nodes.db`. Root folder with id `root` is automatically created.

Run:
- cd backend
- npm install
- npm start

The server uses simple validation and treats the database as source of truth.

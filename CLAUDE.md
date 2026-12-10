# todo-app

A small REST API for todos, built with Node.js and Express. Start it with `npm start` (port 3000).

## Rules
- **Express only.** Do not add other npm packages.
- **Data lives in memory.** `server.js` loads `data/todos.json` once at startup. Never write to that file; a restart brings the mock data back.
- **Every answer is JSON with the right status code.** Errors look like `{"error": "..."}`. The only exception is `DELETE`, which answers 204 with no body.
- All routes are under `/api/todos`.
- No front end yet.

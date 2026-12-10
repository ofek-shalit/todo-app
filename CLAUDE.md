# todo-app

A small REST API for todos, built with Node.js and Express. Start it with `npm start` (port 3000).

## Rules
- **Express only.** Do not add other npm packages.
- **Data lives in memory.** `server.js` loads `data/todos.json` once at startup. Never write to that file; a restart brings the mock data back.
- **Every answer is JSON with the right status code.** Errors look like `{"error": "..."}`. The only exception is `DELETE`, which answers 204 with no body.
- All routes are under `/api/todos`.
- **Front end:** plain HTML, CSS and JavaScript in `public/`, served by the same server with `express.static`. No framework and no build step.
- **The page reaches the server only through `public/api.js`.** Other front-end files never call `fetch` directly.
- **Filtering, sorting and paging happen in the browser** in `public/view.js`: pure functions that take the list and the current choices and return a new list, never changing the original and never calling the server. Paging (10 per page) runs after filtering and sorting.

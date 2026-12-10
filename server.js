const fs = require('fs');
const path = require('path');
const express = require('express');

const PORT = 3000;

// Load the mock data once at startup. Changes stay in memory only.
const todos = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'todos.json'), 'utf8')
);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const UPDATABLE_FIELDS = ['title', 'done', 'priority', 'category', 'dueDate'];

function findTodo(req) {
  return todos.find((t) => t.id === Number(req.params.id));
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.get('/api/todos/:id', (req, res) => {
  const todo = findTodo(req);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  res.json(todo);
});

app.post('/api/todos', (req, res) => {
  const body = req.body ?? {};
  if (!isNonEmptyString(body.title)) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const nextId = todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  const todo = {
    id: nextId,
    title: body.title.trim(),
    done: false,
    priority: body.priority ?? 'medium',
    category: body.category ?? 'personal',
    dueDate: body.dueDate ?? null,
    createdAt: new Date().toISOString(),
  };

  todos.push(todo);
  res.status(201).json(todo);
});

app.patch('/api/todos/:id', (req, res) => {
  const todo = findTodo(req);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });

  const body = req.body ?? {};
  if ('title' in body && !isNonEmptyString(body.title)) {
    return res.status(400).json({ error: 'Title must be a non-empty string' });
  }
  if ('done' in body && typeof body.done !== 'boolean') {
    return res.status(400).json({ error: 'Done must be true or false' });
  }

  for (const field of UPDATABLE_FIELDS) {
    if (field in body) {
      todo[field] = field === 'title' ? body.title.trim() : body[field];
    }
  }

  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const index = todos.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Todo not found' });

  todos.splice(index, 1);
  res.status(204).end();
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Errors, including malformed JSON bodies
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

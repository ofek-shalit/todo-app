import { getTodos, addTodo, updateTodo, deleteTodo } from './api.js';

const PRIORITY_LABELS = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };
const CATEGORY_LABELS = { personal: 'אישי', work: 'עבודה', home: 'בית', study: 'לימודים' };

const listEl = document.getElementById('todo-list');
const statusEl = document.getElementById('status');
const summaryEl = document.getElementById('summary');
const formEl = document.getElementById('add-form');
const formErrorEl = document.getElementById('form-error');
const titleInput = document.getElementById('new-title');

let todos = [];

// ---------- Status messages ----------

function showLoading() {
  statusEl.className = 'status status-loading';
  statusEl.textContent = 'טוען משימות…';
}

function showError(message, retry) {
  statusEl.className = 'status status-error';
  statusEl.textContent = message;
  if (retry) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-small';
    button.textContent = 'לנסות שוב';
    button.addEventListener('click', retry);
    statusEl.append(' ', button);
  }
}

function clearStatus() {
  statusEl.className = 'status';
  statusEl.textContent = '';
}

// ---------- Helpers ----------

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

function replaceTodo(updated) {
  todos = todos.map((t) => (t.id === updated.id ? updated : t));
}

// ---------- Rendering ----------

function render() {
  const doneCount = todos.filter((t) => t.done).length;
  summaryEl.textContent = todos.length
    ? `${todos.length} משימות · ${doneCount} הושלמו`
    : '';

  listEl.replaceChildren(...todos.map(renderCard));

  if (todos.length === 0 && !statusEl.textContent) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'אין משימות. אפשר להוסיף אחת למעלה.';
    listEl.append(empty);
  }
}

function renderCard(todo) {
  const li = document.createElement('li');
  li.className = 'card' + (todo.done ? ' is-done' : '');
  li.dataset.priority = todo.priority;

  // Done checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'card-check';
  checkbox.checked = todo.done;
  checkbox.setAttribute('aria-label', 'סימון כהושלם');
  checkbox.addEventListener('change', () => toggleDone(todo, checkbox));

  // Body: title + meta
  const body = document.createElement('div');
  body.className = 'card-body';

  const title = document.createElement('button');
  title.type = 'button';
  title.className = 'card-title';
  title.textContent = todo.title;
  title.title = 'לחיצה לעריכה';
  title.addEventListener('click', () => startEditing(todo, title));

  const meta = document.createElement('div');
  meta.className = 'card-meta';

  const priority = document.createElement('span');
  priority.className = `badge badge-${todo.priority}`;
  priority.textContent = PRIORITY_LABELS[todo.priority] ?? todo.priority;

  const category = document.createElement('span');
  category.className = 'tag';
  category.textContent = CATEGORY_LABELS[todo.category] ?? todo.category;

  meta.append(priority, category);

  if (todo.dueDate) {
    const due = document.createElement('span');
    const overdue = !todo.done && todo.dueDate < todayISO();
    due.className = 'due' + (overdue ? ' is-overdue' : '');
    due.textContent = (overdue ? 'באיחור · ' : 'עד ') + formatDate(todo.dueDate);
    meta.append(due);
  }

  body.append(title, meta);

  // Delete with inline confirmation
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  actions.append(renderDeleteButton(todo, actions));

  li.append(checkbox, body, actions);
  return li;
}

function renderDeleteButton(todo, actions) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-ghost btn-small';
  button.textContent = 'מחיקה';
  button.setAttribute('aria-label', `מחיקת המשימה ${todo.title}`);
  button.addEventListener('click', () => askToDelete(todo, actions));
  return button;
}

function askToDelete(todo, actions) {
  const question = document.createElement('span');
  question.className = 'confirm-text';
  question.textContent = 'למחוק?';

  const yes = document.createElement('button');
  yes.type = 'button';
  yes.className = 'btn btn-danger btn-small';
  yes.textContent = 'כן';
  yes.addEventListener('click', () => removeTodo(todo, yes));

  const no = document.createElement('button');
  no.type = 'button';
  no.className = 'btn btn-ghost btn-small';
  no.textContent = 'לא';
  no.addEventListener('click', () => actions.replaceChildren(renderDeleteButton(todo, actions)));

  actions.replaceChildren(question, yes, no);
  no.focus();
}

// ---------- Actions ----------

async function loadTodos() {
  showLoading();
  listEl.replaceChildren();
  summaryEl.textContent = '';
  try {
    todos = await getTodos();
    clearStatus();
    render();
  } catch (err) {
    showError(err.message, loadTodos);
  }
}

async function toggleDone(todo, checkbox) {
  checkbox.disabled = true;
  try {
    replaceTodo(await updateTodo(todo.id, { done: checkbox.checked }));
    clearStatus();
  } catch (err) {
    showError(err.message);
  }
  render();
}

function startEditing(todo, titleEl) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'card-title-input';
  input.value = todo.title;
  input.setAttribute('aria-label', 'עריכת כותרת');

  let finished = false;
  async function finish(save) {
    if (finished) return;
    finished = true;
    const value = input.value.trim();
    if (!save || value === '' || value === todo.title) {
      render();
      return;
    }
    input.disabled = true;
    try {
      replaceTodo(await updateTodo(todo.id, { title: value }));
      clearStatus();
    } catch (err) {
      showError(err.message);
    }
    render();
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));

  titleEl.replaceWith(input);
  input.focus();
  input.select();
}

async function removeTodo(todo, button) {
  button.disabled = true;
  try {
    await deleteTodo(todo.id);
    todos = todos.filter((t) => t.id !== todo.id);
    clearStatus();
  } catch (err) {
    showError(err.message);
  }
  render();
}

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = new FormData(formEl);
  const title = data.get('title').trim();

  if (!title) {
    formErrorEl.textContent = 'צריך לכתוב כותרת למשימה.';
    formErrorEl.hidden = false;
    titleInput.focus();
    return;
  }
  formErrorEl.hidden = true;

  const newTodo = {
    title,
    priority: data.get('priority'),
    category: data.get('category'),
  };
  if (data.get('dueDate')) newTodo.dueDate = data.get('dueDate');

  const submit = formEl.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const created = await addTodo(newTodo);
    todos = [created, ...todos];
    clearStatus();
    formEl.reset();
    render();
    titleInput.focus();
  } catch (err) {
    formErrorEl.textContent = err.message;
    formErrorEl.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

loadTodos();

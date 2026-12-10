// Filtering and sorting for the todo list. Pure functions: they never change
// the list they get, they always return a new array.

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

/**
 * @param {Array} todos
 * @param {{ status: 'all'|'open'|'done', category: string, search: string }} choices
 *   category is 'all' or a category value; search is matched against the title.
 */
export function filterTodos(todos, { status = 'all', category = 'all', search = '' } = {}) {
  const query = search.trim().toLocaleLowerCase();

  return todos.filter((todo) => {
    if (status === 'open' && todo.done) return false;
    if (status === 'done' && !todo.done) return false;
    if (category !== 'all' && todo.category !== category) return false;
    if (query && !todo.title.toLocaleLowerCase().includes(query)) return false;
    return true;
  });
}

/**
 * @param {Array} todos
 * @param {{ sortBy: 'dueDate'|'priority'|'createdAt', direction: 'asc'|'desc' }} choices
 *   Ascending priority means high first. Todos without a due date always go last.
 */
export function sortTodos(todos, { sortBy = 'createdAt', direction = 'desc' } = {}) {
  const sign = direction === 'desc' ? -1 : 1;

  return [...todos].sort((a, b) => {
    let result;

    if (sortBy === 'dueDate') {
      if (!a.dueDate || !b.dueDate) {
        // Missing dates go last in both directions.
        if (!a.dueDate && !b.dueDate) result = 0;
        else return a.dueDate ? -1 : 1;
      } else {
        result = sign * a.dueDate.localeCompare(b.dueDate);
      }
    } else if (sortBy === 'priority') {
      result = sign * ((PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99));
    } else {
      result = sign * String(a.createdAt).localeCompare(String(b.createdAt));
    }

    // Stable, predictable order for ties.
    return result || a.id - b.id;
  });
}

/** Filter, then sort. Returns a new list. */
export function applyView(todos, choices) {
  return sortTodos(filterTodos(todos, choices), choices);
}

/**
 * Cut one page out of a list. Returns a new array, the original is not changed.
 * A page number outside the range is moved to the nearest valid page, so a page
 * that became empty (e.g. after a delete) falls back to the last page.
 *
 * @param {Array} list
 * @param {number} page      1-based page number
 * @param {number} pageSize  items per page
 * @returns {{ items: Array, page: number, totalPages: number }}
 *   totalPages is at least 1, even for an empty list.
 */
export function paginate(list, page, pageSize) {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (current - 1) * size;

  return {
    items: list.slice(start, start + size),
    page: current,
    totalPages,
  };
}

/** The distinct categories in the list, in the order they first appear. */
export function getCategories(todos) {
  return [...new Set(todos.map((t) => t.category).filter(Boolean))];
}

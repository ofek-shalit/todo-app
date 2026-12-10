// The only file that talks to the server.

const BASE_URL = '/api/todos';

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch {
    throw new Error('השרת לא עונה. ודאו שהוא פועל ונסו שוב.');
  }

  if (!response.ok) {
    let message = `שגיאה מהשרת (${response.status})`;
    try {
      const data = await response.json();
      if (data && data.error) message = `${message}: ${data.error}`;
    } catch {
      // No JSON body; keep the generic message.
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

export function getTodos() {
  return request(BASE_URL);
}

export function addTodo(todo) {
  return request(BASE_URL, { method: 'POST', body: JSON.stringify(todo) });
}

export function updateTodo(id, changes) {
  return request(`${BASE_URL}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
}

export function deleteTodo(id) {
  return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}

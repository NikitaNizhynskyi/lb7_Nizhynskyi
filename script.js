'use strict';

const STORAGE_KEY = 'todo-app-items';
const TODO_ID_PREFIX = 'todo-';
const EMPTY_LIST_TEXT = 'Список справ порожній';
const ADD_TODO_MESSAGE = 'Введіть нову справу:';
const COMPLETED_TEXT_CLASS = 'text-success text-decoration-line-through';
const ACTIVE_TEXT_CLASS = '';

const selectors = {
  list: 'todo-list',
  itemCount: 'item-count',
  uncheckedCount: 'unchecked-count'
};

const defaultTodos = [
  createTodo('Вивчити HTML', true),
  createTodo('Вивчити CSS', true),
  createTodo('Вивчити JavaScript', false)
];

const todoList = document.getElementById(selectors.list);
const itemCountSpan = document.getElementById(selectors.itemCount);
const uncheckedCountSpan = document.getElementById(selectors.uncheckedCount);

let todos = loadTodos();

function createTodo(text, isChecked = false) {
  return {
    id: createTodoId(),
    text,
    isChecked
  };
}

function createTodoId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return `${TODO_ID_PREFIX}${window.crypto.randomUUID()}`;
  }

  return `${TODO_ID_PREFIX}${Date.now()}`;
}

function loadTodos() {
  const savedTodos = localStorage.getItem(STORAGE_KEY);

  if (!savedTodos) {
    return defaultTodos;
  }

  try {
    return JSON.parse(savedTodos);
  } catch (error) {
    console.error('Не вдалося прочитати Local Storage:', error);
    return defaultTodos;
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function newTodo() {
  const todoText = prompt(ADD_TODO_MESSAGE);

  if (!isValidTodoText(todoText)) {
    return;
  }

  todos.push(createTodo(todoText.trim()));
  updateApp();
}

function isValidTodoText(text) {
  return text !== null && text.trim() !== '';
}

function renderTodo(todo) {
  const checkedAttribute = todo.isChecked ? 'checked' : '';
  const textClass = todo.isChecked ? COMPLETED_TEXT_CLASS : ACTIVE_TEXT_CLASS;
  const safeText = escapeHtml(todo.text);

  return `
    <li class="list-group-item">
      <input
        type="checkbox"
        class="form-check-input me-2"
        id="${todo.id}"
        data-action="check"
        data-id="${todo.id}"
        ${checkedAttribute}
      >
      <label for="${todo.id}">
        <span class="${textClass}">${safeText}</span>
      </label>
      <button
        type="button"
        class="btn btn-danger btn-sm float-end"
        data-action="delete"
        data-id="${todo.id}"
      >
        Видалити
      </button>
    </li>
  `;
}

function render(todoItems) {
  if (todoItems.length === 0) {
    todoList.innerHTML = `<li class="list-group-item text-muted">${EMPTY_LIST_TEXT}</li>`;
    return;
  }

  todoList.innerHTML = todoItems.map(renderTodo).join('');
}

function updateCounter() {
  itemCountSpan.textContent = todos.length;
  uncheckedCountSpan.textContent = getUncheckedCount();
}

function getUncheckedCount() {
  return todos.filter(todo => !todo.isChecked).length;
}

function deleteTodo(todoId) {
  todos = todos.filter(todo => todo.id !== todoId);
  updateApp();
}

function checkTodo(todoId) {
  todos = todos.map(todo => {
    if (todo.id !== todoId) {
      return todo;
    }

    return {
      ...todo,
      isChecked: !todo.isChecked
    };
  });

  updateApp();
}

function updateApp() {
  saveTodos();
  render(todos);
  updateCounter();
}

function handleTodoListClick(event) {
  const action = event.target.dataset.action;
  const todoId = event.target.dataset.id;

  if (!action || !todoId) {
    return;
  }

  if (action === 'delete') {
    deleteTodo(todoId);
  }

  if (action === 'check') {
    checkTodo(todoId);
  }
}

function escapeHtml(text) {
  const escapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };

  return text.replace(/[&<>"']/g, symbol => escapeMap[symbol]);
}

todoList.addEventListener('click', handleTodoListClick);

updateApp();

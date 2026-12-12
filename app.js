'use strict';

const storageKey = 'todo-list:v1';
const form = document.querySelector('form');
const input = document.querySelector('#task');
const error = document.querySelector('#error');
const warning = document.querySelector('#warning');
const list = document.querySelector('ul');
const template = document.querySelector('#row');
const empty = document.querySelector('#empty');
const progress = document.querySelector('#progress');
const count = document.querySelector('#count');
const bar = document.querySelector('#bar');
const announcer = document.querySelector('#announcer');

function readTasks() {
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    warning.textContent = 'Хранилище браузера недоступно. Список работает только в этой вкладке.';
    return [];
  }
  if (saved === null) return [];

  try {
    const data = JSON.parse(saved);
    if (!Array.isArray(data)) throw new TypeError();
    const valid = data.filter(task =>
      typeof task?.text === 'string' && task.text.trim() && typeof task.done === 'boolean'
    );
    if (valid.length !== data.length) {
      warning.textContent = 'Часть задач повреждена. Загружены только корректные записи.';
    }
    return valid;
  } catch {
    warning.textContent = 'Не удалось прочитать список. При добавлении задачи он будет создан заново.';
    return [];
  }
}

const tasks = readTasks();

function updateSummary() {
  const done = tasks.filter(task => task.done).length;
  empty.hidden = tasks.length > 0;
  progress.hidden = tasks.length === 0;
  count.textContent = `Выполнено ${done} из ${tasks.length}`;
  bar.style.width = tasks.length ? `${done / tasks.length * 100}%` : '0%';
}

function saveChanges(message) {
  updateSummary();
  announcer.textContent = message + ' ' + count.textContent;
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.textContent = '';
  } catch {
    warning.textContent = 'Не удалось сохранить изменения. После перезагрузки они могут пропасть.';
  }
}

function appendTask(task) {
  const row = template.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector('input');
  const remove = row.querySelector('button');
  row.querySelector('span').textContent = task.text;
  checkbox.checked = task.done;
  remove.setAttribute('aria-label', `Удалить задачу «${task.text}»`);

  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveChanges('');
  });

  remove.addEventListener('click', () => {
    const neighbor = row.nextElementSibling || row.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    row.remove();
    saveChanges(tasks.length ? 'Задача удалена.' : 'Задача удалена. Список пуст.');
    (neighbor?.querySelector('input') || input).focus();
  });

  list.append(row);
}

function clearError() {
  error.textContent = '';
  input.removeAttribute('aria-invalid');
}

input.addEventListener('input', clearError);
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    error.textContent = 'Введите текст задачи';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  clearError();
  const task = { text, done: false };
  tasks.push(task);
  appendTask(task);
  saveChanges('Задача добавлена.');
  input.value = '';
  input.focus();
});

tasks.forEach(appendTask);
updateSummary();

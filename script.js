// ── State ──
let tasks       = JSON.parse(localStorage.getItem('tasks') || '[]');
let activeFilter= 'all';
let searchQuery = '';
 
// ── DOM refs ──
const taskInput    = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const priorityInput= document.getElementById('priorityInput');
const addBtn       = document.getElementById('addBtn');
const taskList     = document.getElementById('taskList');
const emptyMsg     = document.getElementById('emptyMsg');
const searchInput  = document.getElementById('searchInput');
const doneCount    = document.getElementById('doneCount');
const totalCount   = document.getElementById('totalCount');
const progressFill = document.getElementById('progressFill');
const clearBtn     = document.getElementById('clearCompleted');
 
// ── Save ──
function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}
 
// ── Generate ID ──
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
 
// ── Add Task ──
function addTask() {
  const text = taskInput.value.trim();
  if (!text) { taskInput.focus(); return; }
 
  const task = {
    id:       uid(),
    text,
    done:     false,
    priority: priorityInput.value,
    due:      dueDateInput.value,
    created:  Date.now()
  };
 
  tasks.unshift(task);
  save();
  render();
 
  taskInput.value    = '';
  dueDateInput.value = '';
  priorityInput.value= 'none';
  taskInput.focus();
}
 
// ── Toggle Done ──
function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}
 
// ── Delete Task ──
function deleteTask(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }, 200);
  }
}
 
// ── Clear Completed ──
clearBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});
 
// ── Filter Logic ──
function getFiltered() {
  return tasks.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || t.text.toLowerCase().includes(q);
    let matchFilter = true;
    if (activeFilter === 'active')    matchFilter = !t.done;
    if (activeFilter === 'completed') matchFilter = t.done;
    if (activeFilter === 'high')      matchFilter = t.priority === 'high';
    if (activeFilter === 'medium')    matchFilter = t.priority === 'medium';
    if (activeFilter === 'low')       matchFilter = t.priority === 'low';
    return matchSearch && matchFilter;
  });
}
 
// ── Format Date ──
function formatDate(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}
 
function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date(); today.setHours(0,0,0,0);
  const due   = new Date(dateStr);
  return due < today;
}
 
// ── Render ──
function render() {
  const filtered = getFiltered();
  const done     = tasks.filter(t => t.done).length;
 
  // Stats
  doneCount.textContent  = done;
  totalCount.textContent = tasks.length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  progressFill.style.width = pct + '%';
 
  // Empty state
  emptyMsg.style.display = filtered.length ? 'none' : 'block';
 
  // Remove old items (keep emptyMsg)
  Array.from(taskList.children).forEach(c => {
    if (c !== emptyMsg) c.remove();
  });
 
  // Render tasks
  filtered.forEach(task => {
    const item = document.createElement('div');
    item.className = [
      'task-item',
      task.done ? 'completed' : '',
      task.priority !== 'none' ? `priority-${task.priority}` : ''
    ].join(' ').trim();
    item.dataset.id = task.id;
 
    // Checkbox
    const cb = document.createElement('div');
    cb.className = 'checkbox' + (task.done ? ' checked' : '');
    cb.addEventListener('click', () => toggleDone(task.id));
 
    // Body
    const body = document.createElement('div');
    body.className = 'task-body';
 
    const textEl = document.createElement('div');
    textEl.className = 'task-text';
    textEl.textContent = task.text;
 
    const meta = document.createElement('div');
    meta.className = 'task-meta';
 
    if (task.priority && task.priority !== 'none') {
      const badge = document.createElement('span');
      badge.className = `badge badge-${task.priority}`;
      badge.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
      meta.appendChild(badge);
    }
 
    if (task.due) {
      const due = document.createElement('span');
      due.className = 'due-date' + (isOverdue(task.due) && !task.done ? ' overdue' : '');
      due.textContent = (isOverdue(task.due) && !task.done ? '⚠ ' : '📅 ') + formatDate(task.due);
      meta.appendChild(due);
    }
 
    body.appendChild(textEl);
    if (meta.children.length) body.appendChild(meta);
 
    // Delete
    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = '×';
    del.title = 'Delete task';
    del.addEventListener('click', () => deleteTask(task.id));
 
    item.appendChild(cb);
    item.appendChild(body);
    item.appendChild(del);
    taskList.appendChild(item);
  });
}
 
// ── Event Listeners ──
addBtn.addEventListener('click', addTask);
 
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});
 
searchInput.addEventListener('input', e => {
  searchQuery = e.target.value;
  render();
});
 
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.dataset.filter;
    render();
  });
});
 
// ── Init ──
render();

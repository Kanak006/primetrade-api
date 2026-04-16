/* ── Config ──────────────────────────────────────────────────── */
const API_BASE = 'http://localhost:5000/api/v1';

/* ── State ───────────────────────────────────────────────────── */
let currentUser = null;
let token = localStorage.getItem('pt_token') || null;
let editingTaskId = null;
let currentPage = 1;

/* ── Init ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (token) {
    fetchMe();
  } else {
    showScreen('auth-screen');
  }
});

/* ══════════════════════════════════════════════════════════════
   AUTH
═══════════════════════════════════════════════════════════════ */
function switchTab(tab) {
  document.getElementById('login-form')
      .classList.toggle('hidden', tab !== 'login');
  document.getElementById('register-form')
      .classList.toggle('hidden', tab !== 'register');
  document.getElementById('tab-login')
      .classList.toggle('active', tab === 'login');
  document.getElementById('tab-register')
      .classList.toggle('active', tab === 'register');
  hideMessage('auth-message');
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  setLoading(btn, true);
  hideMessage('auth-message');

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const data =
        await apiFetch('/auth/login', 'POST', {email, password}, false);
    token = data.data.token;
    currentUser = data.data.user;
    localStorage.setItem('pt_token', token);
    enterDashboard();
  } catch (err) {
    showMessage('auth-message', err.message, 'error');
  } finally {
    setLoading(btn, false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('register-btn');
  setLoading(btn, true);
  hideMessage('auth-message');

  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;

  try {
    const data = await apiFetch(
        '/auth/register', 'POST', {name, email, password, role}, false);
    token = data.data.token;
    currentUser = data.data.user;
    localStorage.setItem('pt_token', token);
    enterDashboard();
  } catch (err) {
    showMessage('auth-message', err.message, 'error');
  } finally {
    setLoading(btn, false);
  }
}

async function fetchMe() {
  try {
    const data = await apiFetch('/auth/me', 'GET');
    currentUser = data.data.user;
    enterDashboard();
  } catch {
    logout();
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('pt_token');
  showScreen('auth-screen');
}

/* ══════════════════════════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════════════════════════ */
function enterDashboard() {
  showScreen('dashboard-screen');
  populateUserUI();
  loadTasks();
}

function populateUserUI() {
  const initials =
      currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(
          0, 2);
  document.getElementById('user-avatar').textContent = initials;
  document.getElementById('sidebar-username').textContent =
      currentUser.name.split(' ')[0];

  const roleBadge = document.getElementById('sidebar-role');
  roleBadge.textContent = currentUser.role;
  roleBadge.className = `role-badge badge-${currentUser.role}`;

  // Show admin nav if admin
  if (currentUser.role === 'admin') {
    document.querySelectorAll('.admin-only')
        .forEach(el => el.classList.remove('hidden'));
  }
}

function showPanel(name) {
  document.querySelectorAll('.panel').forEach(
      p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item')
      .forEach(n => n.classList.remove('active'));
  document.getElementById(`panel-${name}`).classList.add('active');
  event.currentTarget.classList.add('active');

  if (name === 'profile') populateProfile();
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(
      s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* ══════════════════════════════════════════════════════════════
   PROFILE
═══════════════════════════════════════════════════════════════ */
function populateProfile() {
  const initials =
      currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(
          0, 2);
  document.getElementById('profile-avatar').textContent = initials;
  document.getElementById('profile-name').textContent = currentUser.name;
  document.getElementById('profile-email').textContent = currentUser.email;
  const roleEl = document.getElementById('profile-role');
  roleEl.textContent = currentUser.role;
  roleEl.className = `role-badge badge-${currentUser.role}`;
  document.getElementById('profile-since').textContent =
      new Date(currentUser.createdAt)
          .toLocaleDateString(
              'en-IN', {year: 'numeric', month: 'long', day: 'numeric'});
  document.getElementById('jwt-display').textContent = token;
}

/* ══════════════════════════════════════════════════════════════
   TASKS — LIST
═══════════════════════════════════════════════════════════════ */
async function loadTasks(page = 1) {
  currentPage = page;
  const status = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;

  const grid = document.getElementById('tasks-grid');
  grid.innerHTML = '<div class="loading-state">Loading tasks…</div>';

  try {
    const params = new URLSearchParams({page, limit: 9});
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);

    const data = await apiFetch(`/tasks?${params}`, 'GET');
    renderTasks(data.tasks, data.pagination);
  } catch (err) {
    grid.innerHTML = `<div class="loading-state" style="color:var(--danger)">${
        err.message}</div>`;
  }
}

function renderTasks(tasks, pagination) {
  const grid = document.getElementById('tasks-grid');
  document.getElementById('task-count-label').textContent =
      `${pagination.total} task${pagination.total !== 1 ? 's' : ''}`;

  if (tasks.length === 0) {
    grid.innerHTML =
        `<div class="empty-state"><div class="empty-icon">◈</div><p>No tasks found. Create your first one!</p></div>`;
    document.getElementById('pagination').innerHTML = '';
    return;
  }

  grid.innerHTML =
      tasks
          .map(
              task => `
    <div class="task-card priority-${task.priority}">
      <div class="task-top">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-actions">
          <button class="task-btn" onclick="openEditModal('${task._id}', ${
                  JSON.stringify(task).replace(/"/g, '&quot;')})">✎</button>
          <button class="task-btn delete" onclick="deleteTask('${
                  task._id}')">✕</button>
        </div>
      </div>
      ${
                  task.description ? `<div class="task-desc">${
                                         escapeHtml(task.description)}</div>` :
                                     ''}
      <div class="task-meta">
        <span class="badge badge-${task.status}">${task.status}</span>
        <span class="badge badge-${task.priority}">${task.priority}</span>
        ${
                  task.dueDate ?
                      `<span class="task-due">📅 ${
                          new Date(task.dueDate).toLocaleDateString()}</span>` :
                      ''}
        ${
                  currentUser.role === 'admin' && task.owner ?
                      `<span class="badge badge-user" style="margin-left:auto">${
                          task.owner.name || 'Unknown'}</span>` :
                      ''}
      </div>
    </div>
  `).join('');

  renderPagination(pagination);
}

function renderPagination({page, pages}) {
  const el = document.getElementById('pagination');
  if (pages <= 1) {
    el.innerHTML = '';
    return;
  }

  let html = '';
  if (page > 1)
    html += `<button class="page-btn" onclick="loadTasks(${
        page - 1})">← Prev</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${
        i === page ? 'active' : ''}" onclick="loadTasks(${i})">${i}</button>`;
  }
  if (page < pages)
    html += `<button class="page-btn" onclick="loadTasks(${
        page + 1})">Next →</button>`;
  el.innerHTML = html;
}

/* ══════════════════════════════════════════════════════════════
   TASKS — MODAL (CREATE / EDIT)
═══════════════════════════════════════════════════════════════ */
function openTaskModal() {
  editingTaskId = null;
  document.getElementById('modal-title').textContent = 'New Task';
  document.getElementById('modal-submit-btn')
      .querySelector('span')
      .textContent = 'Create Task';
  document.getElementById('task-title').value = '';
  document.getElementById('task-description').value = '';
  document.getElementById('task-status').value = 'todo';
  document.getElementById('task-priority').value = 'medium';
  document.getElementById('task-due').value = '';
  hideMessage('modal-message');
  document.getElementById('task-modal').classList.remove('hidden');
}

function openEditModal(id, task) {
  editingTaskId = id;
  document.getElementById('modal-title').textContent = 'Edit Task';
  document.getElementById('modal-submit-btn')
      .querySelector('span')
      .textContent = 'Update Task';
  document.getElementById('task-title').value = task.title || '';
  document.getElementById('task-description').value = task.description || '';
  document.getElementById('task-status').value = task.status || 'todo';
  document.getElementById('task-priority').value = task.priority || 'medium';
  document.getElementById('task-due').value =
      task.dueDate ? task.dueDate.slice(0, 10) : '';
  hideMessage('modal-message');
  document.getElementById('task-modal').classList.remove('hidden');
}

function closeTaskModal() {
  document.getElementById('task-modal').classList.add('hidden');
  editingTaskId = null;
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('task-modal')) closeTaskModal();
}

async function handleTaskSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('modal-submit-btn');
  setLoading(btn, true);
  hideMessage('modal-message');

  const body = {
    title: document.getElementById('task-title').value,
    description: document.getElementById('task-description').value,
    status: document.getElementById('task-status').value,
    priority: document.getElementById('task-priority').value,
  };
  const due = document.getElementById('task-due').value;
  if (due) body.dueDate = due;

  try {
    if (editingTaskId) {
      await apiFetch(`/tasks/${editingTaskId}`, 'PATCH', body);
      showToast('Task updated!', 'success');
    } else {
      await apiFetch('/tasks', 'POST', body);
      showToast('Task created!', 'success');
    }
    closeTaskModal();
    loadTasks(currentPage);
  } catch (err) {
    showMessage('modal-message', err.message, 'error');
  } finally {
    setLoading(btn, false);
  }
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await apiFetch(`/tasks/${id}`, 'DELETE');
    showToast('Task deleted', 'success');
    loadTasks(currentPage);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ══════════════════════════════════════════════════════════════
   ADMIN
═══════════════════════════════════════════════════════════════ */
async function loadAdminUsers() {
  const el = document.getElementById('admin-users-table');
  el.innerHTML = '<div class="loading-state">Loading users…</div>';
  try {
    const data = await apiFetch('/auth/users', 'GET');
    const users = data.data.users;
    el.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          ${
        users
            .map(
                (u, i) => `
            <tr>
              <td style="color:var(--text-muted);font-family:var(--font-mono)">${
                    i + 1}</td>
              <td><strong>${escapeHtml(u.name)}</strong></td>
              <td style="font-family:var(--font-mono);font-size:13px">${
                    escapeHtml(u.email)}</td>
              <td><span class="badge badge-${u.role}">${u.role}</span></td>
              <td style="font-size:13px;color:var(--text-muted)">${
                    new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    el.innerHTML = `<div class="loading-state" style="color:var(--danger)">${
        err.message}</div>`;
  }
}

/* ══════════════════════════════════════════════════════════════
   API HELPER
═══════════════════════════════════════════════════════════════ */
async function apiFetch(path, method = 'GET', body = null, auth = true) {
  const headers = {'Content-Type': 'application/json'};
  if (auth && token) headers['Authorization'] = `Bearer ${token}`;

  const options = {method, headers};
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();

  if (!res.ok) {
    const msg = data.errors ? data.errors.map(e => e.message).join(', ') :
                              data.message || 'Something went wrong';
    const err = new Error(msg);
    err.statusCode = res.status;
    throw err;
  }
  return data;
}

/* ══════════════════════════════════════════════════════════════
   UI HELPERS
═══════════════════════════════════════════════════════════════ */
function showMessage(id, msg, type) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = `message ${type}`;
  el.classList.remove('hidden');
}

function hideMessage(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('hidden');
    el.textContent = '';
  }
}

let toastTimer;
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function setLoading(btn, loading) {
  btn.disabled = loading;
  if (loading) {
    btn._orig = btn.innerHTML;
    btn.innerHTML = '<span>Loading…</span>';
  } else {
    btn.innerHTML = btn._orig || btn.innerHTML;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
}
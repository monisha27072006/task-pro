class SmartTaskApp {
    constructor() {
        this.currentUser = null;
        this.theme = localStorage.getItem('theme') || 'light';
        this.quotes = ["The secret of getting ahead is getting started.", "Don't watch the clock; do what it does. Keep going.", "Success is the sum of small efforts repeated day in and day out.", "Focus on being productive instead of busy."];
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        this.setupTheme();
        this.setupMotivationalQuote();
        this.initializeMockData();
    }

    checkAuth() {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        if (!token || !userData) { window.location.href = 'login.html'; return; }
        try { this.currentUser = JSON.parse(userData); this.updateUserInterface(); } catch (e) { this.logout(); }
    }

    setupEventListeners() {
        const themeToggle = document.getElementById('themeToggle');
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        if (themeToggle) { themeToggle.checked = this.theme === 'dark'; themeToggle.addEventListener('change', (e) => this.toggleTheme(e.target.checked)); }
        if (themeToggleBtn) { themeToggleBtn.addEventListener('click', () => { const isDark = document.documentElement.getAttribute('data-theme') === 'dark'; this.toggleTheme(!isDark); if (themeToggle) themeToggle.checked = !isDark; }); }
        document.querySelectorAll('.menu-item').forEach(item => { item.addEventListener('click', (e) => { e.preventDefault(); const page = item.dataset.page; if (page) this.navigateTo(page); }); });
        const profileBtn = document.getElementById('profileBtn');
        const profileDropdown = document.getElementById('profileDropdown');
        if (profileBtn && profileDropdown) { profileBtn.addEventListener('click', (e) => { e.stopPropagation(); profileDropdown.classList.toggle('show'); }); document.addEventListener('click', () => profileDropdown.classList.remove('show')); }
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => { e.preventDefault(); this.logout(); });
        document.getElementById('addTaskBtn')?.addEventListener('click', () => this.openTaskModal());
        document.getElementById('quickAddTaskBtn')?.addEventListener('click', () => this.openTaskModal());
        document.getElementById('tasksAddBtn')?.addEventListener('click', () => this.openTaskModal());
        const taskForm = document.getElementById('taskForm');
        if (taskForm) { taskForm.addEventListener('submit', (e) => { e.preventDefault(); this.saveTask(); }); }
        document.getElementById('cancelTask')?.addEventListener('click', () => { document.getElementById('taskModal').classList.remove('show'); });
        document.querySelector('.modal .close')?.addEventListener('click', () => { document.getElementById('taskModal').classList.remove('show'); });
    }

    setupTheme() { document.documentElement.setAttribute('data-theme', this.theme); }
    toggleTheme(isDark) { this.theme = isDark ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', this.theme); localStorage.setItem('theme', this.theme); this.showToast(`Theme: ${this.theme}`, 'info'); }
    setupMotivationalQuote() { const el = document.getElementById('motivationalQuote'); if (el) el.textContent = `"${this.quotes[Math.floor(Math.random() * this.quotes.length)]}"`; }

    navigateTo(page) {
        document.querySelectorAll('.menu-item').forEach(item => { item.classList.remove('active'); if (item.dataset.page === page) item.classList.add('active'); });
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}-page`)?.classList.add('active');
        if (page === 'dashboard') this.loadDashboardData();
        if (page === 'tasks' && typeof taskManager !== 'undefined') taskManager.renderTasks();
        if (page === 'calendar' && typeof calendarManager !== 'undefined') calendarManager.refresh();
        if (page === 'analytics' && typeof chartManager !== 'undefined') { chartManager.refreshAllCharts(); chartManager.updateAnalyticsMetrics(); }
        if (page === 'focus' && typeof timer !== 'undefined') timer.updateStats();
    }

    updateUserInterface() {
        if (!this.currentUser) return;
        const firstName = this.currentUser.firstName || this.currentUser.username || 'User';
        const initial = firstName.charAt(0).toUpperCase();
        ['userName', 'sidebarUsername', 'navbarUsername'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = firstName; });
        ['sidebarAvatar', 'navbarAvatar'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = initial; });
        const hour = new Date().getHours();
        let greeting = 'Good ' + (hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening');
        const welcomeMsg = document.getElementById('welcomeMessage');
        if (welcomeMsg) welcomeMsg.innerHTML = `${greeting}, <span id="userName">${firstName}</span>! 👋`;
        const level = this.currentUser.level || 1;
        const points = this.currentUser.points || 0;
        document.getElementById('levelDisplay').textContent = `Level ${level}`;
        document.getElementById('currentLevel').textContent = level;
        document.getElementById('productivityScore').textContent = points;
        document.getElementById('nextLevelPoints').textContent = `${(level * 100) + 100} pts`;
    }

    loadDashboardData() {
        this.updateAnalyticsCards();
        this.loadRecentTasks();
        if (typeof chartManager !== 'undefined') chartManager.refreshAllCharts();
    }

    updateAnalyticsCards() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const pending = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length;
        const overdue = tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) < new Date()).length;
        this.animateNumber('totalTasks', total);
        this.animateNumber('completedTasks', completed);
        this.animateNumber('pendingTasks', pending);
        this.animateNumber('overdueTasks', overdue);
    }

    animateNumber(id, value) {
        const el = document.getElementById(id);
        if (!el) return;
        const current = parseInt(el.textContent) || 0;
        const duration = 600, steps = 30, increment = (value - current) / steps;
        let step = 0;
        const animation = setInterval(() => { step++; el.textContent = Math.round(current + (increment * step)); if (step >= steps) { el.textContent = value; clearInterval(animation); } }, duration / steps);
    }

    loadRecentTasks() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const recentTasks = tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
        const container = document.getElementById('recentTasksList');
        if (!container) return;
        if (recentTasks.length === 0) { container.innerHTML = `<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No tasks yet. Create your first task!</p></div>`; return; }
        container.innerHTML = recentTasks.map(task => this.createTaskHTML(task)).join('');
        container.querySelectorAll('.task-checkbox').forEach(cb => { cb.addEventListener('change', (e) => { this.toggleTaskStatus(e.target.dataset.id, e.target.checked); }); });
        container.querySelectorAll('.edit-task').forEach(btn => { btn.addEventListener('click', () => { const task = JSON.parse(localStorage.getItem('tasks') || '[]').find(t => t.id === btn.dataset.id); if (task) this.openTaskModal(task); }); });
        container.querySelectorAll('.delete-task').forEach(btn => { btn.addEventListener('click', () => { if (confirm('Delete this task?')) { const tasks = JSON.parse(localStorage.getItem('tasks') || '[]').filter(t => t.id !== btn.dataset.id); localStorage.setItem('tasks', JSON.stringify(tasks)); this.loadDashboardData(); this.showToast('Task deleted', 'info'); } }); });
    }

    createTaskHTML(task) {
        const isOverdue = task.status !== 'completed' && new Date(task.dueDate) < new Date();
        const dueDate = new Date(task.dueDate);
        const diffDays = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
        let dateText = diffDays < 0 ? 'Overdue' : diffDays === 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;
        return `<div class="task-item ${task.status} ${isOverdue ? 'overdue' : ''}"><input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.status === 'completed' ? 'checked' : ''}><div class="task-content"><div class="task-title ${task.status === 'completed' ? 'completed' : ''}">${this.escapeHtml(task.title)}</div><div class="task-meta"><span class="task-priority ${task.priority}">${task.priority}</span><span><i class="far fa-calendar"></i> ${dateText}</span>${task.category ? `<span><i class="far fa-folder"></i> ${task.category}</span>` : ''}</div></div><div class="task-actions"><button class="edit-task" data-id="${task.id}"><i class="fas fa-edit"></i></button><button class="delete-task" data-id="${task.id}"><i class="fas fa-trash"></i></button></div></div>`;
    }

    openTaskModal(task = null) {
        const modal = document.getElementById('taskModal');
        const form = document.getElementById('taskForm');
        const title = document.getElementById('modalTitle');
        if (!modal || !form) return;
        if (task) { title.textContent = 'Edit Task'; this.populateTaskForm(task); }
        else { title.textContent = 'Create New Task'; form.reset(); document.getElementById('taskId').value = ''; document.getElementById('taskStatus').value = 'pending'; document.getElementById('taskPriority').value = 'medium'; const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(23, 59); document.getElementById('taskDueDate').value = tomorrow.toISOString().slice(0, 16); }
        modal.classList.add('show');
    }

    populateTaskForm(task) {
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title || '';
        document.getElementById('taskDescription').value = task.description || '';
        document.getElementById('taskPriority').value = task.priority || 'medium';
        document.getElementById('taskStatus').value = task.status || 'pending';
        document.getElementById('taskCategory').value = task.category || 'work';
        if (task.dueDate) document.getElementById('taskDueDate').value = new Date(task.dueDate).toISOString().slice(0, 16);
    }

    saveTask() {
        const taskId = document.getElementById('taskId').value;
        const taskData = { id: taskId || this.generateId(), title: document.getElementById('taskTitle').value.trim(), description: document.getElementById('taskDescription').value.trim(), priority: document.getElementById('taskPriority').value, status: document.getElementById('taskStatus').value, category: document.getElementById('taskCategory').value, dueDate: document.getElementById('taskDueDate').value, updatedAt: new Date().toISOString() };
        let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        if (taskId) { const index = tasks.findIndex(t => t.id === taskId); if (index !== -1) { taskData.createdAt = tasks[index].createdAt; tasks[index] = taskData; } }
        else { taskData.createdAt = new Date().toISOString(); tasks.push(taskData); }
        localStorage.setItem('tasks', JSON.stringify(tasks));
        document.getElementById('taskModal').classList.remove('show');
        this.showToast(taskId ? 'Task updated!' : 'Task created!', 'success');
        this.loadDashboardData();
        if (typeof taskManager !== 'undefined') taskManager.renderTasks();
        if (typeof calendarManager !== 'undefined') calendarManager.refresh();
    }

    toggleTaskStatus(taskId, completed) {
        let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const task = tasks.find(t => t.id === taskId);
        if (task) { task.status = completed ? 'completed' : 'pending'; task.updatedAt = new Date().toISOString(); if (completed) { task.completedAt = new Date().toISOString(); this.addPoints(10); } localStorage.setItem('tasks', JSON.stringify(tasks)); this.loadDashboardData(); this.showToast(completed ? 'Task completed! +10 points' : 'Task pending', 'success'); }
    }

    addPoints(points) { if (!this.currentUser) return; this.currentUser.points = (this.currentUser.points || 0) + points; this.currentUser.level = Math.floor(this.currentUser.points / 100) + 1; localStorage.setItem('userData', JSON.stringify(this.currentUser)); this.updateUserInterface(); }

    initializeMockData() {
        if (!localStorage.getItem('tasks')) {
            const mockTasks = [
                { id: this.generateId(), title: 'Complete project report', description: 'Finish Q2 report', priority: 'high', status: 'pending', category: 'work', dueDate: new Date(Date.now() + 86400000).toISOString(), createdAt: new Date().toISOString() },
                { id: this.generateId(), title: 'Review pull requests', priority: 'medium', status: 'in-progress', category: 'work', dueDate: new Date(Date.now() + 172800000).toISOString(), createdAt: new Date().toISOString() },
                { id: this.generateId(), title: 'Update documentation', priority: 'low', status: 'completed', category: 'work', dueDate: new Date().toISOString(), createdAt: new Date().toISOString(), completedAt: new Date().toISOString() }
            ];
            localStorage.setItem('tasks', JSON.stringify(mockTasks));
        }
    }

    generateId() { return Date.now().toString(36) + Math.random().toString(36).substr(2); }
    escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle"></i><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => { toast.style.animation = 'fadeOut 0.3s ease forwards'; setTimeout(() => toast.remove(), 300); }, 3000);
    }

    logout() { localStorage.removeItem('authToken'); localStorage.removeItem('userData'); window.location.href = 'login.html'; }
}

document.addEventListener('DOMContentLoaded', () => { window.app = new SmartTaskApp(); });
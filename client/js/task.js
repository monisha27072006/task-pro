class TaskManager {
    constructor() { this.tasks = []; this.currentFilter = 'all'; this.currentPriority = 'all'; this.init(); }
    init() { this.loadTasks(); this.setupEventListeners(); }
    loadTasks() { this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); }
    setupEventListeners() {
        document.querySelectorAll('.filter-btn').forEach(btn => { btn.addEventListener('click', (e) => { this.currentFilter = e.target.dataset.filter; document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); e.target.classList.add('active'); this.renderTasks(); }); });
        document.getElementById('priorityFilter')?.addEventListener('change', (e) => { this.currentPriority = e.target.value; this.renderTasks(); });
    }
    getFilteredTasks() {
        let filtered = [...this.tasks];
        if (this.currentFilter === 'completed') filtered = filtered.filter(t => t.status === 'completed');
        else if (this.currentFilter === 'pending') filtered = filtered.filter(t => t.status !== 'completed');
        else if (this.currentFilter === 'overdue') filtered = filtered.filter(t => t.status !== 'completed' && new Date(t.dueDate) < new Date());
        if (this.currentPriority !== 'all') filtered = filtered.filter(t => t.priority === this.currentPriority);
        return filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    }
    renderTasks() {
        const container = document.getElementById('tasksContainer');
        if (!container) return;
        const filtered = this.getFilteredTasks();
        if (filtered.length === 0) { container.innerHTML = `<div class="empty-state"><i class="fas fa-tasks"></i><p>No tasks found</p></div>`; return; }
        container.innerHTML = filtered.map(t => window.app?.createTaskHTML(t) || '').join('');
        container.querySelectorAll('.task-checkbox').forEach(cb => { cb.addEventListener('change', (e) => { window.app?.toggleTaskStatus(e.target.dataset.id, e.target.checked); }); });
        container.querySelectorAll('.edit-task').forEach(btn => { btn.addEventListener('click', () => { const task = this.tasks.find(t => t.id === btn.dataset.id); if (task) window.app?.openTaskModal(task); }); });
        container.querySelectorAll('.delete-task').forEach(btn => { btn.addEventListener('click', () => { if (confirm('Delete this task?')) { this.tasks = this.tasks.filter(t => t.id !== btn.dataset.id); localStorage.setItem('tasks', JSON.stringify(this.tasks)); this.renderTasks(); window.app?.loadDashboardData(); window.app?.showToast('Task deleted', 'info'); } }); });
    }
}
let taskManager;
document.addEventListener('DOMContentLoaded', () => { taskManager = new TaskManager(); window.taskManager = taskManager; });
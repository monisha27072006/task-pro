class CalendarManager {
    constructor() { this.currentDate = new Date(); this.tasks = []; this.init(); }
    init() { this.loadTasks(); this.setupEventListeners(); this.renderCalendar(); this.renderUpcomingTasks(); }
    loadTasks() { this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); }
    setupEventListeners() {
        document.getElementById('prevMonthBtn')?.addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() - 1); this.renderCalendar(); });
        document.getElementById('nextMonthBtn')?.addEventListener('click', () => { this.currentDate.setMonth(this.currentDate.getMonth() + 1); this.renderCalendar(); });
        document.getElementById('todayBtn')?.addEventListener('click', () => { this.currentDate = new Date(); this.renderCalendar(); });
    }
    renderCalendar() {
        const container = document.getElementById('calendarView');
        if (!container) return;
        const year = this.currentDate.getFullYear(), month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1), lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay(), totalDays = lastDay.getDate();
        document.getElementById('currentMonthDisplay').textContent = `${this.currentDate.toLocaleString('default', { month: 'long' })} ${year}`;
        let html = `<div class="calendar-weekdays">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<div class="calendar-weekday">${d}</div>`).join('')}</div><div class="calendar-days">`;
        const prevMonth = new Date(year, month, 0);
        for (let i = startDay - 1; i >= 0; i--) { const day = prevMonth.getDate() - i; html += this.renderDayCell(day, true, new Date(year, month - 1, day)); }
        for (let day = 1; day <= totalDays; day++) { html += this.renderDayCell(day, false, new Date(year, month, day)); }
        const remainingDays = 42 - (startDay + totalDays);
        for (let day = 1; day <= remainingDays; day++) { html += this.renderDayCell(day, true, new Date(year, month + 1, day)); }
        html += '</div>'; container.innerHTML = html;
        this.attachDayClickEvents();
    }
    renderDayCell(day, isOtherMonth, date) {
        const today = new Date(); const isToday = date.toDateString() === today.toDateString();
        const dayTasks = this.tasks.filter(t => new Date(t.dueDate).toDateString() === date.toDateString());
        let tasksHtml = '';
        if (dayTasks.length > 0) {
            const displayTasks = dayTasks.slice(0, 3);
            tasksHtml = displayTasks.map(t => { const overdue = t.status !== 'completed' && new Date(t.dueDate) < new Date(); return `<div class="day-task ${t.status === 'completed' ? 'completed' : (overdue ? 'overdue' : 'pending')}">• ${t.title.substring(0, 12)}${t.title.length > 12 ? '...' : ''}</div>`; }).join('');
            if (dayTasks.length > 3) tasksHtml += `<div class="more-tasks">+${dayTasks.length - 3} more</div>`;
        }
        return `<div class="calendar-day-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}" data-date="${date.toISOString()}"><div class="day-number">${day}</div><div class="day-tasks">${tasksHtml}</div></div>`;
    }
    attachDayClickEvents() {
        document.querySelectorAll('.calendar-day-cell').forEach(cell => { cell.addEventListener('click', () => { const date = new Date(cell.dataset.date); const tasks = this.tasks.filter(t => new Date(t.dueDate).toDateString() === date.toDateString()); if (tasks.length > 0) { alert(tasks.map(t => `${t.status === 'completed' ? '✅' : '⏳'} ${t.title} (${t.priority})`).join('\n')); } }); cell.addEventListener('dblclick', () => { const date = new Date(cell.dataset.date); if (window.app) window.app.openTaskModal({ dueDate: date.toISOString() }); }); });
    }
    renderUpcomingTasks() {
        const container = document.getElementById('upcomingTasksList');
        if (!container) return;
        const now = new Date();
        const upcoming = this.tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) > now).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);
        if (upcoming.length === 0) { container.innerHTML = `<div class="empty-state"><i class="fas fa-calendar-check"></i><p>No upcoming tasks</p></div>`; return; }
        container.innerHTML = upcoming.map(t => { const due = new Date(t.dueDate); const days = Math.ceil((due - now) / (86400000)); return `<div class="upcoming-task-item"><div class="upcoming-task-date"><div class="upcoming-date-day">${due.getDate()}</div><div class="upcoming-date-month">${due.toLocaleString('default', { month: 'short' })}</div></div><div class="upcoming-task-info"><div class="upcoming-task-title">${t.title}</div><div class="upcoming-task-meta"><span class="upcoming-task-priority ${t.priority}">${t.priority}</span><span><i class="far fa-clock"></i> ${days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</span></div></div></div>`; }).join('');
    }
    refresh() { this.loadTasks(); this.renderCalendar(); this.renderUpcomingTasks(); }
}
let calendarManager;
document.addEventListener('DOMContentLoaded', () => { calendarManager = new CalendarManager(); window.calendarManager = calendarManager; });
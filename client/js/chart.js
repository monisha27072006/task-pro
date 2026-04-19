class ChartManager {
    constructor() { this.charts = {}; this.init(); }
    init() { this.createCharts(); }
    createCharts() {
        this.createPieChart(); this.createBarChart(); this.createGaugeChart(); this.createTaskDistributionChart(); this.createPriorityChart(); this.createProductivityTrendChart(); this.createCategoryChart();
    }
    createPieChart() {
        const ctx = document.getElementById('pieChart')?.getContext('2d'); if (!ctx) return;
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        this.charts.pie = new Chart(ctx, { type: 'doughnut', data: { labels: ['Completed', 'Pending', 'In Progress'], datasets: [{ data: [tasks.filter(t => t.status === 'completed').length, tasks.filter(t => t.status === 'pending').length, tasks.filter(t => t.status === 'in-progress').length], backgroundColor: ['#10b981', '#f59e0b', '#3b82f6'], borderWidth: 0, borderRadius: 8 }] }, options: { cutout: '65%', plugins: { legend: { position: 'bottom' } } } });
    }
    createBarChart() {
        const ctx = document.getElementById('barChart')?.getContext('2d'); if (!ctx) return;
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); const completed = new Array(7).fill(0);
        tasks.filter(t => t.status === 'completed').forEach(t => { const d = new Date(t.completedAt).getDay(); completed[d === 0 ? 6 : d - 1]++; });
        this.charts.bar = new Chart(ctx, { type: 'bar', data: { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets: [{ data: completed, backgroundColor: '#6366f1', borderRadius: 8 }] }, options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } } });
    }
    createGaugeChart() {
        const ctx = document.getElementById('productivityGauge')?.getContext('2d'); if (!ctx) return;
        const user = JSON.parse(localStorage.getItem('userData') || '{}'); const progress = (user.points || 0) % 100;
        this.charts.gauge = new Chart(ctx, { type: 'doughnut', data: { datasets: [{ data: [progress, 100 - progress], backgroundColor: ['#6366f1', '#e2e8f0'], borderWidth: 0 }] }, options: { cutout: '80%', plugins: { tooltip: { enabled: false }, legend: { display: false } } } });
    }
    createTaskDistributionChart() {
        const ctx = document.getElementById('taskDistributionChart')?.getContext('2d'); if (!ctx) return;
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); const cats = {};
        tasks.forEach(t => { const c = t.category || 'Other'; cats[c] = (cats[c] || 0) + 1; });
        this.charts.distribution = new Chart(ctx, { type: 'polarArea', data: { labels: Object.keys(cats), datasets: [{ data: Object.values(cats), backgroundColor: ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'] }] } });
    }
    createPriorityChart() {
        const ctx = document.getElementById('priorityChart')?.getContext('2d'); if (!ctx) return;
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); const p = { high: 0, medium: 0, low: 0 };
        tasks.forEach(t => { if (p[t.priority] !== undefined) p[t.priority]++; });
        this.charts.priority = new Chart(ctx, { type: 'bar', data: { labels: ['High','Medium','Low'], datasets: [{ data: [p.high, p.medium, p.low], backgroundColor: ['#ef4444','#f59e0b','#10b981'] }] }, options: { plugins: { legend: { display: false } } } });
    }
    createProductivityTrendChart() {
        const ctx = document.getElementById('productivityTrendChart')?.getContext('2d'); if (!ctx) return;
        this.charts.trend = new Chart(ctx, { type: 'line', data: { labels: ['Week 1','Week 2','Week 3','Week 4'], datasets: [{ data: [3, 5, 4, 7], borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4 }] }, options: { plugins: { legend: { display: false } } } });
    }
    createCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d'); if (!ctx) return;
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); const cats = {};
        tasks.forEach(t => { const c = t.category || 'Other'; cats[c] = (cats[c] || 0) + 1; });
        this.charts.category = new Chart(ctx, { type: 'doughnut', data: { labels: Object.keys(cats), datasets: [{ data: Object.values(cats), backgroundColor: ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'] }] } });
    }
    updateAnalyticsMetrics() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const total = tasks.length, completed = tasks.filter(t => t.status === 'completed').length;
        document.getElementById('completionRate').textContent = total ? Math.round((completed / total) * 100) + '%' : '0%';
        document.getElementById('avgCompletionTime').textContent = '2h';
        document.getElementById('analyticsProductivityScore').textContent = JSON.parse(localStorage.getItem('userData') || '{}').points || 0;
        document.getElementById('onTimeRate').textContent = completed ? Math.round((tasks.filter(t => t.status === 'completed' && new Date(t.completedAt) <= new Date(t.dueDate)).length / completed) * 100) + '%' : '0%';
        const insights = document.getElementById('insightsContainer');
        if (insights) insights.innerHTML = `<div class="insight-item"><i class="fas fa-lightbulb"></i><p>Keep completing tasks to earn points and level up!</p></div><div class="insight-item"><i class="fas fa-chart-line"></i><p>Use focus mode to stay productive.</p></div>`;
    }
    refreshAllCharts() {
        if (this.charts.pie) { const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); this.charts.pie.data.datasets[0].data = [tasks.filter(t => t.status === 'completed').length, tasks.filter(t => t.status === 'pending').length, tasks.filter(t => t.status === 'in-progress').length]; this.charts.pie.update(); }
        this.createBarChart(); this.createGaugeChart();
        if (this.charts.distribution) { const tasks = JSON.parse(localStorage.getItem('tasks') || '[]'); const cats = {}; tasks.forEach(t => { const c = t.category || 'Other'; cats[c] = (cats[c] || 0) + 1; }); this.charts.distribution.data.labels = Object.keys(cats); this.charts.distribution.data.datasets[0].data = Object.values(cats); this.charts.distribution.update(); }
        this.updateAnalyticsMetrics();
    }
}
let chartManager;
document.addEventListener('DOMContentLoaded', () => { chartManager = new ChartManager(); window.chartManager = chartManager; });
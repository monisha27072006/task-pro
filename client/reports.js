// Reports Module - Professional Report Generator
class ReportGenerator {
    constructor() {
        this.reports = [];
        this.currentReport = null;
        
        this.init();
    }

    init() {
        this.loadReports();
        this.setupEventListeners();
        this.renderReportHistory();
    }

    setupEventListeners() {
        // Generate report button
        document.getElementById('generateReport')?.addEventListener('click', () => {
            this.generateReport();
        });

        // Report type change
        document.getElementById('reportType')?.addEventListener('change', (e) => {
            this.toggleCustomDateRange(e.target.value);
        });

        // Export buttons
        document.getElementById('exportPDF')?.addEventListener('click', () => {
            this.exportToPDF();
        });

        document.getElementById('exportCSV')?.addEventListener('click', () => {
            this.exportToCSV();
        });

        // Print report
        document.getElementById('printReport')?.addEventListener('click', () => {
            this.printReport();
        });

        // Schedule report
        document.getElementById('scheduleReport')?.addEventListener('click', () => {
            this.scheduleReport();
        });
    }

    loadReports() {
        const reportsJson = localStorage.getItem('reports');
        this.reports = reportsJson ? JSON.parse(reportsJson) : [];
    }

    saveReports() {
        localStorage.setItem('reports', JSON.stringify(this.reports));
    }

    toggleCustomDateRange(type) {
        const customRange = document.querySelector('.custom-range');
        if (customRange) {
            customRange.style.display = type === 'custom' ? 'block' : 'none';
        }
    }

    async generateReport() {
        const reportType = document.getElementById('reportType').value;
        const includeSections = this.getSelectedSections();
        
        // Show loading
        this.showLoading('Generating report...');

        try {
            // Gather report data
            const reportData = await this.gatherReportData(reportType);
            
            // Generate report
            const report = {
                id: this.generateReportId(),
                type: reportType,
                title: this.getReportTitle(reportType),
                generatedAt: new Date().toISOString(),
                data: reportData,
                sections: includeSections
            };

            // Save report
            this.reports.unshift(report);
            this.saveReports();
            
            // Generate preview
            this.currentReport = report;
            this.renderReportPreview(report);
            this.renderReportHistory();
            
            this.showToast('Report generated successfully!', 'success');
        } catch (error) {
            console.error('Error generating report:', error);
            this.showToast('Failed to generate report', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async gatherReportData(reportType) {
        const dateRange = this.getDateRange(reportType);
        const tasks = this.getTasksInRange(dateRange);
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const gamificationStats = this.getGamificationStats();
        
        // Calculate statistics
        const stats = this.calculateStatistics(tasks, dateRange);
        
        // Get chart images
        const charts = await this.captureCharts();
        
        return {
            user: {
                name: `${userData.firstName} ${userData.lastName}`,
                email: userData.email,
                username: userData.username,
                avatar: userData.avatar
            },
            dateRange: {
                start: dateRange.start,
                end: dateRange.end
            },
            tasks: {
                total: tasks.length,
                completed: tasks.filter(t => t.status === 'completed').length,
                pending: tasks.filter(t => t.status === 'pending').length,
                inProgress: tasks.filter(t => t.status === 'in-progress').length,
                overdue: tasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) < new Date()).length,
                list: tasks.slice(0, 20) // Limit to 20 tasks for display
            },
            statistics: stats,
            productivity: {
                score: stats.productivityScore,
                level: userData.level || 1,
                points: userData.points || 0,
                streak: userData.streak || 0
            },
            badges: this.getUnlockedBadges(),
            charts: charts,
            focusSessions: this.getFocusSessionStats(dateRange),
            categories: this.getCategoryStats(tasks)
        };
    }

    getDateRange(type) {
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        
        let start = new Date();
        
        switch(type) {
            case 'daily':
                start.setHours(0, 0, 0, 0);
                break;
            case 'weekly':
                start.setDate(end.getDate() - 7);
                break;
            case 'monthly':
                start.setMonth(end.getMonth() - 1);
                break;
            case 'custom':
                start = new Date(document.getElementById('startDate').value);
                const endDate = new Date(document.getElementById('endDate').value);
                endDate.setHours(23, 59, 59, 999);
                return { start, end: endDate };
            default:
                start.setDate(end.getDate() - 7);
        }
        
        return { start, end };
    }

    getReportTitle(type) {
        const titles = {
            daily: 'Daily Productivity Report',
            weekly: 'Weekly Performance Summary',
            monthly: 'Monthly Analytics Report',
            custom: 'Custom Period Report'
        };
        return titles[type] || 'Productivity Report';
    }

    getTasksInRange(dateRange) {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        return tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return taskDate >= dateRange.start && taskDate <= dateRange.end;
        });
    }

    calculateStatistics(tasks, dateRange) {
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const completionRate = total > 0 ? (completed / total) * 100 : 0;
        
        // Calculate average completion time
        const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt);
        let avgCompletionTime = 0;
        
        if (completedTasks.length > 0) {
            const totalTime = completedTasks.reduce((sum, task) => {
                const created = new Date(task.createdAt);
                const completed = new Date(task.completedAt);
                return sum + (completed - created);
            }, 0);
            
            avgCompletionTime = totalTime / completedTasks.length / (1000 * 60 * 60); // Hours
        }
        
        // Calculate on-time completion rate
        const onTimeTasks = completedTasks.filter(task => {
            return new Date(task.completedAt) <= new Date(task.dueDate);
        });
        const onTimeRate = completedTasks.length > 0 ? 
            (onTimeTasks.length / completedTasks.length) * 100 : 0;
        
        // Priority distribution
        const priorityStats = {
            high: tasks.filter(t => t.priority === 'high').length,
            medium: tasks.filter(t => t.priority === 'medium').length,
            low: tasks.filter(t => t.priority === 'low').length
        };
        
        // Daily task distribution
        const dailyDistribution = this.calculateDailyDistribution(tasks, dateRange);
        
        // Productivity score
        const productivityScore = this.calculateProductivityScore(tasks, dateRange);
        
        return {
            completionRate: completionRate.toFixed(1),
            avgCompletionTime: avgCompletionTime.toFixed(1),
            onTimeRate: onTimeRate.toFixed(1),
            priorityStats,
            dailyDistribution,
            productivityScore,
            mostProductiveDay: this.findMostProductiveDay(dailyDistribution),
            totalTasksCompleted: completed
        };
    }

    calculateDailyDistribution(tasks, dateRange) {
        const distribution = {};
        const daysDiff = Math.ceil((dateRange.end - dateRange.start) / (1000 * 60 * 60 * 24));
        
        for (let i = 0; i <= daysDiff; i++) {
            const date = new Date(dateRange.start);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            distribution[dateStr] = 0;
        }
        
        tasks.filter(t => t.status === 'completed').forEach(task => {
            const dateStr = task.completedAt.split('T')[0];
            if (distribution[dateStr] !== undefined) {
                distribution[dateStr]++;
            }
        });
        
        return distribution;
    }

    calculateProductivityScore(tasks, dateRange) {
        let score = 0;
        
        // Base score from completion rate
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        if (total > 0) {
            score += (completed / total) * 50;
        }
        
        // Bonus for on-time completion
        const onTimeTasks = tasks.filter(t => 
            t.status === 'completed' && 
            new Date(t.completedAt) <= new Date(t.dueDate)
        );
        if (completed > 0) {
            score += (onTimeTasks.length / completed) * 30;
        }
        
        // Bonus for high priority tasks
        const highPriorityCompleted = tasks.filter(t => 
            t.status === 'completed' && t.priority === 'high'
        ).length;
        score += Math.min(highPriorityCompleted * 2, 20);
        
        return Math.min(Math.round(score), 100);
    }

    findMostProductiveDay(dailyDistribution) {
        let maxDay = null;
        let maxCount = 0;
        
        Object.entries(dailyDistribution).forEach(([day, count]) => {
            if (count > maxCount) {
                maxCount = count;
                maxDay = day;
            }
        });
        
        return maxDay ? {
            date: maxDay,
            tasksCompleted: maxCount
        } : null;
    }

    getCategoryStats(tasks) {
        const categories = {};
        
        tasks.forEach(task => {
            const category = task.category || 'Uncategorized';
            if (!categories[category]) {
                categories[category] = { total: 0, completed: 0 };
            }
            categories[category].total++;
            if (task.status === 'completed') {
                categories[category].completed++;
            }
        });
        
        return Object.entries(categories).map(([name, stats]) => ({
            name,
            total: stats.total,
            completed: stats.completed,
            completionRate: stats.total > 0 ? 
                ((stats.completed / stats.total) * 100).toFixed(1) : 0
        }));
    }

    getFocusSessionStats(dateRange) {
        const sessions = JSON.parse(localStorage.getItem('focusSessions') || '[]');
        const sessionsInRange = sessions.filter(session => {
            const sessionDate = new Date(session.startTime);
            return sessionDate >= dateRange.start && 
                   sessionDate <= dateRange.end &&
                   session.mode === 'focus' &&
                   session.completed;
        });
        
        const totalMinutes = sessionsInRange.reduce((total, session) => {
            return total + (session.duration || 1500) / 60;
        }, 0);
        
        return {
            totalSessions: sessionsInRange.length,
            totalMinutes: Math.round(totalMinutes),
            averagePerDay: sessionsInRange.length > 0 ? 
                (sessionsInRange.length / 7).toFixed(1) : 0,
            pointsEarned: sessionsInRange.length * 5
        };
    }

    getUnlockedBadges() {
        const badges = JSON.parse(localStorage.getItem('badges') || '[]');
        return badges.filter(b => b.unlocked).map(b => ({
            name: b.name,
            description: b.description,
            icon: b.icon,
            unlockedAt: b.unlockedAt
        }));
    }

    async captureCharts() {
        const charts = {};
        
        // Capture chart images if available
        if (window.chartManager) {
            const chartImages = window.chartManager.getChartDataForReport();
            charts.pie = chartImages.pie;
            charts.bar = chartImages.bar;
            charts.line = chartImages.line;
            charts.distribution = chartImages.distribution;
        }
        
        return charts;
    }

    getSelectedSections() {
        const sections = [];
        const checkboxes = document.querySelectorAll('#reportSections input[type="checkbox"]');
        
        checkboxes.forEach(cb => {
            if (cb.checked) {
                sections.push(cb.value);
            }
        });
        
        return sections;
    }

    renderReportPreview(report) {
        const preview = document.getElementById('reportPreview');
        if (!preview) return;

        const data = report.data;
        
        preview.innerHTML = `
            <div class="report-preview-content">
                <div class="report-header">
                    <div class="company-info">
                        <h2>SmartTask Pro</h2>
                        <p>Professional Productivity Report</p>
                    </div>
                    <div class="report-meta">
                        <h3>${report.title}</h3>
                        <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
                        <p>Period: ${this.formatDate(data.dateRange.start)} - ${this.formatDate(data.dateRange.end)}</p>
                    </div>
                </div>

                <div class="report-user-section">
                    <div class="user-info">
                        <img src="${data.user.avatar || 'assets/images/avatar-placeholder.png'}" 
                             alt="User" class="report-avatar">
                        <div>
                            <h4>${data.user.name}</h4>
                            <p>${data.user.email}</p>
                        </div>
                    </div>
                    <div class="user-stats">
                        <div class="stat-badge">
                            <span class="stat-value">Level ${data.productivity.level}</span>
                            <span class="stat-label">Current Level</span>
                        </div>
                        <div class="stat-badge">
                            <span class="stat-value">${data.productivity.points}</span>
                            <span class="stat-label">Total Points</span>
                        </div>
                        <div class="stat-badge">
                            <span class="stat-value">🔥 ${data.productivity.streak}</span>
                            <span class="stat-label">Day Streak</span>
                        </div>
                    </div>
                </div>

                ${this.renderExecutiveSummary(data)}
                ${this.renderTaskAnalytics(data)}
                ${this.renderProductivityMetrics(data)}
                ${this.renderChartsSection(data)}
                ${this.renderCategoryAnalysis(data)}
                ${this.renderFocusSessions(data)}
                ${this.renderAchievements(data)}
                ${this.renderRecommendations(data)}
            </div>
        `;
    }

    renderExecutiveSummary(data) {
        return `
            <div class="report-section executive-summary">
                <h3><i class="fas fa-chart-pie"></i> Executive Summary</h3>
                <div class="summary-stats">
                    <div class="summary-stat">
                        <div class="stat-number">${data.statistics.completionRate}%</div>
                        <div class="stat-desc">Task Completion Rate</div>
                    </div>
                    <div class="summary-stat">
                        <div class="stat-number">${data.productivity.score}</div>
                        <div class="stat-desc">Productivity Score</div>
                    </div>
                    <div class="summary-stat">
                        <div class="stat-number">${data.tasks.completed}</div>
                        <div class="stat-desc">Tasks Completed</div>
                    </div>
                    <div class="summary-stat">
                        <div class="stat-number">${data.focusSessions.totalMinutes}</div>
                        <div class="stat-desc">Focus Minutes</div>
                    </div>
                </div>
                <p class="summary-text">
                    During this period, you completed ${data.tasks.completed} out of ${data.tasks.total} tasks, 
                    achieving a ${data.statistics.completionRate}% completion rate. 
                    ${this.getPerformanceMessage(data.statistics.completionRate)}
                </p>
            </div>
        `;
    }

    renderTaskAnalytics(data) {
        return `
            <div class="report-section task-analytics">
                <h3><i class="fas fa-tasks"></i> Task Analytics</h3>
                <div class="task-stats-grid">
                    <div class="task-stat total">
                        <span class="stat-label">Total Tasks</span>
                        <span class="stat-value">${data.tasks.total}</span>
                    </div>
                    <div class="task-stat completed">
                        <span class="stat-label">Completed</span>
                        <span class="stat-value">${data.tasks.completed}</span>
                    </div>
                    <div class="task-stat pending">
                        <span class="stat-label">Pending</span>
                        <span class="stat-value">${data.tasks.pending}</span>
                    </div>
                    <div class="task-stat in-progress">
                        <span class="stat-label">In Progress</span>
                        <span class="stat-value">${data.tasks.inProgress}</span>
                    </div>
                    <div class="task-stat overdue">
                        <span class="stat-label">Overdue</span>
                        <span class="stat-value">${data.tasks.overdue}</span>
                    </div>
                </div>
                
                <div class="priority-distribution">
                    <h4>Priority Distribution</h4>
                    <div class="priority-bars">
                        <div class="priority-bar high">
                            <span class="bar-label">High</span>
                            <div class="bar-container">
                                <div class="bar-fill" style="width: ${(data.statistics.priorityStats.high / data.tasks.total) * 100}%"></div>
                            </div>
                            <span class="bar-value">${data.statistics.priorityStats.high}</span>
                        </div>
                        <div class="priority-bar medium">
                            <span class="bar-label">Medium</span>
                            <div class="bar-container">
                                <div class="bar-fill" style="width: ${(data.statistics.priorityStats.medium / data.tasks.total) * 100}%"></div>
                            </div>
                            <span class="bar-value">${data.statistics.priorityStats.medium}</span>
                        </div>
                        <div class="priority-bar low">
                            <span class="bar-label">Low</span>
                            <div class="bar-container">
                                <div class="bar-fill" style="width: ${(data.statistics.priorityStats.low / data.tasks.total) * 100}%"></div>
                            </div>
                            <span class="bar-value">${data.statistics.priorityStats.low}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderProductivityMetrics(data) {
        return `
            <div class="report-section productivity-metrics">
                <h3><i class="fas fa-chart-line"></i> Productivity Metrics</h3>
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-icon">📊</div>
                        <div class="metric-content">
                            <span class="metric-value">${data.statistics.onTimeRate}%</span>
                            <span class="metric-label">On-Time Completion</span>
                        </div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-icon">⏱️</div>
                        <div class="metric-content">
                            <span class="metric-value">${data.statistics.avgCompletionTime}h</span>
                            <span class="metric-label">Avg. Completion Time</span>
                        </div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-icon">🎯</div>
                        <div class="metric-content">
                            <span class="metric-value">${data.focusSessions.averagePerDay}</span>
                            <span class="metric-label">Focus Sessions/Day</span>
                        </div>
                    </div>
                </div>
                
                ${data.statistics.mostProductiveDay ? `
                    <div class="productive-day">
                        <i class="fas fa-trophy"></i>
                        <span>Most Productive Day: ${this.formatDate(data.statistics.mostProductiveDay.date)} 
                        (${data.statistics.mostProductiveDay.tasksCompleted} tasks completed)</span>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderChartsSection(data) {
        if (!data.charts.pie && !data.charts.bar && !data.charts.line) {
            return '';
        }

        return `
            <div class="report-section charts-section">
                <h3><i class="fas fa-chart-bar"></i> Visual Analytics</h3>
                <div class="charts-grid">
                    ${data.charts.pie ? `
                        <div class="chart-container">
                            <h4>Task Distribution</h4>
                            <img src="${data.charts.pie}" alt="Task Distribution Chart">
                        </div>
                    ` : ''}
                    ${data.charts.bar ? `
                        <div class="chart-container">
                            <h4>Weekly Performance</h4>
                            <img src="${data.charts.bar}" alt="Weekly Performance Chart">
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    renderCategoryAnalysis(data) {
        return `
            <div class="report-section category-analysis">
                <h3><i class="fas fa-tags"></i> Category Analysis</h3>
                <table class="category-table">
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Total Tasks</th>
                            <th>Completed</th>
                            <th>Completion Rate</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.categories.map(cat => `
                            <tr>
                                <td>${cat.name}</td>
                                <td>${cat.total}</td>
                                <td>${cat.completed}</td>
                                <td>
                                    <div class="completion-cell">
                                        <span>${cat.completionRate}%</span>
                                        <div class="mini-bar">
                                            <div class="mini-fill" style="width: ${cat.completionRate}%"></div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderFocusSessions(data) {
        return `
            <div class="report-section focus-sessions">
                <h3><i class="fas fa-clock"></i> Focus Sessions</h3>
                <div class="focus-summary">
                    <div class="focus-stat">
                        <span class="focus-number">${data.focusSessions.totalSessions}</span>
                        <span class="focus-label">Total Sessions</span>
                    </div>
                    <div class="focus-stat">
                        <span class="focus-number">${data.focusSessions.totalMinutes}</span>
                        <span class="focus-label">Total Minutes</span>
                    </div>
                    <div class="focus-stat">
                        <span class="focus-number">${data.focusSessions.pointsEarned}</span>
                        <span class="focus-label">Points Earned</span>
                    </div>
                </div>
            </div>
        `;
    }

    renderAchievements(data) {
        if (data.badges.length === 0) return '';

        return `
            <div class="report-section achievements">
                <h3><i class="fas fa-trophy"></i> Achievements Unlocked</h3>
                <div class="badges-list">
                    ${data.badges.slice(0, 5).map(badge => `
                        <div class="report-badge">
                            <span class="badge-icon">${badge.icon}</span>
                            <div class="badge-info">
                                <span class="badge-name">${badge.name}</span>
                                <span class="badge-date">${this.formatDate(badge.unlockedAt)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${data.badges.length > 5 ? `
                    <p class="more-badges">+${data.badges.length - 5} more badges</p>
                ` : ''}
            </div>
        `;
    }

    renderRecommendations(data) {
        const recommendations = this.generateRecommendations(data);
        
        return `
            <div class="report-section recommendations">
                <h3><i class="fas fa-lightbulb"></i> Recommendations</h3>
                <ul class="recommendations-list">
                    ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    generateRecommendations(data) {
        const recommendations = [];
        
        if (data.statistics.completionRate < 50) {
            recommendations.push('Consider breaking down large tasks into smaller, manageable subtasks to improve completion rate.');
        }
        
        if (data.statistics.onTimeRate < 70) {
            recommendations.push('Try setting earlier due dates to account for unexpected delays and improve on-time delivery.');
        }
        
        if (data.focusSessions.averagePerDay < 1) {
            recommendations.push('Schedule at least one focus session daily to build consistent productivity habits.');
        }
        
        if (data.tasks.overdue > 3) {
            recommendations.push(`You have ${data.tasks.overdue} overdue tasks. Prioritize clearing these to reduce stress.`);
        }
        
        if (data.statistics.priorityStats.high > data.statistics.priorityStats.medium) {
            recommendations.push('You have many high-priority tasks. Consider delegating or postponing less critical items.');
        }
        
        if (data.productivity.score > 80) {
            recommendations.push('Excellent productivity! Challenge yourself with stretch goals to reach the next level.');
        }
        
        // Add default recommendation
        recommendations.push('Continue using the Pomodoro technique to maintain focus and prevent burnout.');
        
        return recommendations;
    }

    getPerformanceMessage(completionRate) {
        if (completionRate >= 90) return 'Outstanding performance! Keep up the excellent work!';
        if (completionRate >= 70) return 'Great progress! You\'re on track to achieve your goals.';
        if (completionRate >= 50) return 'Good effort! With some adjustments, you can improve further.';
        return 'There\'s room for improvement. Try breaking tasks into smaller steps.';
    }

    async exportToPDF() {
        if (!this.currentReport) {
            this.showToast('No report to export', 'warning');
            return;
        }

        this.showLoading('Generating PDF...');

        try {
            // Create a new window for PDF content
            const printWindow = window.open('', '_blank');
            
            // Generate professional PDF content
            const content = this.generatePDFContent(this.currentReport);
            
            printWindow.document.write(content);
            printWindow.document.close();
            
            // Wait for content to load
            setTimeout(() => {
                printWindow.print();
                this.hideLoading();
                this.showToast('PDF report ready for printing', 'success');
            }, 1000);
            
            // Save to reports history
            this.addToExportHistory('PDF');
            
        } catch (error) {
            console.error('PDF export error:', error);
            this.hideLoading();
            this.showToast('Failed to export PDF', 'error');
        }
    }

    generatePDFContent(report) {
        const data = report.data;
        
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${report.title} - SmartTask Pro</title>
                <style>
                    @page {
                        size: A4;
                        margin: 2cm;
                    }
                    
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                        line-height: 1.6;
                        color: #333;
                    }
                    
                    .report-header {
                        text-align: center;
                        margin-bottom: 40px;
                        padding-bottom: 20px;
                        border-bottom: 3px solid #6366f1;
                    }
                    
                    .company-info h1 {
                        color: #6366f1;
                        margin-bottom: 5px;
                    }
                    
                    .report-meta {
                        color: #666;
                        font-size: 14px;
                    }
                    
                    .user-section {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 30px;
                        padding: 20px;
                        background: #f9fafb;
                        border-radius: 8px;
                    }
                    
                    .stats-grid {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 20px;
                        margin: 20px 0;
                    }
                    
                    .stat-card {
                        text-align: center;
                        padding: 20px;
                        background: #f9fafb;
                        border-radius: 8px;
                    }
                    
                    .stat-number {
                        font-size: 32px;
                        font-weight: bold;
                        color: #6366f1;
                    }
                    
                    .stat-label {
                        font-size: 14px;
                        color: #666;
                    }
                    
                    .section {
                        margin: 30px 0;
                        page-break-inside: avoid;
                    }
                    
                    .section h2 {
                        color: #6366f1;
                        border-bottom: 2px solid #e5e7eb;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                    }
                    
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 20px 0;
                    }
                    
                    th, td {
                        padding: 12px;
                        text-align: left;
                        border-bottom: 1px solid #e5e7eb;
                    }
                    
                    th {
                        background: #f9fafb;
                        font-weight: 600;
                    }
                    
                    .badge {
                        display: inline-block;
                        padding: 4px 8px;
                        border-radius: 4px;
                        font-size: 12px;
                        font-weight: 600;
                    }
                    
                    .badge.high { background: #fee2e2; color: #991b1b; }
                    .badge.medium { background: #fef3c7; color: #92400e; }
                    .badge.low { background: #dbeafe; color: #1e40af; }
                    
                    .footer {
                        margin-top: 50px;
                        text-align: center;
                        font-size: 12px;
                        color: #999;
                        border-top: 1px solid #e5e7eb;
                        padding-top: 20px;
                    }
                    
                    @media print {
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="report-header">
                    <div class="company-info">
                        <h1>SmartTask Pro</h1>
                        <p>Enterprise Productivity Suite</p>
                    </div>
                    <div class="report-meta">
                        <h2>${report.title}</h2>
                        <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
                        <p>Period: ${this.formatDate(data.dateRange.start)} - ${this.formatDate(data.dateRange.end)}</p>
                    </div>
                </div>
                
                <div class="user-section">
                    <div>
                        <h3>${data.user.name}</h3>
                        <p>${data.user.email}</p>
                    </div>
                    <div>
                        <p>Level: ${data.productivity.level} | Points: ${data.productivity.points} | Streak: ${data.productivity.streak} days</p>
                    </div>
                </div>
                
                <div class="section">
                    <h2>Executive Summary</h2>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-number">${data.statistics.completionRate}%</div>
                            <div class="stat-label">Completion Rate</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${data.productivity.score}</div>
                            <div class="stat-label">Productivity Score</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${data.tasks.completed}</div>
                            <div class="stat-label">Tasks Completed</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${data.focusSessions.totalMinutes}</div>
                            <div class="stat-label">Focus Minutes</div>
                        </div>
                    </div>
                </div>
                
                <div class="section">
                    <h2>Task Analytics</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Metric</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td>Total Tasks</td><td>${data.tasks.total}</td></tr>
                            <tr><td>Completed Tasks</td><td>${data.tasks.completed}</td></tr>
                            <tr><td>Pending Tasks</td><td>${data.tasks.pending}</td></tr>
                            <tr><td>In Progress</td><td>${data.tasks.inProgress}</td></tr>
                            <tr><td>Overdue Tasks</td><td>${data.tasks.overdue}</td></tr>
                            <tr><td>On-Time Completion Rate</td><td>${data.statistics.onTimeRate}%</td></tr>
                            <tr><td>Avg. Completion Time</td><td>${data.statistics.avgCompletionTime} hours</td></tr>
                        </tbody>
                    </table>
                </div>
                
                <div class="section">
                    <h2>Priority Distribution</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Priority</th>
                                <th>Count</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><span class="badge high">High</span></td>
                                <td>${data.statistics.priorityStats.high}</td>
                                <td>${((data.statistics.priorityStats.high / data.tasks.total) * 100).toFixed(1)}%</td>
                            </tr>
                            <tr>
                                <td><span class="badge medium">Medium</span></td>
                                <td>${data.statistics.priorityStats.medium}</td>
                                <td>${((data.statistics.priorityStats.medium / data.tasks.total) * 100).toFixed(1)}%</td>
                            </tr>
                            <tr>
                                <td><span class="badge low">Low</span></td>
                                <td>${data.statistics.priorityStats.low}</td>
                                <td>${((data.statistics.priorityStats.low / data.tasks.total) * 100).toFixed(1)}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                
                <div class="footer">
                    <p>SmartTask Pro - Enterprise Productivity Suite</p>
                    <p>Report ID: ${report.id} | Confidential</p>
                </div>
            </body>
            </html>
        `;
    }

    exportToCSV() {
        if (!this.currentReport) {
            this.showToast('No report to export', 'warning');
            return;
        }

        const data = this.currentReport.data;
        
        // Create CSV content
        let csv = 'SmartTask Pro Report\n';
        csv += `Report Type,${this.currentReport.type}\n`;
        csv += `Generated,${new Date(this.currentReport.generatedAt).toLocaleString()}\n`;
        csv += `Period,${this.formatDate(data.dateRange.start)} to ${this.formatDate(data.dateRange.end)}\n\n`;
        
        csv += 'TASK ANALYTICS\n';
        csv += 'Metric,Value\n';
        csv += `Total Tasks,${data.tasks.total}\n`;
        csv += `Completed Tasks,${data.tasks.completed}\n`;
        csv += `Pending Tasks,${data.tasks.pending}\n`;
        csv += `In Progress,${data.tasks.inProgress}\n`;
        csv += `Overdue Tasks,${data.tasks.overdue}\n`;
        csv += `Completion Rate,${data.statistics.completionRate}%\n`;
        csv += `On-Time Rate,${data.statistics.onTimeRate}%\n\n`;
        
        csv += 'TASK LIST\n';
        csv += 'Title,Priority,Status,Due Date,Category\n';
        data.tasks.list.forEach(task => {
            csv += `"${task.title}",${task.priority},${task.status},${this.formatDate(task.dueDate)},${task.category || 'Uncategorized'}\n`;
        });

        // Download CSV
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report_${this.currentReport.id}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showToast('CSV exported successfully', 'success');
        this.addToExportHistory('CSV');
    }

    printReport() {
        if (!this.currentReport) {
            this.showToast('No report to print', 'warning');
            return;
        }

        window.print();
        this.addToExportHistory('Print');
    }

    scheduleReport() {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content schedule-report">
                <div class="modal-header">
                    <h3>Schedule Report</h3>
                    <span class="close">&times;</span>
                </div>
                <form id="scheduleReportForm">
                    <div class="form-group">
                        <label>Frequency</label>
                        <select id="scheduleFrequency">
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Time</label>
                        <input type="time" id="scheduleTime" value="09:00">
                    </div>
                    <div class="form-group">
                        <label>Email Recipients</label>
                        <input type="text" id="scheduleEmail" placeholder="email@example.com">
                        <small>Separate multiple emails with commas</small>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="scheduleActive" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
                        <button type="submit" class="btn-primary">Save Schedule</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);
        
        modal.querySelector('.close').onclick = () => modal.remove();
        modal.querySelector('#scheduleReportForm').onsubmit = (e) => {
            e.preventDefault();
            this.saveReportSchedule(modal);
        };
    }

    saveReportSchedule(modal) {
        const schedule = {
            id: this.generateReportId(),
            frequency: document.getElementById('scheduleFrequency').value,
            time: document.getElementById('scheduleTime').value,
            email: document.getElementById('scheduleEmail').value,
            active: document.getElementById('scheduleActive').checked,
            createdAt: new Date().toISOString()
        };

        const schedules = JSON.parse(localStorage.getItem('reportSchedules') || '[]');
        schedules.push(schedule);
        localStorage.setItem('reportSchedules', JSON.stringify(schedules));

        modal.remove();
        this.showToast('Report scheduled successfully', 'success');
    }

    renderReportHistory() {
        const container = document.getElementById('reportsList');
        if (!container) return;

        if (this.reports.length === 0) {
            container.innerHTML = `
                <div class="no-reports">
                    <i class="fas fa-file-alt"></i>
                    <p>No reports generated yet</p>
                    <p class="hint">Generate your first report to see it here</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.reports.slice(0, 10).map(report => `
            <div class="report-item">
                <div class="report-info">
                    <i class="fas fa-file-pdf"></i>
                    <div class="report-details">
                        <h4>${report.title}</h4>
                        <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
                        <p>Tasks: ${report.data.tasks.completed}/${report.data.tasks.total} completed</p>
                    </div>
                </div>
                <div class="report-actions">
                    <button onclick="reportGenerator.loadReport('${report.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="reportGenerator.downloadReport('${report.id}')" title="Download PDF">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="reportGenerator.deleteReport('${report.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    loadReport(reportId) {
        const report = this.reports.find(r => r.id === reportId);
        if (report) {
            this.currentReport = report;
            this.renderReportPreview(report);
            this.showToast('Report loaded', 'info');
        }
    }

    downloadReport(reportId) {
        const report = this.reports.find(r => r.id === reportId);
        if (report) {
            this.currentReport = report;
            this.exportToPDF();
        }
    }

    deleteReport(reportId) {
        if (!confirm('Delete this report?')) return;

        this.reports = this.reports.filter(r => r.id !== reportId);
        this.saveReports();
        this.renderReportHistory();
        
        this.showToast('Report deleted', 'info');
    }

    addToExportHistory(format) {
        const history = JSON.parse(localStorage.getItem('exportHistory') || '[]');
        history.unshift({
            reportId: this.currentReport?.id,
            format: format,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 50 exports
        if (history.length > 50) history.pop();
        
        localStorage.setItem('exportHistory', JSON.stringify(history));
    }

    generateReportId() {
        return 'rep_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    showLoading(message) {
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.id = 'reportLoading';
        overlay.innerHTML = `
            <div class="spinner"></div>
            <p>${message}</p>
        `;
        document.body.appendChild(overlay);
    }

    hideLoading() {
        document.getElementById('reportLoading')?.remove();
    }

    showToast(message, type = 'info') {
        if (typeof window.app !== 'undefined' && window.app.showToast) {
            window.app.showToast(message, type);
        }
    }
}

// Initialize report generator
let reportGenerator;
document.addEventListener('DOMContentLoaded', () => {
    reportGenerator = new ReportGenerator();
    window.reportGenerator = reportGenerator;
});

function initReports() {
    if (reportGenerator) {
        reportGenerator.renderReportHistory();
    }
}

// Add report styles
const reportStyles = document.createElement('style');
reportStyles.textContent = `
    .report-preview-content {
        background: white;
        padding: 30px;
        border-radius: 12px;
        box-shadow: var(--shadow-md);
    }
    
    .report-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 2px solid var(--primary-color);
    }
    
    .company-info h2 {
        color: var(--primary-color);
        margin-bottom: 4px;
    }
    
    .report-user-section {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 30px;
        padding: 20px;
        background: var(--bg-primary);
        border-radius: 12px;
    }
    
    .user-info {
        display: flex;
        align-items: center;
        gap: 16px;
    }
    
    .report-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
    }
    
    .user-stats {
        display: flex;
        gap: 20px;
    }
    
    .stat-badge {
        text-align: center;
        padding: 8px 16px;
        background: var(--bg-card);
        border-radius: 8px;
    }
    
    .stat-badge .stat-value {
        font-size: 20px;
        font-weight: 700;
        color: var(--primary-color);
    }
    
    .report-section {
        margin: 30px 0;
        padding: 20px;
        background: var(--bg-primary);
        border-radius: 12px;
    }
    
    .report-section h3 {
        margin-bottom: 20px;
        color: var(--text-primary);
    }
    
    .summary-stats {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin-bottom: 20px;
    }
    
    .summary-stat {
        text-align: center;
    }
    
    .stat-number {
        font-size: 32px;
        font-weight: 700;
        color: var(--primary-color);
    }
    
    .task-stats-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 15px;
        margin-bottom: 20px;
    }
    
    .task-stat {
        padding: 15px;
        border-radius: 8px;
        text-align: center;
    }
    
    .task-stat.total { background: rgba(99, 102, 241, 0.1); }
    .task-stat.completed { background: rgba(16, 185, 129, 0.1); }
    .task-stat.pending { background: rgba(245, 158, 11, 0.1); }
    .task-stat.in-progress { background: rgba(59, 130, 246, 0.1); }
    .task-stat.overdue { background: rgba(239, 68, 68, 0.1); }
    
    .priority-bars {
        margin-top: 15px;
    }
    
    .priority-bar {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 12px;
    }
    
    .bar-container {
        flex: 1;
        height: 8px;
        background: var(--border-color);
        border-radius: 4px;
        overflow: hidden;
    }
    
    .bar-fill {
        height: 100%;
        transition: width 0.3s ease;
    }
    
    .priority-bar.high .bar-fill { background: var(--danger-color); }
    .priority-bar.medium .bar-fill { background: var(--warning-color); }
    .priority-bar.low .bar-fill { background: var(--info-color); }
    
    .metrics-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
    }
    
    .metric-card {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 15px;
        background: var(--bg-card);
        border-radius: 8px;
    }
    
    .metric-icon {
        font-size: 32px;
    }
    
    .metric-value {
        font-size: 24px;
        font-weight: 700;
        color: var(--primary-color);
    }
    
    .productive-day {
        margin-top: 20px;
        padding: 15px;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(239, 68, 68, 0.1));
        border-radius: 8px;
        text-align: center;
    }
    
    .category-table {
        width: 100%;
        border-collapse: collapse;
    }
    
    .category-table th,
    .category-table td {
        padding: 12px;
        text-align: left;
        border-bottom: 1px solid var(--border-color);
    }
    
    .completion-cell {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .mini-bar {
        flex: 1;
        height: 6px;
        background: var(--border-color);
        border-radius: 3px;
        overflow: hidden;
    }
    
    .mini-fill {
        height: 100%;
        background: var(--success-color);
    }
    
    .focus-summary {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        text-align: center;
    }
    
    .focus-number {
        font-size: 28px;
        font-weight: 700;
        color: var(--primary-color);
        display: block;
    }
    
    .badges-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 15px;
    }
    
    .report-badge {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: var(--bg-card);
        border-radius: 8px;
    }
    
    .recommendations-list {
        list-style: none;
        padding: 0;
    }
    
    .recommendations-list li {
        padding: 12px 0 12px 30px;
        position: relative;
        border-bottom: 1px solid var(--border-color);
    }
    
    .recommendations-list li:before {
        content: "💡";
        position: absolute;
        left: 0;
    }
    
    .no-reports {
        text-align: center;
        padding: 40px;
        color: var(--text-secondary);
    }
    
    .no-reports i {
        font-size: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
    }
`;
document.head.appendChild(reportStyles);
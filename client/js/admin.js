// Admin Panel Module
class AdminPanel {
    constructor() {
        this.currentUser = null;
        this.users = [];
        this.systemStats = {};
        this.activityLogs = [];
        this.selectedUsers = new Set();
        this.currentPage = 'dashboard';
        
        this.init();
    }

    init() {
        this.checkAdminAuth();
        this.loadData();
        this.setupEventListeners();
        this.updateDateTime();
        this.loadDashboard();
    }

    checkAdminAuth() {
        const token = localStorage.getItem('authToken');
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (!token || userData.role !== 'admin') {
            window.location.href = 'login.html';
            return;
        }
        
        this.currentUser = userData;
        document.getElementById('adminName').textContent = `${userData.firstName} ${userData.lastName}`;
    }

    loadData() {
        this.loadUsers();
        this.loadSystemStats();
        this.loadActivityLogs();
    }

    loadUsers() {
        const usersJson = localStorage.getItem('users');
        if (usersJson) {
            this.users = JSON.parse(usersJson);
        } else {
            this.initializeMockUsers();
        }
    }

    initializeMockUsers() {
        this.users = [
            {
                id: '1',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@smarttask.com',
                username: 'admin',
                role: 'admin',
                status: 'active',
                points: 5000,
                level: 10,
                tasksCompleted: 156,
                createdAt: new Date('2024-01-01').toISOString(),
                lastActive: new Date().toISOString()
            },
            {
                id: '2',
                firstName: 'John',
                lastName: 'Doe',
                email: 'john@example.com',
                username: 'johndoe',
                role: 'user',
                status: 'active',
                points: 1250,
                level: 5,
                tasksCompleted: 48,
                createdAt: new Date('2024-02-15').toISOString(),
                lastActive: new Date().toISOString()
            },
            {
                id: '3',
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane@example.com',
                username: 'janesmith',
                role: 'user',
                status: 'active',
                points: 3200,
                level: 8,
                tasksCompleted: 92,
                createdAt: new Date('2024-01-20').toISOString(),
                lastActive: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: '4',
                firstName: 'Bob',
                lastName: 'Johnson',
                email: 'bob@example.com',
                username: 'bobjohnson',
                role: 'user',
                status: 'inactive',
                points: 450,
                level: 2,
                tasksCompleted: 12,
                createdAt: new Date('2024-03-01').toISOString(),
                lastActive: new Date(Date.now() - 604800000).toISOString()
            },
            {
                id: '5',
                firstName: 'Alice',
                lastName: 'Williams',
                email: 'alice@example.com',
                username: 'alicew',
                role: 'user',
                status: 'suspended',
                points: 800,
                level: 3,
                tasksCompleted: 25,
                createdAt: new Date('2024-02-10').toISOString(),
                lastActive: new Date(Date.now() - 1209600000).toISOString()
            }
        ];
        
        localStorage.setItem('users', JSON.stringify(this.users));
    }

    loadSystemStats() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const sessions = JSON.parse(localStorage.getItem('focusSessions') || '[]');
        
        this.systemStats = {
            totalUsers: this.users.length,
            activeUsers: this.users.filter(u => u.status === 'active').length,
            inactiveUsers: this.users.filter(u => u.status === 'inactive').length,
            suspendedUsers: this.users.filter(u => u.status === 'suspended').length,
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.status === 'completed').length,
            totalFocusSessions: sessions.length,
            totalFocusMinutes: sessions.reduce((sum, s) => sum + (s.duration || 1500) / 60, 0),
            averageProductivity: this.calculateAverageProductivity(),
            newUsersToday: this.users.filter(u => 
                new Date(u.createdAt).toDateString() === new Date().toDateString()
            ).length,
            activeUsersToday: this.users.filter(u => 
                new Date(u.lastActive).toDateString() === new Date().toDateString()
            ).length
        };
    }

    calculateAverageProductivity() {
        const activeUsers = this.users.filter(u => u.status === 'active' && u.tasksCompleted > 0);
        if (activeUsers.length === 0) return 0;
        
        const avgTasks = activeUsers.reduce((sum, u) => sum + u.tasksCompleted, 0) / activeUsers.length;
        return Math.min(Math.round((avgTasks / 100) * 100), 100);
    }

    loadActivityLogs() {
        const logsJson = localStorage.getItem('activityLogs');
        if (logsJson) {
            this.activityLogs = JSON.parse(logsJson);
        } else {
            this.initializeMockLogs();
        }
    }

    initializeMockLogs() {
        this.activityLogs = [
            {
                id: '1',
                timestamp: new Date().toISOString(),
                userId: '2',
                userName: 'John Doe',
                action: 'user_login',
                details: 'User logged in successfully',
                ipAddress: '192.168.1.100',
                status: 'success'
            },
            {
                id: '2',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                userId: '3',
                userName: 'Jane Smith',
                action: 'task_completed',
                details: 'Completed task: "Update documentation"',
                ipAddress: '192.168.1.101',
                status: 'success'
            },
            {
                id: '3',
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                userId: '1',
                userName: 'Admin User',
                action: 'admin_action',
                details: 'Viewed user analytics',
                ipAddress: '192.168.1.1',
                status: 'success'
            }
        ];
        
        localStorage.setItem('activityLogs', JSON.stringify(this.activityLogs));
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.admin-menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                this.navigateTo(page);
            });
        });

        // User search
        document.getElementById('userSearchInput')?.addEventListener('input', (e) => {
            this.filterUsers(e.target.value);
        });

        // User filters
        document.querySelectorAll('.user-filters .filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterUsersByStatus(e.target.dataset.filter);
            });
        });

        // Select all users
        document.getElementById('selectAllUsers')?.addEventListener('change', (e) => {
            this.toggleSelectAllUsers(e.target.checked);
        });

        // Bulk actions
        document.getElementById('deleteSelectedBtn')?.addEventListener('click', () => {
            this.bulkDeleteUsers();
        });

        document.getElementById('deactivateSelectedBtn')?.addEventListener('click', () => {
            this.bulkDeactivateUsers();
        });

        // Add user
        document.getElementById('addUserBtn')?.addEventListener('click', () => {
            this.openUserModal();
        });

        // Logout
        document.getElementById('adminLogoutBtn')?.addEventListener('click', () => {
            this.logout();
        });

        // Backup
        document.getElementById('backupDatabaseBtn')?.addEventListener('click', () => {
            this.backupDatabase();
        });

        document.getElementById('createBackupBtn')?.addEventListener('click', () => {
            this.createBackup();
        });

        // Clear cache
        document.getElementById('clearCacheBtn')?.addEventListener('click', () => {
            this.clearCache();
        });

        // Export logs
        document.getElementById('exportLogsBtn')?.addEventListener('click', () => {
            this.exportLogs();
        });

        // Log filters
        document.getElementById('logTypeFilter')?.addEventListener('change', (e) => {
            this.filterLogs(e.target.value);
        });

        document.getElementById('logDateFilter')?.addEventListener('change', (e) => {
            this.filterLogsByDate(e.target.value);
        });

        // Analytics period
        document.getElementById('analyticsPeriodSelect')?.addEventListener('change', (e) => {
            this.updateAnalyticsPeriod(e.target.value);
        });

        // Security settings
        document.getElementById('addIpBtn')?.addEventListener('click', () => {
            this.addIpToWhitelist();
        });

        document.getElementById('restoreBackupBtn')?.addEventListener('click', () => {
            this.restoreBackup();
        });
    }

    navigateTo(page) {
        this.currentPage = page;
        
        // Update active menu item
        document.querySelectorAll('.admin-menu-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === page) {
                item.classList.add('active');
            }
        });

        // Show selected page
        document.querySelectorAll('.admin-page').forEach(p => {
            p.classList.remove('active');
        });
        
        document.getElementById(`${page}-page`)?.classList.add('active');

        // Update page title
        const titles = {
            dashboard: 'Admin Dashboard',
            users: 'User Management',
            analytics: 'System Analytics',
            logs: 'Activity Logs',
            security: 'Security Settings',
            backup: 'Backup & Restore'
        };
        
        document.getElementById('pageTitle').textContent = titles[page] || 'Admin Panel';

        // Load page data
        this.loadPageData(page);
    }

    loadPageData(page) {
        switch(page) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'users':
                this.renderUsersTable();
                break;
            case 'analytics':
                this.loadAnalytics();
                break;
            case 'logs':
                this.renderLogsTable();
                break;
            case 'security':
                this.loadSecuritySettings();
                break;
            case 'backup':
                this.loadBackups();
                break;
        }
    }

    loadDashboard() {
        this.loadSystemStats();
        this.updateDashboardStats();
        this.renderUserGrowthChart();
        this.renderTaskCompletionChart();
        this.renderRecentActivity();
    }

    updateDashboardStats() {
        document.getElementById('totalUsers').textContent = this.systemStats.totalUsers;
        document.getElementById('activeUsers').textContent = this.systemStats.activeUsers;
        document.getElementById('adminTotalTasks').textContent = this.systemStats.totalTasks;
        document.getElementById('inactiveUsers').textContent = this.systemStats.inactiveUsers;
    }

    renderUserGrowthChart() {
        const ctx = document.getElementById('userGrowthChart')?.getContext('2d');
        if (!ctx) return;

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const userGrowth = this.calculateUserGrowth();

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Total Users',
                    data: userGrowth,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    renderTaskCompletionChart() {
        const ctx = document.getElementById('taskCompletionChart')?.getContext('2d');
        if (!ctx) return;

        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const completed = tasks.filter(t => t.status === 'completed').length;
        const pending = tasks.filter(t => t.status === 'pending').length;
        const inProgress = tasks.filter(t => t.status === 'in-progress').length;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending', 'In Progress'],
                datasets: [{
                    data: [completed, pending, inProgress],
                    backgroundColor: ['#10b981', '#f59e0b', '#3b82f6'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    calculateUserGrowth() {
        const monthlyGrowth = new Array(12).fill(0);
        
        this.users.forEach(user => {
            const month = new Date(user.createdAt).getMonth();
            monthlyGrowth[month]++;
        });

        // Calculate cumulative
        for (let i = 1; i < 12; i++) {
            monthlyGrowth[i] += monthlyGrowth[i - 1];
        }

        return monthlyGrowth;
    }

    renderRecentActivity() {
        const container = document.getElementById('adminActivityList');
        if (!container) return;

        const recentLogs = this.activityLogs.slice(0, 10);

        container.innerHTML = recentLogs.map(log => `
            <div class="activity-item">
                <div class="activity-icon ${log.status}">
                    <i class="fas fa-${this.getActivityIcon(log.action)}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-header">
                        <span class="activity-user">${log.userName}</span>
                        <span class="activity-time">${this.formatTime(log.timestamp)}</span>
                    </div>
                    <div class="activity-details">${log.details}</div>
                    <div class="activity-meta">
                        <span class="activity-ip">${log.ipAddress}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(action) {
        const icons = {
            user_login: 'sign-in-alt',
            user_logout: 'sign-out-alt',
            task_created: 'plus',
            task_completed: 'check',
            task_deleted: 'trash',
            admin_action: 'shield-alt',
            security_event: 'lock',
            system_event: 'cog'
        };
        return icons[action] || 'info-circle';
    }

    renderUsersTable() {
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return;

        const filteredUsers = this.getFilteredUsers();

        tbody.innerHTML = filteredUsers.map(user => `
            <tr>
                <td>
                    <input type="checkbox" class="user-select" value="${user.id}" 
                           onchange="adminPanel.toggleUserSelection('${user.id}', this.checked)">
                </td>
                <td>
                    <div class="user-cell">
                        <img src="${user.avatar || 'assets/images/avatar-placeholder.png'}" 
                             alt="${user.firstName}" class="user-avatar-small">
                        <div>
                            <div class="user-name">${user.firstName} ${user.lastName}</div>
                            <div class="user-username">@${user.username}</div>
                        </div>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>
                    <span class="role-badge ${user.role}">${user.role}</span>
                </td>
                <td>
                    <span class="status-badge ${user.status}">${user.status}</span>
                </td>
                <td>${user.tasksCompleted || 0}</td>
                <td>${this.formatDate(user.createdAt)}</td>
                <td>${this.formatTimeAgo(user.lastActive)}</td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn" onclick="adminPanel.editUser('${user.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn" onclick="adminPanel.resetUserPassword('${user.id}')" title="Reset Password">
                            <i class="fas fa-key"></i>
                        </button>
                        <button class="action-btn danger" onclick="adminPanel.deleteUser('${user.id}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        this.updatePagination();
    }

    getFilteredUsers() {
        let filtered = [...this.users];
        
        // Apply status filter
        const activeFilter = document.querySelector('.user-filters .filter-btn.active')?.dataset.filter;
        if (activeFilter && activeFilter !== 'all') {
            filtered = filtered.filter(u => u.status === activeFilter || u.role === activeFilter);
        }

        // Apply search filter
        const searchTerm = document.getElementById('userSearchInput')?.value.toLowerCase();
        if (searchTerm) {
            filtered = filtered.filter(u => 
                u.firstName.toLowerCase().includes(searchTerm) ||
                u.lastName.toLowerCase().includes(searchTerm) ||
                u.email.toLowerCase().includes(searchTerm) ||
                u.username.toLowerCase().includes(searchTerm)
            );
        }

        return filtered;
    }

    filterUsers(searchTerm) {
        this.renderUsersTable();
    }

    filterUsersByStatus(status) {
        document.querySelectorAll('.user-filters .filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === status) {
                btn.classList.add('active');
            }
        });
        this.renderUsersTable();
    }

    toggleUserSelection(userId, checked) {
        if (checked) {
            this.selectedUsers.add(userId);
        } else {
            this.selectedUsers.delete(userId);
        }
        this.updateBulkActions();
    }

    toggleSelectAllUsers(checked) {
        const checkboxes = document.querySelectorAll('.user-select');
        checkboxes.forEach(cb => {
            cb.checked = checked;
            if (checked) {
                this.selectedUsers.add(cb.value);
            } else {
                this.selectedUsers.delete(cb.value);
            }
        });
        this.updateBulkActions();
    }

    updateBulkActions() {
        const bulkActions = document.getElementById('bulkActions');
        const selectedCount = document.getElementById('selectedCount');
        
        if (bulkActions) {
            if (this.selectedUsers.size > 0) {
                bulkActions.classList.remove('hidden');
                selectedCount.textContent = `${this.selectedUsers.size} user${this.selectedUsers.size > 1 ? 's' : ''} selected`;
            } else {
                bulkActions.classList.add('hidden');
            }
        }
    }

    openUserModal(user = null) {
        const modal = document.getElementById('userEditModal');
        const form = document.getElementById('userEditForm');
        const title = document.getElementById('userModalTitle');
        
        if (!modal || !form) return;

        if (user) {
            title.textContent = 'Edit User';
            this.populateUserForm(user);
        } else {
            title.textContent = 'Add New User';
            form.reset();
            document.getElementById('editUserId').value = '';
        }

        modal.classList.add('show');

        const closeModal = () => modal.classList.remove('show');
        modal.querySelector('.close').onclick = closeModal;
        document.getElementById('cancelUserEdit').onclick = closeModal;

        form.onsubmit = (e) => {
            e.preventDefault();
            this.saveUser(user?.id);
            closeModal();
        };
    }

    populateUserForm(user) {
        document.getElementById('editUserId').value = user.id;
        document.getElementById('editFirstName').value = user.firstName;
        document.getElementById('editLastName').value = user.lastName;
        document.getElementById('editEmail').value = user.email;
        document.getElementById('editUsername').value = user.username;
        document.getElementById('editRole').value = user.role;
        document.getElementById('editStatus').value = user.status;
    }

    saveUser(userId) {
        const userData = {
            firstName: document.getElementById('editFirstName').value,
            lastName: document.getElementById('editLastName').value,
            email: document.getElementById('editEmail').value,
            username: document.getElementById('editUsername').value,
            role: document.getElementById('editRole').value,
            status: document.getElementById('editStatus').value
        };

        if (userId) {
            // Update existing user
            const index = this.users.findIndex(u => u.id === userId);
            if (index !== -1) {
                this.users[index] = { ...this.users[index], ...userData };
            }
        } else {
            // Create new user
            const newUser = {
                id: this.generateUserId(),
                ...userData,
                points: 0,
                level: 1,
                tasksCompleted: 0,
                createdAt: new Date().toISOString(),
                lastActive: new Date().toISOString()
            };
            this.users.push(newUser);
        }

        localStorage.setItem('users', JSON.stringify(this.users));
        this.renderUsersTable();
        this.logActivity('admin_action', `${userId ? 'Updated' : 'Created'} user: ${userData.username}`);
        this.showToast('User saved successfully', 'success');
    }

    editUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (user) {
            this.openUserModal(user);
        }
    }

    deleteUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        if (user.role === 'admin') {
            this.showToast('Cannot delete admin user', 'error');
            return;
        }

        if (!confirm(`Delete user ${user.firstName} ${user.lastName}?`)) return;

        this.users = this.users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(this.users));
        
        this.renderUsersTable();
        this.logActivity('admin_action', `Deleted user: ${user.username}`);
        this.showToast('User deleted successfully', 'info');
    }

    bulkDeleteUsers() {
        if (this.selectedUsers.size === 0) {
            this.showToast('No users selected', 'warning');
            return;
        }

        if (!confirm(`Delete ${this.selectedUsers.size} users?`)) return;

        this.users = this.users.filter(u => !this.selectedUsers.has(u.id));
        localStorage.setItem('users', JSON.stringify(this.users));
        
        this.selectedUsers.clear();
        this.renderUsersTable();
        this.updateBulkActions();
        this.logActivity('admin_action', `Bulk deleted ${this.selectedUsers.size} users`);
        this.showToast('Users deleted successfully', 'info');
    }

    bulkDeactivateUsers() {
        if (this.selectedUsers.size === 0) {
            this.showToast('No users selected', 'warning');
            return;
        }

        this.users.forEach(u => {
            if (this.selectedUsers.has(u.id)) {
                u.status = 'inactive';
            }
        });

        localStorage.setItem('users', JSON.stringify(this.users));
        
        this.selectedUsers.clear();
        this.renderUsersTable();
        this.updateBulkActions();
        this.logActivity('admin_action', `Deactivated ${this.selectedUsers.size} users`);
        this.showToast('Users deactivated successfully', 'info');
    }

    resetUserPassword(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        if (!confirm(`Reset password for ${user.firstName} ${user.lastName}?`)) return;

        // Generate temporary password
        const tempPassword = this.generateTempPassword();
        
        // In production, send email with temp password
        console.log(`Temporary password for ${user.email}: ${tempPassword}`);
        
        this.logActivity('admin_action', `Reset password for user: ${user.username}`);
        this.showToast(`Password reset. Temporary password: ${tempPassword}`, 'success');
    }

    generateTempPassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    renderLogsTable() {
        const tbody = document.getElementById('logsTableBody');
        if (!tbody) return;

        const filteredLogs = this.getFilteredLogs();

        tbody.innerHTML = filteredLogs.slice(0, 100).map(log => `
            <tr>
                <td>${this.formatDateTime(log.timestamp)}</td>
                <td>${log.userName}</td>
                <td>
                    <span class="action-badge ${log.action}">${this.formatAction(log.action)}</span>
                </td>
                <td>${log.details}</td>
                <td>${log.ipAddress}</td>
                <td>
                    <span class="status-badge ${log.status}">${log.status}</span>
                </td>
            </tr>
        `).join('');
    }

    getFilteredLogs() {
        let filtered = [...this.activityLogs];
        
        const typeFilter = document.getElementById('logTypeFilter')?.value;
        if (typeFilter && typeFilter !== 'all') {
            filtered = filtered.filter(l => l.action.includes(typeFilter));
        }

        const dateFilter = document.getElementById('logDateFilter')?.value;
        if (dateFilter) {
            filtered = filtered.filter(l => l.timestamp.startsWith(dateFilter));
        }

        return filtered.reverse();
    }

    filterLogs(type) {
        this.renderLogsTable();
    }

    filterLogsByDate(date) {
        this.renderLogsTable();
    }

    formatAction(action) {
        return action.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    loadAnalytics() {
        this.renderCategoryDistributionChart();
        this.renderPerformanceMetricsChart();
        this.updateEngagementStats();
    }

    renderCategoryDistributionChart() {
        const ctx = document.getElementById('categoryDistributionChart')?.getContext('2d');
        if (!ctx) return;

        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const categories = {};
        
        tasks.forEach(task => {
            const cat = task.category || 'Other';
            categories[cat] = (categories[cat] || 0) + 1;
        });

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    label: 'Tasks per Category',
                    data: Object.values(categories),
                    backgroundColor: '#6366f1',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    renderPerformanceMetricsChart() {
        const ctx = document.getElementById('performanceMetricsChart')?.getContext('2d');
        if (!ctx) return;

        const metrics = this.calculatePerformanceMetrics();

        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Completion Rate', 'On-Time Delivery', 'Focus Time', 'Task Quality', 'Consistency'],
                datasets: [{
                    label: 'System Performance',
                    data: metrics,
                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    borderColor: '#6366f1',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }

    calculatePerformanceMetrics() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const completed = tasks.filter(t => t.status === 'completed').length;
        
        return [
            tasks.length > 0 ? (completed / tasks.length) * 100 : 0,
            85, // Mock on-time delivery
            75, // Mock focus time
            90, // Mock task quality
            70  // Mock consistency
        ];
    }

    updateEngagementStats() {
        const activeUsersToday = this.users.filter(u => 
            new Date(u.lastActive).toDateString() === new Date().toDateString()
        ).length;
        
        const activeUsersWeek = this.users.filter(u => 
            new Date(u.lastActive) > new Date(Date.now() - 604800000)
        ).length;

        document.getElementById('dailyActiveUsers').textContent = activeUsersToday;
        document.getElementById('weeklyActiveUsers').textContent = activeUsersWeek;
        document.getElementById('monthlyActiveUsers').textContent = this.systemStats.activeUsers;
        document.getElementById('avgSessionDuration').textContent = '24m';
    }

    updateAnalyticsPeriod(period) {
        // Update charts based on selected period
        this.loadAnalytics();
    }

    loadSecuritySettings() {
        this.renderIpWhitelist();
        this.loadSecurityConfig();
    }

    renderIpWhitelist() {
        const container = document.getElementById('ipWhitelist');
        if (!container) return;

        const whitelist = JSON.parse(localStorage.getItem('ipWhitelist') || '[]');

        container.innerHTML = whitelist.map(ip => `
            <div class="ip-item">
                <span>${ip}</span>
                <button onclick="adminPanel.removeIpFromWhitelist('${ip}')" class="btn-icon">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    addIpToWhitelist() {
        const input = document.getElementById('newIpInput');
        const ip = input.value.trim();
        
        if (!this.validateIpAddress(ip)) {
            this.showToast('Invalid IP address', 'error');
            return;
        }

        const whitelist = JSON.parse(localStorage.getItem('ipWhitelist') || '[]');
        if (!whitelist.includes(ip)) {
            whitelist.push(ip);
            localStorage.setItem('ipWhitelist', JSON.stringify(whitelist));
            this.renderIpWhitelist();
            input.value = '';
            this.showToast('IP added to whitelist', 'success');
        }
    }

    removeIpFromWhitelist(ip) {
        const whitelist = JSON.parse(localStorage.getItem('ipWhitelist') || '[]');
        const updated = whitelist.filter(i => i !== ip);
        localStorage.setItem('ipWhitelist', JSON.stringify(updated));
        this.renderIpWhitelist();
        this.showToast('IP removed from whitelist', 'info');
    }

    validateIpAddress(ip) {
        const pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!pattern.test(ip)) return false;
        
        return ip.split('.').every(num => {
            const n = parseInt(num);
            return n >= 0 && n <= 255;
        });
    }

    loadSecurityConfig() {
        const config = JSON.parse(localStorage.getItem('securityConfig') || '{}');
        
        document.getElementById('require2FA').checked = config.require2FA || false;
        document.getElementById('passwordLength').value = config.passwordLength || '12';
        document.getElementById('sessionTimeout').value = config.sessionTimeout || '30';
    }

    saveSecurityConfig() {
        const config = {
            require2FA: document.getElementById('require2FA').checked,
            passwordLength: document.getElementById('passwordLength').value,
            sessionTimeout: document.getElementById('sessionTimeout').value
        };
        
        localStorage.setItem('securityConfig', JSON.stringify(config));
        this.showToast('Security settings saved', 'success');
        this.logActivity('security_event', 'Updated security configuration');
    }

    loadBackups() {
        const container = document.getElementById('backupsList');
        if (!container) return;

        const backups = JSON.parse(localStorage.getItem('backups') || '[]');

        if (backups.length === 0) {
            container.innerHTML = '<p class="no-backups">No backups available</p>';
            return;
        }

        container.innerHTML = backups.map(backup => `
            <div class="backup-item">
                <div class="backup-info">
                    <i class="fas fa-database"></i>
                    <div>
                        <div class="backup-name">${backup.name}</div>
                        <div class="backup-meta">
                            ${this.formatDateTime(backup.timestamp)} • 
                            ${this.formatFileSize(backup.size)}
                        </div>
                    </div>
                </div>
                <div class="backup-actions">
                    <button onclick="adminPanel.downloadBackup('${backup.id}')" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="adminPanel.deleteBackup('${backup.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    createBackup() {
        const backupData = {
            users: this.users,
            tasks: JSON.parse(localStorage.getItem('tasks') || '[]'),
            badges: JSON.parse(localStorage.getItem('badges') || '[]'),
            focusSessions: JSON.parse(localStorage.getItem('focusSessions') || '[]'),
            activityLogs: this.activityLogs,
            timestamp: new Date().toISOString()
        };

        const backup = {
            id: this.generateBackupId(),
            name: `Backup_${new Date().toISOString().split('T')[0]}`,
            timestamp: new Date().toISOString(),
            size: JSON.stringify(backupData).length,
            data: backupData
        };

        const backups = JSON.parse(localStorage.getItem('backups') || '[]');
        backups.unshift(backup);
        
        // Keep only last 10 backups
        if (backups.length > 10) backups.pop();
        
        localStorage.setItem('backups', JSON.stringify(backups));
        
        this.loadBackups();
        this.logActivity('system_event', 'Created system backup');
        this.showToast('Backup created successfully', 'success');
    }

    backupDatabase() {
        this.createBackup();
    }

    downloadBackup(backupId) {
        const backups = JSON.parse(localStorage.getItem('backups') || '[]');
        const backup = backups.find(b => b.id === backupId);
        
        if (!backup) return;

        const blob = new Blob([JSON.stringify(backup.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${backup.name}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showToast('Backup downloaded', 'success');
    }

    deleteBackup(backupId) {
        if (!confirm('Delete this backup?')) return;

        const backups = JSON.parse(localStorage.getItem('backups') || '[]');
        const updated = backups.filter(b => b.id !== backupId);
        localStorage.setItem('backups', JSON.stringify(updated));
        
        this.loadBackups();
        this.showToast('Backup deleted', 'info');
    }

    restoreBackup() {
        const input = document.getElementById('restoreFile');
        const file = input.files[0];
        
        if (!file) {
            this.showToast('Please select a backup file', 'warning');
            return;
        }

        if (!confirm('Restoring will overwrite all current data. Continue?')) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const backupData = JSON.parse(e.target.result);
                
                // Restore data
                localStorage.setItem('users', JSON.stringify(backupData.users || []));
                localStorage.setItem('tasks', JSON.stringify(backupData.tasks || []));
                localStorage.setItem('badges', JSON.stringify(backupData.badges || []));
                localStorage.setItem('focusSessions', JSON.stringify(backupData.focusSessions || []));
                localStorage.setItem('activityLogs', JSON.stringify(backupData.activityLogs || []));
                
                this.loadData();
                this.loadDashboard();
                this.showToast('System restored successfully', 'success');
                this.logActivity('system_event', 'Restored system from backup');
            } catch (error) {
                this.showToast('Invalid backup file', 'error');
            }
        };
        reader.readAsText(file);
    }

    clearCache() {
        if (!confirm('Clear application cache?')) return;

        // Keep essential data
        const essentialData = {
            users: localStorage.getItem('users'),
            tasks: localStorage.getItem('tasks'),
            authToken: localStorage.getItem('authToken'),
            userData: localStorage.getItem('userData')
        };

        // Clear cache
        localStorage.clear();

        // Restore essential data
        Object.entries(essentialData).forEach(([key, value]) => {
            if (value) localStorage.setItem(key, value);
        });

        this.showToast('Cache cleared successfully', 'success');
        this.logActivity('system_event', 'Cleared application cache');
    }

    exportLogs() {
        const logs = this.getFilteredLogs();
        
        let csv = 'Timestamp,User,Action,Details,IP Address,Status\n';
        csv += logs.map(log => 
            `"${log.timestamp}","${log.userName}","${log.action}","${log.details}","${log.ipAddress}","${log.status}"`
        ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activity_logs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showToast('Logs exported successfully', 'success');
    }

    logActivity(action, details, status = 'success') {
        const log = {
            id: this.generateLogId(),
            timestamp: new Date().toISOString(),
            userId: this.currentUser?.id,
            userName: `${this.currentUser?.firstName} ${this.currentUser?.lastName}`,
            action: action,
            details: details,
            ipAddress: '127.0.0.1', // Mock IP
            status: status
        };

        this.activityLogs.push(log);
        
        // Keep only last 1000 logs
        if (this.activityLogs.length > 1000) {
            this.activityLogs = this.activityLogs.slice(-1000);
        }
        
        localStorage.setItem('activityLogs', JSON.stringify(this.activityLogs));
    }

    updatePagination() {
        const totalUsers = this.getFilteredUsers().length;
        const totalPages = Math.ceil(totalUsers / 10);
        
        const container = document.getElementById('usersPagination');
        if (!container) return;

        let paginationHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            paginationHTML += `
                <button class="page-btn ${i === 1 ? 'active' : ''}" onclick="adminPanel.goToPage(${i})">
                    ${i}
                </button>
            `;
        }
        
        container.innerHTML = paginationHTML;
    }

    goToPage(page) {
        // Implement pagination logic
        this.renderUsersTable();
    }

    updateDateTime() {
        const update = () => {
            const element = document.getElementById('currentDateTime');
            if (element) {
                element.textContent = new Date().toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                });
            }
        };
        
        update();
        setInterval(update, 1000);
    }

    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateBackupId() {
        return 'backup_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateLogId() {
        return 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatDateTime(dateString) {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return this.formatDate(dateString);
    }

    formatTimeAgo(dateString) {
        return this.formatTime(dateString);
    }

    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${this.getToastIcon(type)}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        window.location.href = 'login.html';
    }
}

// Initialize admin panel
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
    window.adminPanel = adminPanel;
});
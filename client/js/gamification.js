// Gamification Module - Badges, Streaks, Points System
class GamificationManager {
    constructor() {
        this.badges = [];
        this.userBadges = [];
        this.points = 0;
        this.level = 1;
        this.streak = 0;
        this.lastActiveDate = null;
        
        this.levelThresholds = [
            0, 100, 250, 500, 1000, 1750, 2750, 4000, 5500, 7500, 10000
        ];
        
        this.init();
    }

    init() {
        this.loadBadges();
        this.loadUserProgress();
        this.checkDailyStreak();
        this.setupEventListeners();
        this.updateUI();
    }

    loadBadges() {
        const badgesJson = localStorage.getItem('badges');
        if (badgesJson) {
            this.badges = JSON.parse(badgesJson);
        } else {
            this.initializeDefaultBadges();
        }
    }

    initializeDefaultBadges() {
        this.badges = [
            {
                id: 'first_task',
                name: 'First Step',
                description: 'Complete your first task',
                icon: '🎯',
                category: 'beginner',
                requirement: { type: 'tasks_completed', count: 1 },
                points: 10,
                unlocked: false
            },
            {
                id: 'task_master_5',
                name: 'Task Apprentice',
                description: 'Complete 5 tasks',
                icon: '📋',
                category: 'tasks',
                requirement: { type: 'tasks_completed', count: 5 },
                points: 25,
                unlocked: false
            },
            {
                id: 'task_master_25',
                name: 'Task Expert',
                description: 'Complete 25 tasks',
                icon: '📊',
                category: 'tasks',
                requirement: { type: 'tasks_completed', count: 25 },
                points: 50,
                unlocked: false
            },
            {
                id: 'task_master_100',
                name: 'Task Master',
                description: 'Complete 100 tasks',
                icon: '👑',
                category: 'tasks',
                requirement: { type: 'tasks_completed', count: 100 },
                points: 150,
                unlocked: false
            },
            {
                id: 'streak_3',
                name: 'On Fire',
                description: 'Maintain a 3-day streak',
                icon: '🔥',
                category: 'streak',
                requirement: { type: 'streak_days', count: 3 },
                points: 30,
                unlocked: false
            },
            {
                id: 'streak_7',
                name: 'Weekly Warrior',
                description: 'Maintain a 7-day streak',
                icon: '⚡',
                category: 'streak',
                requirement: { type: 'streak_days', count: 7 },
                points: 70,
                unlocked: false
            },
            {
                id: 'streak_30',
                name: 'Monthly Legend',
                description: 'Maintain a 30-day streak',
                icon: '🌟',
                category: 'streak',
                requirement: { type: 'streak_days', count: 30 },
                points: 300,
                unlocked: false
            },
            {
                id: 'early_bird',
                name: 'Early Bird',
                description: 'Complete a task before 9 AM',
                icon: '🌅',
                category: 'special',
                requirement: { type: 'early_completion', count: 1 },
                points: 20,
                unlocked: false
            },
            {
                id: 'night_owl',
                name: 'Night Owl',
                description: 'Complete a task after 10 PM',
                icon: '🦉',
                category: 'special',
                requirement: { type: 'late_completion', count: 1 },
                points: 20,
                unlocked: false
            },
            {
                id: 'focus_5',
                name: 'Deep Focus',
                description: 'Complete 5 focus sessions',
                icon: '🎯',
                category: 'focus',
                requirement: { type: 'focus_sessions', count: 5 },
                points: 40,
                unlocked: false
            },
            {
                id: 'focus_25',
                name: 'Zen Master',
                description: 'Complete 25 focus sessions',
                icon: '🧘',
                category: 'focus',
                requirement: { type: 'focus_sessions', count: 25 },
                points: 100,
                unlocked: false
            },
            {
                id: 'high_priority_10',
                name: 'Priority Handler',
                description: 'Complete 10 high priority tasks',
                icon: '⚠️',
                category: 'priority',
                requirement: { type: 'high_priority_completed', count: 10 },
                points: 60,
                unlocked: false
            },
            {
                id: 'perfect_week',
                name: 'Perfect Week',
                description: 'Complete all tasks for 7 days straight',
                icon: '🏆',
                category: 'achievement',
                requirement: { type: 'perfect_week', count: 1 },
                points: 150,
                unlocked: false
            },
            {
                id: 'category_explorer',
                name: 'Category Explorer',
                description: 'Create tasks in 5 different categories',
                icon: '🗂️',
                category: 'explorer',
                requirement: { type: 'categories_used', count: 5 },
                points: 35,
                unlocked: false
            },
            {
                id: 'file_uploader',
                name: 'File Master',
                description: 'Upload 10 files to tasks',
                icon: '📎',
                category: 'files',
                requirement: { type: 'files_uploaded', count: 10 },
                points: 45,
                unlocked: false
            },
            {
                id: 'productivity_guru',
                name: 'Productivity Guru',
                description: 'Reach Level 10',
                icon: '🎓',
                category: 'level',
                requirement: { type: 'level_reached', count: 10 },
                points: 200,
                unlocked: false
            },
            {
                id: 'speed_demon',
                name: 'Speed Demon',
                description: 'Complete a task within 1 hour of creation',
                icon: '⚡',
                category: 'speed',
                requirement: { type: 'quick_completion', count: 1 },
                points: 25,
                unlocked: false
            },
            {
                id: 'weekend_warrior',
                name: 'Weekend Warrior',
                description: 'Complete 5 tasks on weekends',
                icon: '🎉',
                category: 'weekend',
                requirement: { type: 'weekend_tasks', count: 5 },
                points: 30,
                unlocked: false
            },
            {
                id: 'consistent_50',
                name: 'Consistency King',
                description: 'Complete at least 1 task daily for 50 days',
                icon: '📅',
                category: 'consistency',
                requirement: { type: 'consistent_days', count: 50 },
                points: 250,
                unlocked: false
            },
            {
                id: 'legendary',
                name: 'Legendary',
                description: 'Unlock all other badges',
                icon: '🌈',
                category: 'ultimate',
                requirement: { type: 'all_badges', count: 19 },
                points: 500,
                unlocked: false
            }
        ];
        
        this.saveBadges();
    }

    loadUserProgress() {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        this.points = userData.points || 0;
        this.level = userData.level || 1;
        this.streak = userData.streak || 0;
        this.lastActiveDate = userData.lastActiveDate || null;
        
        // Load unlocked badges
        const unlockedBadgesJson = localStorage.getItem('unlockedBadges');
        if (unlockedBadgesJson) {
            this.userBadges = JSON.parse(unlockedBadgesJson);
            // Sync with badges array
            this.userBadges.forEach(badgeId => {
                const badge = this.badges.find(b => b.id === badgeId);
                if (badge) badge.unlocked = true;
            });
        }
    }

    saveBadges() {
        localStorage.setItem('badges', JSON.stringify(this.badges));
    }

    saveUserProgress() {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        userData.points = this.points;
        userData.level = this.level;
        userData.streak = this.streak;
        userData.lastActiveDate = this.lastActiveDate;
        localStorage.setItem('userData', JSON.stringify(userData));
        
        // Save unlocked badges
        const unlockedBadges = this.badges.filter(b => b.unlocked).map(b => b.id);
        localStorage.setItem('unlockedBadges', JSON.stringify(unlockedBadges));
    }

    setupEventListeners() {
        // Listen for task completion
        document.addEventListener('taskCompleted', (e) => {
            this.handleTaskCompletion(e.detail);
        });

        // Listen for focus session completion
        document.addEventListener('focusSessionCompleted', (e) => {
            this.handleFocusSession(e.detail);
        });

        // Listen for file upload
        document.addEventListener('fileUploaded', (e) => {
            this.handleFileUpload(e.detail);
        });
    }

    checkDailyStreak() {
        const today = new Date().toDateString();
        
        if (this.lastActiveDate) {
            const lastDate = new Date(this.lastActiveDate);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate.toDateString() === yesterday.toDateString()) {
                // Continued streak
                this.streak++;
                this.addPoints(5, 'Daily streak bonus');
                this.showToast(`🔥 ${this.streak} day streak! +5 points`, 'success');
            } else if (lastDate.toDateString() !== today) {
                // Streak broken
                if (this.streak > 0) {
                    this.showToast(`Streak broken at ${this.streak} days`, 'warning');
                }
                this.streak = 0;
            }
        }
        
        this.lastActiveDate = today;
        this.saveUserProgress();
        this.checkStreakBadges();
    }

    handleTaskCompletion(taskData) {
        const tasks = this.getTasks();
        const completedCount = tasks.filter(t => t.status === 'completed').length;
        
        // Check task count badges
        this.checkBadge('tasks_completed', completedCount);
        
        // Check high priority tasks
        const highPriorityCompleted = tasks.filter(t => 
            t.status === 'completed' && t.priority === 'high'
        ).length;
        this.checkBadge('high_priority_completed', highPriorityCompleted);
        
        // Check early/late completion
        const completionHour = new Date().getHours();
        if (completionHour < 9) {
            this.checkBadge('early_completion', 1);
        }
        if (completionHour >= 22) {
            this.checkBadge('late_completion', 1);
        }
        
        // Check quick completion
        if (taskData.createdAt) {
            const created = new Date(taskData.createdAt);
            const completed = new Date();
            const hoursDiff = (completed - created) / (1000 * 60 * 60);
            
            if (hoursDiff <= 1) {
                this.checkBadge('quick_completion', 1);
            }
        }
        
        // Check weekend tasks
        const dayOfWeek = new Date().getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            const weekendTasks = tasks.filter(t => {
                const date = new Date(t.completedAt);
                return t.status === 'completed' && (date.getDay() === 0 || date.getDay() === 6);
            }).length;
            this.checkBadge('weekend_tasks', weekendTasks);
        }
        
        // Check categories used
        const categories = new Set(tasks.map(t => t.category).filter(Boolean));
        this.checkBadge('categories_used', categories.size);
        
        // Check perfect week
        this.checkPerfectWeek();
    }

    handleFocusSession(sessionData) {
        const sessions = this.getFocusSessions();
        this.checkBadge('focus_sessions', sessions.length);
        
        // Add points for focus session
        this.addPoints(5, 'Focus session completed');
    }

    handleFileUpload(fileData) {
        const tasks = this.getTasks();
        const tasksWithFiles = tasks.filter(t => t.attachment).length;
        this.checkBadge('files_uploaded', tasksWithFiles);
    }

    checkBadge(type, currentValue) {
        const relevantBadges = this.badges.filter(b => 
            !b.unlocked && b.requirement.type === type && currentValue >= b.requirement.count
        );
        
        relevantBadges.forEach(badge => {
            this.unlockBadge(badge);
        });
        
        // Check if all badges unlocked
        const unlockedCount = this.badges.filter(b => b.unlocked).length;
        if (unlockedCount === this.badges.length - 1) {
            const legendaryBadge = this.badges.find(b => b.id === 'legendary');
            if (legendaryBadge && !legendaryBadge.unlocked) {
                this.unlockBadge(legendaryBadge);
            }
        }
    }

    checkStreakBadges() {
        this.checkBadge('streak_days', this.streak);
    }

    checkPerfectWeek() {
        const tasks = this.getTasks();
        const last7Days = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            last7Days.push(date);
        }
        
        let perfectDays = 0;
        last7Days.forEach(date => {
            const dayTasks = tasks.filter(t => {
                const taskDate = new Date(t.dueDate);
                taskDate.setHours(0, 0, 0, 0);
                return taskDate.getTime() === date.getTime();
            });
            
            const completedTasks = dayTasks.filter(t => t.status === 'completed');
            
            if (dayTasks.length > 0 && dayTasks.length === completedTasks.length) {
                perfectDays++;
            }
        });
        
        if (perfectDays >= 7) {
            this.checkBadge('perfect_week', 1);
        }
    }

    unlockBadge(badge) {
        if (badge.unlocked) return;
        
        badge.unlocked = true;
        badge.unlockedAt = new Date().toISOString();
        
        // Add points
        this.addPoints(badge.points, `Unlocked badge: ${badge.name}`);
        
        // Save progress
        this.saveBadges();
        this.saveUserProgress();
        
        // Show celebration modal
        this.showBadgeUnlockModal(badge);
        
        // Update UI
        this.updateUI();
        
        // Log achievement
        this.logAchievement(badge);
    }

    showBadgeUnlockModal(badge) {
        const modal = document.getElementById('badgeUnlockModal');
        if (!modal) return;
        
        document.getElementById('badgeUnlockTitle').textContent = '🏆 Achievement Unlocked!';
        document.getElementById('badgeUnlockMessage').textContent = badge.description;
        
        const badgeDisplay = document.getElementById('unlockedBadgeDisplay');
        badgeDisplay.innerHTML = `
            <div class="unlocked-badge">
                <div class="badge-icon-large">${badge.icon}</div>
                <h3>${badge.name}</h3>
                <p>+${badge.points} points</p>
            </div>
        `;
        
        modal.classList.add('show');
        
        // Play celebration animation
        this.playCelebration();
        
        // Close button
        document.getElementById('closeBadgeModal').onclick = () => {
            modal.classList.remove('show');
        };
        
        // Auto close after 5 seconds
        setTimeout(() => {
            modal.classList.remove('show');
        }, 5000);
    }

    playCelebration() {
        // Create confetti effect
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
            
            setTimeout(() => {
                confetti({
                    particleCount: 50,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }
                });
                confetti({
                    particleCount: 50,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }
                });
            }, 200);
        }
        
        // Play sound (optional)
        // const audio = new Audio('assets/sounds/achievement.mp3');
        // audio.play().catch(() => {});
    }

    addPoints(points, reason = '') {
        this.points += points;
        
        // Check level up
        const newLevel = this.calculateLevel();
        if (newLevel > this.level) {
            this.levelUp(newLevel);
        }
        
        this.saveUserProgress();
        this.updatePointsDisplay();
        
        // Show points notification
        this.showToast(`+${points} points! ${reason}`, 'success');
        
        // Check level-based badges
        this.checkBadge('level_reached', this.level);
    }

    calculateLevel() {
        for (let i = this.levelThresholds.length - 1; i >= 0; i--) {
            if (this.points >= this.levelThresholds[i]) {
                return i + 1;
            }
        }
        return 1;
    }

    levelUp(newLevel) {
        const oldLevel = this.level;
        this.level = newLevel;
        
        // Level up rewards
        const bonusPoints = newLevel * 10;
        this.points += bonusPoints;
        
        // Show level up modal
        this.showLevelUpModal(oldLevel, newLevel, bonusPoints);
        
        // Update UI
        this.updateLevelDisplay();
    }

    showLevelUpModal(oldLevel, newLevel, bonusPoints) {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content level-up">
                <div class="level-up-animation">
                    <span class="old-level">${oldLevel}</span>
                    <i class="fas fa-arrow-right"></i>
                    <span class="new-level">${newLevel}</span>
                </div>
                <h2>Level Up! 🎉</h2>
                <p>Congratulations! You've reached Level ${newLevel}!</p>
                <p class="bonus">+${bonusPoints} bonus points!</p>
                <button class="btn-primary" onclick="this.closest('.modal').remove()">
                    Awesome!
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        setTimeout(() => modal.remove(), 5000);
    }

    updateUI() {
        this.updatePointsDisplay();
        this.updateLevelDisplay();
        this.updateStreakDisplay();
        this.renderBadges();
    }

    updatePointsDisplay() {
        const pointsElements = ['totalPoints', 'userPoints'];
        pointsElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = this.points.toLocaleString();
            }
        });
        
        // Update progress bar
        const currentLevelThreshold = this.levelThresholds[this.level - 1] || 0;
        const nextLevelThreshold = this.levelThresholds[this.level] || currentLevelThreshold + 1000;
        const progress = ((this.points - currentLevelThreshold) / (nextLevelThreshold - currentLevelThreshold)) * 100;
        
        const progressBar = document.getElementById('productivityProgress');
        if (progressBar) {
            progressBar.style.width = `${Math.min(progress, 100)}%`;
        }
    }

    updateLevelDisplay() {
        const levelElements = ['currentLevel', 'userLevel'];
        levelElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = `Level ${this.level}`;
            }
        });
    }

    updateStreakDisplay() {
        const streakElement = document.getElementById('streakCount');
        if (streakElement) {
            streakElement.textContent = this.streak;
        }
        
        // Update streak calendar
        this.renderStreakCalendar();
    }

    renderStreakCalendar() {
        const calendar = document.getElementById('streakCalendar');
        if (!calendar) return;
        
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date);
        }
        
        calendar.innerHTML = days.map((date, index) => {
            const isCompleted = index >= (7 - this.streak);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })[0];
            
            return `
                <div class="streak-day ${isCompleted ? 'completed' : ''}">
                    ${dayName}
                </div>
            `;
        }).join('');
    }

    renderBadges() {
        const badgesGrid = document.getElementById('badgesGrid');
        if (!badgesGrid) return;
        
        // Group badges by category
        const categories = {};
        this.badges.forEach(badge => {
            if (!categories[badge.category]) {
                categories[badge.category] = [];
            }
            categories[badge.category].push(badge);
        });
        
        badgesGrid.innerHTML = '';
        
        Object.entries(categories).forEach(([category, badges]) => {
            const categorySection = document.createElement('div');
            categorySection.className = 'badge-category';
            categorySection.innerHTML = `
                <h3 class="category-title">
                    ${this.getCategoryIcon(category)} ${this.formatCategoryName(category)}
                </h3>
                <div class="badges-row">
                    ${badges.map(badge => this.renderBadgeCard(badge)).join('')}
                </div>
            `;
            badgesGrid.appendChild(categorySection);
        });
        
        // Update stats
        const earnedBadges = this.badges.filter(b => b.unlocked).length;
        const totalBadges = this.badges.length;
        
        document.getElementById('earnedBadges').textContent = earnedBadges;
        document.getElementById('totalBadges').textContent = totalBadges;
        
        const progressBar = document.getElementById('badgeProgress');
        if (progressBar) {
            progressBar.style.width = `${(earnedBadges / totalBadges) * 100}%`;
        }
    }

    renderBadgeCard(badge) {
        return `
            <div class="badge-card ${badge.unlocked ? 'unlocked' : 'locked'}" 
                 data-badge-id="${badge.id}">
                ${!badge.unlocked ? '<i class="fas fa-lock badge-locked-overlay"></i>' : ''}
                <div class="badge-icon">${badge.icon}</div>
                <div class="badge-name">${badge.name}</div>
                <div class="badge-description">${badge.description}</div>
                ${badge.unlocked ? `
                    <div class="badge-unlocked-date">
                        Unlocked ${this.formatDate(badge.unlockedAt)}
                    </div>
                ` : `
                    <div class="badge-progress">
                        ${this.getBadgeProgress(badge)}
                    </div>
                `}
                <div class="badge-points">+${badge.points} pts</div>
            </div>
        `;
    }

    getBadgeProgress(badge) {
        const currentValue = this.getRequirementCurrentValue(badge.requirement.type);
        const required = badge.requirement.count;
        const percentage = Math.min((currentValue / required) * 100, 100);
        
        return `
            <div class="progress-bar-container small">
                <div class="progress-bar" style="width: ${percentage}%"></div>
            </div>
            <span class="progress-text">${currentValue}/${required}</span>
        `;
    }

    getRequirementCurrentValue(type) {
        const tasks = this.getTasks();
        
        switch(type) {
            case 'tasks_completed':
                return tasks.filter(t => t.status === 'completed').length;
            case 'streak_days':
                return this.streak;
            case 'focus_sessions':
                return this.getFocusSessions().length;
            case 'high_priority_completed':
                return tasks.filter(t => t.status === 'completed' && t.priority === 'high').length;
            case 'files_uploaded':
                return tasks.filter(t => t.attachment).length;
            case 'categories_used':
                return new Set(tasks.map(t => t.category).filter(Boolean)).size;
            case 'level_reached':
                return this.level;
            default:
                return 0;
        }
    }

    getCategoryIcon(category) {
        const icons = {
            beginner: '🌱',
            tasks: '📋',
            streak: '🔥',
            special: '✨',
            focus: '🎯',
            priority: '⚠️',
            achievement: '🏆',
            explorer: '🗺️',
            files: '📁',
            level: '📈',
            speed: '⚡',
            weekend: '🎊',
            consistency: '📅',
            ultimate: '🌈'
        };
        return icons[category] || '📌';
    }

    formatCategoryName(category) {
        return category.charAt(0).toUpperCase() + category.slice(1);
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    logAchievement(badge) {
        const logs = JSON.parse(localStorage.getItem('achievementLogs') || '[]');
        logs.push({
            type: 'badge_unlocked',
            badgeId: badge.id,
            badgeName: badge.name,
            points: badge.points,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('achievementLogs', JSON.stringify(logs));
    }

    getTasks() {
        return JSON.parse(localStorage.getItem('tasks') || '[]');
    }

    getFocusSessions() {
        return JSON.parse(localStorage.getItem('focusSessions') || '[]');
    }

    showToast(message, type = 'info') {
        if (typeof window.app !== 'undefined' && window.app.showToast) {
            window.app.showToast(message, type);
        }
    }

    // Public methods for external use
    awardTaskCompletion(task) {
        const basePoints = 10;
        let bonusPoints = 0;
        
        if (task.priority === 'high') bonusPoints += 5;
        if (task.priority === 'medium') bonusPoints += 2;
        
        const totalPoints = basePoints + bonusPoints;
        this.addPoints(totalPoints, `Completed: ${task.title}`);
        
        this.handleTaskCompletion(task);
    }

    awardFocusSession(duration) {
        const points = Math.floor(duration / 5); // 5 points per 5 minutes
        this.addPoints(points, 'Focus session completed');
        this.handleFocusSession({ duration });
    }

    getProgress() {
        return {
            points: this.points,
            level: this.level,
            streak: this.streak,
            badges: this.badges.filter(b => b.unlocked).length,
            totalBadges: this.badges.length,
            nextLevelPoints: this.levelThresholds[this.level] || this.points + 1000
        };
    }

    resetProgress() {
        if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            this.points = 0;
            this.level = 1;
            this.streak = 0;
            this.badges.forEach(b => b.unlocked = false);
            
            this.saveBadges();
            this.saveUserProgress();
            this.updateUI();
            
            this.showToast('Progress reset successfully', 'info');
        }
    }
}

// Initialize gamification manager
let gamificationManager;
document.addEventListener('DOMContentLoaded', () => {
    gamificationManager = new GamificationManager();
    window.gamificationManager = gamificationManager;
});

// Global functions
function addPoints(points, reason) {
    if (gamificationManager) {
        gamificationManager.addPoints(points, reason);
    }
}

function checkAchievements() {
    if (gamificationManager) {
        const tasks = gamificationManager.getTasks();
        gamificationManager.handleTaskCompletion({});
    }
}

function loadBadges() {
    if (gamificationManager) {
        gamificationManager.renderBadges();
    }
}

function getGamificationStats() {
    return gamificationManager ? gamificationManager.getProgress() : null;
}

// Confetti library (simplified version)
function confetti(options) {
    // Simple confetti implementation
    const defaults = {
        particleCount: 50,
        spread: 50,
        origin: { x: 0.5, y: 0.5 }
    };
    
    const config = { ...defaults, ...options };
    
    for (let i = 0; i < config.particleCount; i++) {
        createParticle(config);
    }
}

function createParticle(config) {
    const particle = document.createElement('div');
    particle.className = 'confetti-particle';
    
    const colors = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.left = (config.origin.x * 100) + '%';
    particle.style.top = (config.origin.y * 100) + '%';
    
    document.body.appendChild(particle);
    
    const angle = Math.random() * Math.PI * 2;
    const velocity = config.spread * (0.5 + Math.random() * 0.5);
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity - 2;
    
    let x = config.origin.x * window.innerWidth;
    let y = config.origin.y * window.innerHeight;
    let rotation = 0;
    let rotationSpeed = (Math.random() - 0.5) * 10;
    
    const animate = () => {
        x += vx;
        y += vy;
        vy += 0.15; // gravity
        rotation += rotationSpeed;
        
        particle.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
        
        if (y < window.innerHeight + 100) {
            requestAnimationFrame(animate);
        } else {
            particle.remove();
        }
    };
    
    requestAnimationFrame(animate);
}

// Add confetti styles
const style = document.createElement('style');
style.textContent = `
    .confetti-particle {
        position: fixed;
        width: 8px;
        height: 8px;
        border-radius: 2px;
        pointer-events: none;
        z-index: 9999;
    }
    
    .badge-card {
        position: relative;
        transition: transform 0.3s ease;
    }
    
    .badge-card:hover {
        transform: translateY(-4px);
    }
    
    .badge-icon-large {
        font-size: 64px;
        margin-bottom: 16px;
    }
    
    .level-up-animation {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        font-size: 48px;
        font-weight: bold;
        margin: 20px 0;
    }
    
    .old-level {
        color: var(--text-secondary);
    }
    
    .new-level {
        color: var(--success-color);
        animation: pulse 1s ease infinite;
    }
    
    .bonus {
        color: var(--warning-color);
        font-size: 18px;
        font-weight: 600;
    }
`;
document.head.appendChild(style);
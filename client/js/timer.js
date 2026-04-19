class PomodoroTimer {
    constructor() { this.modes = { focus: 1500, shortBreak: 300, longBreak: 900 }; this.currentMode = 'focus'; this.timeLeft = 1500; this.isRunning = false; this.sessions = JSON.parse(localStorage.getItem('focusSessions') || '[]'); this.init(); }
    init() { this.setupListeners(); this.updateDisplay(); this.updateStats(); this.renderHistory(); }
    setupListeners() {
        document.getElementById('startTimer')?.addEventListener('click', () => this.start());
        document.getElementById('pauseTimer')?.addEventListener('click', () => this.pause());
        document.getElementById('resetTimer')?.addEventListener('click', () => this.reset());
        document.querySelectorAll('.mode-btn').forEach(b => b.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode)));
    }
    start() { if (this.isRunning) return; this.isRunning = true; this.timer = setInterval(() => this.tick(), 1000); }
    pause() { this.isRunning = false; if (this.timer) clearInterval(this.timer); }
    reset() { this.pause(); this.timeLeft = this.modes[this.currentMode]; this.updateDisplay(); this.updateProgress(); }
    tick() { if (this.timeLeft > 0) { this.timeLeft--; this.updateDisplay(); this.updateProgress(); } else this.completeSession(); }
    completeSession() {
        this.pause();
        if (this.currentMode === 'focus') { this.sessions.push({ mode: 'focus', startTime: new Date().toISOString() }); localStorage.setItem('focusSessions', JSON.stringify(this.sessions)); const user = JSON.parse(localStorage.getItem('userData') || '{}'); user.points = (user.points || 0) + 5; localStorage.setItem('userData', JSON.stringify(user)); }
        this.updateStats(); this.renderHistory(); window.app?.showToast('Session complete!', 'success');
        this.switchMode(this.currentMode === 'focus' ? 'shortBreak' : 'focus');
    }
    switchMode(mode) { this.currentMode = mode; this.timeLeft = this.modes[mode]; this.updateDisplay(); this.updateProgress(); document.querySelectorAll('.mode-btn').forEach(b => { b.classList.remove('active'); if (b.dataset.mode === mode) b.classList.add('active'); }); document.getElementById('timerMode').textContent = mode === 'focus' ? 'Focus Time' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'; }
    updateDisplay() { const d = document.getElementById('timerDisplay'); if (d) { const m = Math.floor(this.timeLeft / 60), s = this.timeLeft % 60; d.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`; } }
    updateProgress() { const c = document.getElementById('timerProgress'); if (c) { const p = ((this.modes[this.currentMode] - this.timeLeft) / this.modes[this.currentMode]) * 879.6; c.style.strokeDashoffset = 879.6 - p; } }
    getTodaySessions() { const today = new Date().toDateString(); return this.sessions.filter(s => s.mode === 'focus' && new Date(s.startTime).toDateString() === today).length; }
    updateStats() { const today = this.getTodaySessions(); document.getElementById('focusSessions').textContent = today; document.getElementById('focusPoints').textContent = today * 5; }
    renderHistory() {
        const c = document.getElementById('focusSessionsList'); if (!c) return;
        const today = new Date().toDateString(); const sessions = this.sessions.filter(s => new Date(s.startTime).toDateString() === today);
        if (sessions.length === 0) { c.innerHTML = `<div class="empty-state"><i class="fas fa-clock"></i><p>No sessions today</p></div>`; return; }
        c.innerHTML = sessions.slice(-5).reverse().map(s => `<div class="session-item"><i class="fas fa-check-circle" style="color:#10b981"></i><span>${new Date(s.startTime).toLocaleTimeString()}</span><span style="margin-left:auto">+5 pts</span></div>`).join('');
    }
}
let timer;
document.addEventListener('DOMContentLoaded', () => { timer = new PomodoroTimer(); window.timer = timer; });
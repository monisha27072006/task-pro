class AuthManager {
    constructor() {
        this.tokenKey = 'authToken';
        this.userKey = 'userData';
        this.usersKey = 'registeredUsers';
        this.init();
    }

    init() {
        this.initializeDefaultUsers();
        this.setupEventListeners();
        this.checkAuthState();
    }

    initializeDefaultUsers() {
        let users = JSON.parse(localStorage.getItem(this.usersKey) || '[]');
        if (users.length === 0) {
            users = [
                { id: '1', firstName: 'Monisha', lastName: '', email: 'monisha@example.com', username: 'monisha', password: 'password123', role: 'user', points: 0, level: 1, createdAt: new Date().toISOString() },
                { id: '2', firstName: 'Admin', lastName: '', email: 'admin@taskflow.com', username: 'admin', password: 'admin123', role: 'admin', points: 0, level: 1, createdAt: new Date().toISOString() }
            ];
            localStorage.setItem(this.usersKey, JSON.stringify(users));
        }
    }

    setupEventListeners() {
        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm')?.addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('regPassword')?.addEventListener('input', (e) => this.checkPasswordStrength(e.target.value));
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const users = JSON.parse(localStorage.getItem(this.usersKey) || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const userData = { ...user };
            delete userData.password;
            localStorage.setItem(this.tokenKey, 'auth_' + Date.now());
            localStorage.setItem(this.userKey, JSON.stringify(userData));
            this.showToast('Login successful!', 'success');
            setTimeout(() => window.location.href = user.role === 'admin' ? 'admin-panel.html' : 'index.html', 500);
        } else {
            this.showToast('Invalid email or password', 'error');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');

        if (password !== confirmPassword) { this.showToast('Passwords do not match', 'error'); return; }
        if (password.length < 6) { this.showToast('Password must be at least 6 characters', 'error'); return; }

        const users = JSON.parse(localStorage.getItem(this.usersKey) || '[]');
        const email = formData.get('email');
        
        if (users.find(u => u.email === email)) { this.showToast('Email already registered', 'error'); return; }

        const newUser = {
            id: Date.now().toString(),
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: email,
            username: formData.get('username'),
            password: password,
            role: 'user',
            points: 0,
            level: 1,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(this.usersKey, JSON.stringify(users));

        const userData = { ...newUser };
        delete userData.password;
        localStorage.setItem(this.tokenKey, 'auth_' + Date.now());
        localStorage.setItem(this.userKey, JSON.stringify(userData));
        
        this.showToast('Registration successful!', 'success');
        setTimeout(() => window.location.href = 'index.html', 500);
    }

    checkPasswordStrength(password) {
        const strengthBar = document.getElementById('strengthBar');
        const strengthText = document.getElementById('strengthText');
        if (!strengthBar || !strengthText) return;

        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;

        const percentage = (strength / 4) * 100;
        strengthBar.style.width = `${percentage}%`;
        strengthBar.style.background = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'][strength] || '#ef4444';
        strengthText.textContent = `Password strength: ${['Weak', 'Fair', 'Good', 'Strong'][strength] || 'Weak'}`;
    }

    checkAuthState() {
        const token = localStorage.getItem(this.tokenKey);
        const userData = localStorage.getItem(this.userKey);
        if (token && userData) {
            const path = window.location.pathname.toLowerCase();
            if (path.includes('login.html') || path.includes('register.html')) {
                const user = JSON.parse(userData);
                window.location.href = user.role === 'admin' ? 'admin-panel.html' : 'index.html';
            }
        }
    }

    showToast(message, type) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => { new AuthManager(); });
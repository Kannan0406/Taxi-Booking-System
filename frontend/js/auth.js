const AuthModule = {
    init() {
        this.showView = (viewName) => {
            document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
            const view = document.getElementById(viewName);
            if (view) {
                view.classList.remove('hidden');
            }
        };

        document.getElementById('showSignup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showView('signupView');
        });

        document.getElementById('showLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showView('loginView');
        });

        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('signupForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });

        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            this.handleLogout();
        });
    },

    async handleSignup() {
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const phone = document.getElementById('signupPhone').value.trim();
        const password = document.getElementById('signupPassword').value;

        if (!name || !email || !phone || !password) {
            if (typeof showToast === 'function') {
                showToast('Please fill all fields', 'error');
            }
            return;
        }

        if (password.length < 6) {
            if (typeof showToast === 'function') {
                showToast('Password must be at least 6 characters', 'error');
            }
            return;
        }

        try {
            const data = await ApiService.signup({ name, email, phone, password });
            if (data.success && data.token) {
                localStorage.setItem('taxi_token', data.token);
                AppState.setState({
                    token: data.token,
                    user: data.user
                });
                this.showView('dashboardView');
                if (typeof initDashboard === 'function') initDashboard();
                if (typeof showToast === 'function') showToast('Account created successfully!', 'success');
            }
        } catch (error) {
            if (typeof showToast === 'function') {
                showToast(error.message || 'Signup failed', 'error');
            }
        }
    },

    async handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            if (typeof showToast === 'function') {
                showToast('Please enter email and password', 'error');
            }
            return;
        }

        try {
            const data = await ApiService.login({ email, password });
            if (data.success && data.token) {
                localStorage.setItem('taxi_token', data.token);
                AppState.setState({
                    token: data.token,
                    user: data.user
                });
                this.showView('dashboardView');
                if (typeof initDashboard === 'function') initDashboard();
                if (typeof showToast === 'function') showToast('Welcome back!', 'success');
            }
        } catch (error) {
            if (typeof showToast === 'function') {
                showToast(error.message || 'Login failed', 'error');
            }
        }
    },

    handleLogout() {
        AppState.logout();
        this.showView('loginView');
        if (typeof showToast === 'function') showToast('Logged out successfully', 'info');
    },

    async checkAuth() {
        const token = AppState.getState().token;
        if (!token) {
            this.showView('loginView');
            return;
        }

        try {
            const user = await ApiService.getProfile();
            AppState.setState({ user });
            document.getElementById('userNameDisplay').textContent = user.name || user.email;
            this.showView('dashboardView');
            if (typeof initDashboard === 'function') initDashboard();
        } catch (error) {
            AppState.logout();
            this.showView('loginView');
        }
    }
};

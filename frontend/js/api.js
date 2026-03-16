const API_BASE = 'http://localhost:8080/api';

const ApiService = {
    async request(endpoint, options = {}) {
        const state = AppState.getState();
        const headers = {
            'Content-Type': 'application/json',
            ...(state.token ? { 'Authorization': `Bearer ${state.token}` } : {}),
            ...options.headers,
        };
        
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers,
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP ${response.status}`);
            }
            
            return data;
        } catch (error) {
            if (error.message.includes('Failed to fetch')) {
                throw new Error('Cannot connect to server. Please ensure the backend is running.');
            }
            throw error;
        }
    },
    
    // Auth
    async signup(data) {
        return this.request('/auth/signup', { method: 'POST', body: JSON.stringify(data) });
    },
    
    async login(data) {
        return this.request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    },
    
    async getProfile() {
        return this.request('/auth/profile');
    },
    
    // Taxis
    async getNearbyTaxis(lat, lng) {
        return this.request(`/taxis/nearby?lat=${lat}&lng=${lng}`);
    },
    
    // Bookings
    async createBooking(data) {
        return this.request('/bookings', { method: 'POST', body: JSON.stringify(data) });
    },
    
    async getBookingHistory() {
        return this.request('/bookings/history');
    },
    
    async cancelBooking(id) {
        return this.request(`/bookings/${id}/cancel`, { method: 'PUT' });
    },
};

const AppState = {
    _state: {
        user: null,
        token: localStorage.getItem('taxi_token') || null,
        currentLocation: null,
        taxis: [],
        recommendation: null,
        activeBooking: null,
        bookingHistory: [],
        selectedTaxi: null,
        isLoading: false,
    },
    _listeners: [],
    
    getState() {
        return { ...this._state };
    },
    
    setState(updates) {
        this._state = { ...this._state, ...updates };
        this._notify();
    },
    
    subscribe(listener) {
        this._listeners.push(listener);
        return () => {
            this._listeners = this._listeners.filter(l => l !== listener);
        };
    },
    
    _notify() {
        this._listeners.forEach(listener => listener(this._state));
    },
    
    isAuthenticated() {
        return !!this._state.token;
    },
    
    logout() {
        localStorage.removeItem('taxi_token');
        this._state = {
            user: null,
            token: null,
            currentLocation: null,
            taxis: [],
            recommendation: null,
            activeBooking: null,
            bookingHistory: [],
            selectedTaxi: null,
            isLoading: false,
        };
        this._notify();
    }
};

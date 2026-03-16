// ========== Utility Functions ==========
function getVehicleIcon(type) {
    const icons = {
        auto: 'fa-motorcycle',
        mini: 'fa-car',
        sedan: 'fa-car',
        suv: 'fa-truck',
        premium: 'fa-gem'
    };
    const t = (type || 'sedan').toLowerCase();
    return icons[t] || 'fa-car';
}

function formatCurrency(amount) {
    return '₹' + (parseFloat(amount) || 0).toFixed(2);
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStarRating(rating) {
    const r = parseFloat(rating) || 0;
    let html = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= r) html += '<i class="fas fa-star" style="color: var(--accent)"></i>';
        else if (i - 0.5 <= r) html += '<i class="fas fa-star-half-alt" style="color: var(--accent)"></i>';
        else html += '<i class="far fa-star" style="color: var(--accent); opacity: 0.5"></i>';
    }
    return html;
}

// ========== Toast ==========
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ========== Loading ==========
function setLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.toggle('hidden', !show);
}

// ========== Dashboard Init ==========
function initDashboard() {
    const user = AppState.getState().user;
    if (user) {
        document.getElementById('userNameDisplay').textContent = user.name || user.email;
    }
    MapModule.initMap();
    MapModule.detectLocation().then(loc => {
        document.getElementById('locationText').textContent = `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`;
    });
    loadBookingHistory();
    setupEventListeners();
}

// ========== Event Listeners ==========
function setupEventListeners() {
    document.getElementById('refreshLocationBtn')?.addEventListener('click', async () => {
        setLoading(true);
        await MapModule.detectLocation();
        const loc = AppState.getState().currentLocation;
        document.getElementById('locationText').textContent = loc ? `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : 'Detecting...';
        setLoading(false);
    });

    document.getElementById('findTaxisBtn')?.addEventListener('click', findNearbyTaxis);

    document.getElementById('historyToggle')?.addEventListener('click', () => {
        document.getElementById('historyContent').classList.toggle('expanded');
        document.getElementById('historyContent').classList.toggle('collapsed');
    });

    document.getElementById('closeBookingModal')?.addEventListener('click', () => {
        document.getElementById('bookingModal').classList.add('hidden');
    });

    document.getElementById('confirmBookingBtn')?.addEventListener('click', confirmBooking);

    document.getElementById('bookingModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'bookingModal') {
            document.getElementById('bookingModal').classList.add('hidden');
        }
    });
}

// ========== Find Taxis ==========
async function findNearbyTaxis() {
    const loc = AppState.getState().currentLocation;
    if (!loc) {
        showToast('Please wait for location or refresh', 'error');
        return;
    }

    setLoading(true);
    try {
        const data = await ApiService.getNearbyTaxis(loc.lat, loc.lng);
        AppState.setState({
            taxis: data.taxis || [],
            recommendation: data.recommendation || null
        });

        MapModule.displayTaxis(data.taxis, data.recommendation);
        renderTaxiCards(data.taxis, data.recommendation);
        renderRecommendation(data.recommendation, data.taxis);

        document.getElementById('recommendationBanner').classList.toggle('hidden', !data.recommendation);
        document.getElementById('taxiGrid').classList.remove('hidden');

        showToast(`Found ${(data.taxis || []).length} taxis nearby`, 'success');
    } catch (error) {
        showToast(error.message || 'Failed to find taxis', 'error');
    } finally {
        setLoading(false);
    }
}

// ========== Render Taxi Cards ==========
function renderTaxiCards(taxis, recommendation) {
    const container = document.getElementById('taxiCards');
    container.innerHTML = '';

    if (!taxis || taxis.length === 0) {
        container.innerHTML = '<p class="history-empty">No taxis found nearby.</p>';
        return;
    }

    const ids = {
        best: recommendation?.bestOverallTaxiId,
        nearest: recommendation?.nearestTaxiId,
        cheapest: recommendation?.cheapestTaxiId
    };

    taxis.forEach((taxi, index) => {
        const type = (taxi.vehicleType || 'Sedan').toLowerCase();
        const card = document.createElement('div');
        card.className = `taxi-card ${type}`;
        card.dataset.taxiId = taxi.id;
        card.style.animationDelay = `${index * 0.05}s`;

        let badges = '';
        if (ids.best === taxi.id) badges += '<span class="badge badge-best">Best Overall</span>';
        if (ids.nearest === taxi.id) badges += '<span class="badge badge-nearest">Nearest</span>';
        if (ids.cheapest === taxi.id) badges += '<span class="badge badge-cheapest">Cheapest</span>';
        if (taxi.graphScore != null) badges += `<span class="badge badge-score">Score: ${taxi.graphScore}</span>`;

        card.innerHTML = `
            <div class="taxi-card-header">
                <div class="taxi-card-type ${type}">
                    <i class="fas ${getVehicleIcon(type)}"></i>
                    <span class="taxi-card-driver">${taxi.driverName}</span>
                </div>
                <div class="taxi-card-badges">${badges}</div>
            </div>
            <div class="taxi-card-details">
                <div class="taxi-card-detail">
                    <span class="taxi-card-rating">${getStarRating(taxi.rating)}</span>
                    <span>${(taxi.rating || 0).toFixed(1)}</span>
                </div>
                <div class="taxi-card-detail">${taxi.vehicleNumber}</div>
                <div class="taxi-card-detail">${(taxi.distanceFromUser || 0).toFixed(2)} km away</div>
                <div class="taxi-card-detail">${formatCurrency(taxi.pricePerKm)}/km</div>
            </div>
            <div class="taxi-card-fare">Est. ${formatCurrency(taxi.estimatedFare)}</div>
            <button class="btn btn-primary book-btn" data-taxi-id="${taxi.id}">Book Now</button>
        `;

        card.querySelector('.book-btn').addEventListener('click', () => showBookingModal(taxi));
        container.appendChild(card);
    });
}

// ========== Render Recommendation ==========
function renderRecommendation(recommendation, taxis) {
    const grid = document.getElementById('recommendationGrid');
    grid.innerHTML = '';

    if (!recommendation || !taxis) return;

    const findTaxi = (id) => taxis.find(t => t.id === id);

    const items = [
        { key: 'bestOverall', label: 'Best Overall', cls: 'best', taxiId: recommendation.bestOverallTaxiId, reason: recommendation.bestOverallReason },
        { key: 'nearest', label: 'Nearest', cls: 'nearest', taxiId: recommendation.nearestTaxiId, reason: recommendation.nearestReason },
        { key: 'cheapest', label: 'Cheapest', cls: 'cheapest', taxiId: recommendation.cheapestTaxiId, reason: recommendation.cheapestReason }
    ];

    items.forEach(item => {
        const taxi = findTaxi(item.taxiId);
        if (!taxi) return;

        const div = document.createElement('div');
        div.className = `recommendation-card ${item.cls}`;
        div.innerHTML = `
            <h4>${item.label}</h4>
            <div class="taxi-name">${taxi.driverName} - ${taxi.vehicleType}</div>
            <div class="reason">${item.reason || '-'}</div>
        `;
        grid.appendChild(div);
    });
}

// ========== Booking Modal ==========
function showBookingModal(taxi) {
    const loc = AppState.getState().currentLocation;
    const pickupAddr = loc ? `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : 'Your location';

    document.getElementById('bookingTaxiInfo').innerHTML = `
        <strong>${taxi.driverName}</strong> - ${taxi.vehicleType} (${taxi.vehicleNumber})<br>
        Est. Fare: ${formatCurrency(taxi.estimatedFare)}
    `;
    document.getElementById('pickupAddress').value = pickupAddr;
    document.getElementById('dropAddress').value = '';

    AppState.setState({ selectedTaxi: taxi });
    document.getElementById('bookingModal').classList.remove('hidden');
}

// ========== Confirm Booking ==========
async function confirmBooking() {
    const taxi = AppState.getState().selectedTaxi;
    const loc = AppState.getState().currentLocation;
    const dropAddr = document.getElementById('dropAddress').value.trim();

    if (!taxi || !loc) {
        showToast('Invalid booking data', 'error');
        return;
    }

    if (!dropAddr) {
        showToast('Please enter drop location', 'error');
        return;
    }

    // Generate nearby drop coordinates (simplified - in production use geocoding)
    const dropLat = loc.lat + (Math.random() - 0.5) * 0.02;
    const dropLng = loc.lng + (Math.random() - 0.5) * 0.02;

    setLoading(true);
    try {
        const booking = await ApiService.createBooking({
            taxiId: taxi.id,
            pickupLat: loc.lat,
            pickupLng: loc.lng,
            pickupAddress: `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`,
            dropLat,
            dropLng,
            dropAddress: dropAddr
        });

        AppState.setState({ activeBooking: booking });
        renderActiveBooking(booking);
        document.getElementById('bookingModal').classList.add('hidden');
        document.getElementById('activeBooking').classList.remove('hidden');
        loadBookingHistory();
        showToast('Booking confirmed!', 'success');
    } catch (error) {
        showToast(error.message || 'Booking failed', 'error');
    } finally {
        setLoading(false);
    }
}

// ========== Render Active Booking ==========
function renderActiveBooking(booking) {
    const panel = document.getElementById('activeBooking');
    const content = document.getElementById('activeBookingContent');

    if (!booking) {
        panel.classList.add('hidden');
        return;
    }

    const statusClass = (booking.status || '').toLowerCase();
    content.innerHTML = `
        <div>
            <p><strong>${booking.driverName}</strong> - ${booking.vehicleType} (${booking.vehicleNumber})</p>
            <p>Pickup: ${booking.pickupAddress || '-'}</p>
            <p>Drop: ${booking.dropAddress || '-'}</p>
            <p>Fare: ${formatCurrency(booking.fare)} | ${formatDate(booking.bookedAt)}</p>
        </div>
        <div>
            <span class="booking-status ${statusClass}">${booking.status}</span>
            ${booking.status === 'CONFIRMED' ? `<button class="btn btn-danger btn-sm cancel-booking-btn" data-booking-id="${booking.id}">Cancel</button>` : ''}
        </div>
    `;

    content.querySelector('.cancel-booking-btn')?.addEventListener('click', () => cancelBooking(booking.id));
}

// ========== Cancel Booking ==========
async function cancelBooking(bookingId) {
    setLoading(true);
    try {
        await ApiService.cancelBooking(bookingId);
        AppState.setState({ activeBooking: null });
        document.getElementById('activeBooking').classList.add('hidden');
        loadBookingHistory();
        showToast('Booking cancelled', 'info');
    } catch (error) {
        showToast(error.message || 'Cancel failed', 'error');
    } finally {
        setLoading(false);
    }
}

// ========== Load Booking History ==========
async function loadBookingHistory() {
    try {
        const history = await ApiService.getBookingHistory();
        AppState.setState({ bookingHistory: history || [] });
        renderBookingHistory(history || []);

        // Show active booking if there's a CONFIRMED one
        const active = (history || []).find(b => (b.status || '').toUpperCase() === 'CONFIRMED');
        if (active && !AppState.getState().activeBooking) {
            AppState.setState({ activeBooking: active });
            renderActiveBooking(active);
            document.getElementById('activeBooking').classList.remove('hidden');
        }
    } catch (error) {
        renderBookingHistory([]);
    }
}

function renderBookingHistory(history) {
    const container = document.getElementById('historyCards');
    container.innerHTML = '';

    if (!history || history.length === 0) {
        container.innerHTML = '<p class="history-empty">No booking history yet.</p>';
        return;
    }

    history.forEach(booking => {
        const card = document.createElement('div');
        card.className = 'history-card';
        const statusClass = (booking.status || '').toLowerCase();
        card.innerHTML = `
            <h4>${booking.driverName} - ${booking.vehicleType}</h4>
            <p>${booking.pickupAddress} → ${booking.dropAddress}</p>
            <p>${formatCurrency(booking.fare)} | <span class="booking-status ${statusClass}">${booking.status}</span></p>
            <p style="font-size: 11px; color: var(--text-muted);">${formatDate(booking.bookedAt)}</p>
        `;
        container.appendChild(card);
    });
}

// ========== Main ==========
document.addEventListener('DOMContentLoaded', () => {
    AuthModule.init();
    AuthModule.checkAuth();
});

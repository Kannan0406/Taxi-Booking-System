const MapModule = {
    map: null,
    userMarker: null,
    taxiMarkers: [],
    userMarkerLayer: null,

    initMap() {
        if (this.map) return;
        this.map = L.map('map').setView([12.97, 77.59], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(this.map);
    },

    detectLocation() {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                if (typeof showToast === 'function') {
                    showToast('Geolocation not supported. Using default location.', 'error');
                }
                const defaultLoc = { lat: 12.97, lng: 77.59 };
                this._setUserLocation(defaultLoc.lat, defaultLoc.lng);
                resolve(defaultLoc);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    this._setUserLocation(lat, lng);
                    AppState.setState({ currentLocation: { lat, lng } });
                    if (typeof showToast === 'function') {
                        showToast('Location detected!', 'success');
                    }
                    resolve({ lat, lng });
                },
                (error) => {
                    if (typeof showToast === 'function') {
                        showToast('Could not get location. Using Bangalore.', 'error');
                    }
                    const defaultLoc = { lat: 12.97, lng: 77.59 };
                    this._setUserLocation(defaultLoc.lat, defaultLoc.lng);
                    AppState.setState({ currentLocation: defaultLoc });
                    resolve(defaultLoc);
                }
            );
        });
    },

    _setUserLocation(lat, lng) {
        if (!this.map) return;

        if (this.userMarker) {
            this.map.removeLayer(this.userMarker);
        }

        const userIcon = L.divIcon({
            className: 'user-marker',
            html: '<div class="user-marker-pulse"></div><div class="user-marker-dot"></div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        this.userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(this.map);
        this.map.setView([lat, lng], 14);
    },

    displayTaxis(taxis, recommendation) {
        this.taxiMarkers.forEach(m => this.map.removeLayer(m));
        this.taxiMarkers = [];

        if (!taxis || taxis.length === 0) return;

        const ids = {
            best: recommendation?.bestOverallTaxiId,
            nearest: recommendation?.nearestTaxiId,
            cheapest: recommendation?.cheapestTaxiId
        };

        const bounds = [];
        const userLoc = AppState.getState().currentLocation;
        if (userLoc) bounds.push([userLoc.lat, userLoc.lng]);

        taxis.forEach((taxi, index) => {
            const isRecommended = ids.best === taxi.id || ids.nearest === taxi.id || ids.cheapest === taxi.id;
            const type = (taxi.vehicleType || 'Sedan').toLowerCase();
            const initial = (taxi.vehicleType || 'S').charAt(0);

            const taxiIcon = L.divIcon({
                className: 'taxi-marker' + (isRecommended ? ' taxi-marker-highlight' : ''),
                html: `<div class="taxi-marker-inner taxi-${type}">${initial}</div>`,
                iconSize: isRecommended ? [36, 36] : [28, 28],
                iconAnchor: isRecommended ? [18, 18] : [14, 14]
            });

            const marker = L.marker([taxi.latitude, taxi.longitude], { icon: taxiIcon })
                .addTo(this.map)
                .bindPopup(`
                    <strong>${taxi.driverName}</strong><br>
                    ${taxi.vehicleType} - ${taxi.vehicleNumber}<br>
                    ₹${taxi.pricePerKm}/km | ${(taxi.distanceFromUser || 0).toFixed(2)} km
                `);

            marker.taxiId = taxi.id;
            marker.taxiIndex = index;
            marker.on('click', () => {
                const card = document.querySelector(`[data-taxi-id="${taxi.id}"]`);
                if (card) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    card.classList.add('highlight-flash');
                    setTimeout(() => card.classList.remove('highlight-flash'), 1000);
                }
            });

            this.taxiMarkers.push(marker);
            bounds.push([taxi.latitude, taxi.longitude]);
        });

        if (bounds.length > 1) {
            this.map.fitBounds(bounds, { padding: [40, 40] });
        }
    }
};

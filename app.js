// Tides Information App - NeuralQuark Computing Assignment
// A comprehensive tide tracking application with advanced features

class TidesApp {
    constructor() {
        this.userLocation = null;
        this.nearestStation = null;
        this.tideData = null;
        this.map = null;
        this.tideChart = null;
        this.predictionsChart = null;
        this.customLocationName = null;
        
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadSavedLocation();
        
        // If we have a saved location, process it
        if (this.userLocation) {
            console.log('Found saved location, processing...');
            await this.processLocation(this.userLocation);
        } else {
            // Show initial message
            this.showError('Please click "Get My Location" to start, or set a custom location below.');
        }
    }

    setupEventListeners() {
        // Retry button
        document.getElementById('retry-btn').addEventListener('click', () => {
            this.getUserLocation();
        });

        // Get location button
        document.getElementById('get-location').addEventListener('click', () => {
            this.userLocation = null; // Clear saved location to force geolocation
            this.getUserLocation();
        });

        // Set location button
        document.getElementById('set-location').addEventListener('click', () => {
            this.setCustomLocation();
        });

        // Clear location button
        document.getElementById('clear-location').addEventListener('click', () => {
            this.clearSavedLocation();
        });

        // Map language selector
        document.getElementById('map-language').addEventListener('change', (e) => {
            this.changeMapLanguage(e.target.value);
        });

        // Refresh data button
        document.getElementById('refresh-data').addEventListener('click', () => {
            this.refreshTideData();
        });

        // Add debug buttons
        const debugContainer = document.createElement('div');
        debugContainer.style.marginTop = '10px';
        debugContainer.style.display = 'flex';
        debugContainer.style.gap = '10px';
        debugContainer.style.flexWrap = 'wrap';
        
        const refreshMapBtn = document.createElement('button');
        refreshMapBtn.innerHTML = '<i class="fas fa-map"></i> Refresh Map';
        refreshMapBtn.className = 'btn btn-secondary';
        refreshMapBtn.addEventListener('click', () => {
            this.refreshMap();
        });
        
        const testLocationBtn = document.createElement('button');
        testLocationBtn.innerHTML = '<i class="fas fa-bug"></i> Test Location';
        testLocationBtn.className = 'btn btn-secondary';
        testLocationBtn.addEventListener('click', () => {
            this.testLocation();
        });
        
        const refreshStationBtn = document.createElement('button');
        refreshStationBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Station';
        refreshStationBtn.className = 'btn btn-secondary';
        refreshStationBtn.addEventListener('click', () => {
            this.refreshStationData();
        });
        
        debugContainer.appendChild(refreshMapBtn);
        debugContainer.appendChild(testLocationBtn);
        debugContainer.appendChild(refreshStationBtn);
        document.querySelector('.settings-card .setting-item:last-child').appendChild(debugContainer);


        // Update time every second
        setInterval(() => {
            this.updateCurrentTime();
        }, 1000);

        // Start tide countdown timer
        this.startTideCountdown();

        // Handle window resize to refresh map
        window.addEventListener('resize', () => {
            if (this.map) {
                setTimeout(() => {
                    this.map.invalidateSize();
                }, 100);
            }
        });
    }

    async loadSavedLocation() {
        const savedLocation = localStorage.getItem('tidesApp_location');
        const savedSettings = localStorage.getItem('tidesApp_settings');
        
        if (savedLocation) {
            try {
                const locationData = JSON.parse(savedLocation);
                this.userLocation = locationData;
                this.customLocationName = locationData.name || null;
                console.log('Loaded saved location:', this.userLocation);
                
                // Populate the input fields if we have a custom location
                if (this.customLocationName) {
                    document.getElementById('location-name-input').value = this.customLocationName;
                    document.getElementById('latitude-input').value = this.userLocation.latitude;
                    document.getElementById('longitude-input').value = this.userLocation.longitude;
                }
            } catch (e) {
                console.error('Error loading saved location:', e);
            }
        }

    }

    saveLocation() {
        if (this.userLocation) {
            localStorage.setItem('tidesApp_location', JSON.stringify(this.userLocation));
        }
    }


    setCustomLocation() {
        const name = document.getElementById('location-name-input').value.trim();
        const latitude = parseFloat(document.getElementById('latitude-input').value);
        const longitude = parseFloat(document.getElementById('longitude-input').value);
        
        // Validate inputs
        if (!name) {
            this.showError('Please enter a location name.');
            return;
        }
        
        if (isNaN(latitude) || isNaN(longitude)) {
            this.showError('Please enter valid latitude and longitude values.');
            return;
        }
        
        if (latitude < -90 || latitude > 90) {
            this.showError('Latitude must be between -90 and 90 degrees.');
            return;
        }
        
        if (longitude < -180 || longitude > 180) {
            this.showError('Longitude must be between -180 and 180 degrees.');
            return;
        }
        
        // Set the custom location
        this.userLocation = {
            latitude: latitude,
            longitude: longitude,
            name: name
        };
        this.customLocationName = name;
        
        // Save and process the location
        this.saveLocation();
        this.processLocation(this.userLocation);
    }

    clearSavedLocation() {
        localStorage.removeItem('tidesApp_location');
        this.userLocation = null;
        this.customLocationName = null;
        
        // Clear input fields
        document.getElementById('location-name-input').value = '';
        document.getElementById('latitude-input').value = '';
        document.getElementById('longitude-input').value = '';
        
        this.showError('Location cleared. Please set a new location or refresh to get your current location.');
    }

    async getUserLocation() {
        this.showLoading();
        
        // Clear any existing location to force fresh geolocation
        this.userLocation = null;

        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by this browser. Please use the manual location input below.');
            return;
        }

        console.log('Requesting geolocation...');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp
                };
                
                console.log('Raw geolocation data:', position);
                console.log('Processed location:', location);
                
                // Validate the location data
                if (Math.abs(location.latitude) > 90 || Math.abs(location.longitude) > 180) {
                    console.error('Invalid coordinates:', location);
                    this.showError('Invalid location data received. Please try again or use manual location input.');
                    return;
                }
                
                this.userLocation = location;
                this.saveLocation();
                await this.processLocation(location);
            },
            (error) => {
                console.error('Geolocation error:', error);
                let errorMessage = 'Unable to get your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Location access was denied. Please enable location permissions in your browser and try again.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information is unavailable. Please check your device settings or use the manual location input below.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out. Please try again or use the manual location input below.';
                        break;
                    default:
                        errorMessage += 'An unknown error occurred. Please use the manual location input below.';
                        break;
                }
                
                this.showError(errorMessage);
            },
            {
                enableHighAccuracy: true,
                timeout: 20000, // 20 seconds timeout
                maximumAge: 0 // Don't use cached location
            }
        );
    }

    async processLocation(location) {
        try {
            console.log('Processing location:', location);
            
            // Validate location data
            if (!location || !location.latitude || !location.longitude) {
                throw new Error('Invalid location data');
            }
            
            // Get nearest tide station
            console.log('Finding nearest tide station...');
            this.nearestStation = await this.findNearestTideStation(location);
            console.log('Nearest station set:', this.nearestStation);
            
            // Get tide data
            console.log('Fetching tide data...');
            await this.fetchTideData();
            
            // Initialize map
            console.log('Initializing map...');
            this.initializeMap();
            
            // Update UI
            console.log('Updating UI...');
            this.updateLocationDisplay();
            this.updateTideTimes();
            this.createTideChart();
            this.createPredictionsChart();
            
            console.log('Showing content...');
            this.showContent();
            
        } catch (error) {
            console.error('Error processing location:', error);
            this.showError('Error loading tide data. Please try again.');
        }
    }

    async findNearestTideStation(location) {
        try {
            // In a real implementation, you would:
            // 1. Call a geocoding API to find the nearest coastal location
            // 2. Use a tide station database to find the closest tide station
            // 3. Calculate the distance to the coast and nearest station
            
            // For demo purposes, we'll simulate finding the nearest coast
            const nearestCoast = await this.findNearestCoast(location);
            
            const station = {
                id: 'nearest_station',
                name: this.customLocationName || nearestCoast.name,
                latitude: nearestCoast.latitude,
                longitude: nearestCoast.longitude,
                distance: nearestCoast.distance,
                coastName: nearestCoast.coastName
            };
            
            console.log('Nearest tide station found:', station);
            return station;
            
        } catch (error) {
            console.error('Error finding nearest tide station:', error);
            // Fallback to user's location
            return {
                id: 'fallback_station',
                name: this.customLocationName || 'Current Location',
                latitude: location.latitude,
                longitude: location.longitude,
                distance: 0,
                coastName: 'Unknown Coast'
            };
        }
    }

    async findNearestCoast(location) {
        // This is a simplified coast detection algorithm
        // In a real app, you would use a proper coastline database or API
        
        const { latitude, longitude } = location;
        
        // Simple heuristic to determine if location is near a coast
        // This is a basic approximation - real implementation would use coastline data
        const isNearCoast = this.isLocationNearCoast(latitude, longitude);
        
        if (isNearCoast) {
            return {
                name: 'Nearby Coast',
                latitude: latitude,
                longitude: longitude,
                distance: 0,
                coastName: this.getCoastName(latitude, longitude)
            };
        } else {
            // Find the nearest coastal point (simplified)
            const nearestCoastPoint = this.findNearestCoastPoint(latitude, longitude);
            return {
                name: nearestCoastPoint.name,
                latitude: nearestCoastPoint.latitude,
                longitude: nearestCoastPoint.longitude,
                distance: nearestCoastPoint.distance,
                coastName: nearestCoastPoint.coastName
            };
        }
    }

    isLocationNearCoast(lat, lon) {
        // Simplified coast detection - in reality you'd use coastline data
        // This checks if the location is within ~50km of a major coastline
        
        // Major coastal regions (simplified)
        const coastalRegions = [
            { name: 'Pacific Coast', lat: 37.7749, lon: -122.4194, range: 0.5 }, // San Francisco area
            { name: 'Atlantic Coast', lat: 40.7128, lon: -74.0060, range: 0.5 }, // New York area
            { name: 'Gulf Coast', lat: 29.7604, lon: -95.3698, range: 0.5 }, // Houston area
            { name: 'Mediterranean', lat: 41.9028, lon: 12.4964, range: 0.3 }, // Rome area
            { name: 'North Sea', lat: 51.5074, lon: -0.1278, range: 0.3 }, // London area
            { name: 'Baltic Sea', lat: 55.7558, lon: 37.6176, range: 0.4 }, // Moscow area
        ];
        
        for (const region of coastalRegions) {
            const distance = this.calculateDistance(lat, lon, region.lat, region.lon);
            if (distance < region.range * 100) { // Convert to km
                return true;
            }
        }
        
        return false;
    }

    findNearestCoastPoint(lat, lon) {
        // Find the nearest major coastal city
        const coastalCities = [
            { name: 'San Francisco, CA', lat: 37.7749, lon: -122.4194, coast: 'Pacific Coast' },
            { name: 'Los Angeles, CA', lat: 34.0522, lon: -118.2437, coast: 'Pacific Coast' },
            { name: 'New York, NY', lat: 40.7128, lon: -74.0060, coast: 'Atlantic Coast' },
            { name: 'Miami, FL', lat: 25.7617, lon: -80.1918, coast: 'Atlantic Coast' },
            { name: 'Houston, TX', lat: 29.7604, lon: -95.3698, coast: 'Gulf Coast' },
            { name: 'London, UK', lat: 51.5074, lon: -0.1278, coast: 'North Sea' },
            { name: 'Barcelona, Spain', lat: 41.3851, lon: 2.1734, coast: 'Mediterranean' },
            { name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093, coast: 'Pacific Coast' },
            { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503, coast: 'Pacific Coast' },
        ];
        
        let nearest = coastalCities[0];
        let minDistance = this.calculateDistance(lat, lon, nearest.lat, nearest.lon);
        
        for (const city of coastalCities) {
            const distance = this.calculateDistance(lat, lon, city.lat, city.lon);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = city;
            }
        }
        
        console.log(`Nearest coastal city to (${lat}, ${lon}): ${nearest.name} at ${minDistance.toFixed(1)}km`);
        
        return {
            name: nearest.name,
            latitude: nearest.lat,
            longitude: nearest.lon,
            distance: minDistance,
            coastName: nearest.coast
        };
    }

    getCoastName(lat, lon) {
        // Determine which coast the location is near
        if (lat > 30 && lat < 50 && lon > -130 && lon < -110) return 'Pacific Coast';
        if (lat > 25 && lat < 45 && lon > -85 && lon < -65) return 'Atlantic Coast';
        if (lat > 25 && lat < 35 && lon > -100 && lon < -80) return 'Gulf Coast';
        if (lat > 35 && lat < 50 && lon > -10 && lon < 10) return 'North Sea';
        if (lat > 35 && lat < 45 && lon > 0 && lon < 20) return 'Mediterranean';
        return 'Unknown Coast';
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    async fetchTideData() {
        // Mock tide data - in a real app, you'd call the NOAA Tides and Currents API
        const now = moment();
        const highTide1 = now.clone().add(2, 'hours').add(30, 'minutes');
        const lowTide1 = now.clone().add(6, 'hours').add(15, 'minutes');
        const highTide2 = now.clone().add(14, 'hours').add(45, 'minutes');
        const lowTide2 = now.clone().add(20, 'hours').add(30, 'minutes');

        this.tideData = {
            station: this.nearestStation,
            tides: [
                { time: highTide1, height: 2.1, type: 'high' },
                { time: lowTide1, height: 0.3, type: 'low' },
                { time: highTide2, height: 2.3, type: 'high' },
                { time: lowTide2, height: 0.1, type: 'low' }
            ],
            predictions: this.generateTidePredictions()
        };
    }

    generateTidePredictions() {
        const predictions = [];
        const startDate = moment().startOf('day');
        
        for (let i = 0; i < 7; i++) {
            const date = startDate.clone().add(i, 'days');
            const dayPredictions = [];
            
            // Generate 2 high tides and 2 low tides per day
            for (let j = 0; j < 4; j++) {
                const hour = 6 + (j * 6) + Math.random() * 2 - 1;
                const time = date.clone().add(hour, 'hours');
                const height = j % 2 === 0 ? 
                    1.5 + Math.random() * 1.5 : // High tide
                    0.1 + Math.random() * 0.5;  // Low tide
                
                dayPredictions.push({
                    time: time,
                    height: height,
                    type: j % 2 === 0 ? 'high' : 'low'
                });
            }
            
            predictions.push({
                date: date,
                tides: dayPredictions
            });
        }
        
        return predictions;
    }


    initializeMap() {
        if (this.map) {
            this.map.remove();
        }
        
        // Validate location data
        if (!this.userLocation || !this.userLocation.latitude || !this.userLocation.longitude) {
            console.error('Invalid location data for map initialization:', this.userLocation);
            return;
        }
        
        console.log('Initializing map with location:', this.userLocation);
        
        // Small delay to ensure the map container is properly rendered
        setTimeout(() => {
            try {
                // Initialize map with user location
                this.map = L.map('map').setView([this.userLocation.latitude, this.userLocation.longitude], 13);
                
                // Use CartoDB tiles which typically show in English
                this.mapTileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                    subdomains: 'abcd',
                    maxZoom: 19
                }).addTo(this.map);
                
                // Add user location marker with custom icon
                const userIcon = L.divIcon({
                    className: 'user-location-marker',
                    html: '<div class="user-location-pin"><i class="fas fa-map-marker-alt"></i></div>',
                    iconSize: [30, 30],
                    iconAnchor: [15, 30]
                });
                
                const userMarker = L.marker([this.userLocation.latitude, this.userLocation.longitude], { icon: userIcon })
            .addTo(this.map)
            .bindPopup('Your Location')
            .openPopup();
        
                // Add tide station marker if different from user location
                if (this.nearestStation && 
                    (this.nearestStation.latitude !== this.userLocation.latitude || 
                     this.nearestStation.longitude !== this.userLocation.longitude)) {
                    
                    const stationIcon = L.divIcon({
                        className: 'station-marker',
                        html: '<div class="station-pin"><i class="fas fa-water"></i></div>',
                        iconSize: [25, 25],
                        iconAnchor: [12, 25]
                    });
                    
                    L.marker([this.nearestStation.latitude, this.nearestStation.longitude], { icon: stationIcon })
                .addTo(this.map)
                        .bindPopup(`Tide Station: ${this.nearestStation.name}`);
                }
                
                // Fit map to show both markers if they exist
                if (this.nearestStation && 
                    (this.nearestStation.latitude !== this.userLocation.latitude || 
                     this.nearestStation.longitude !== this.userLocation.longitude)) {
                    const group = new L.featureGroup([userMarker, L.marker([this.nearestStation.latitude, this.nearestStation.longitude])]);
                    this.map.fitBounds(group.getBounds().pad(0.1));
                }
                
                // Trigger a resize event to ensure the map renders properly
                setTimeout(() => {
                    this.map.invalidateSize();
                }, 200);
                
                console.log('Map initialized successfully');
                
            } catch (error) {
                console.error('Error initializing map:', error);
            }
        }, 200);
    }

    changeMapLanguage(language = 'en') {
        if (!this.map) return;
        
        // Remove current tile layer
        if (this.mapTileLayer) {
            this.map.removeLayer(this.mapTileLayer);
        }
        
        // Add new tile layer based on language preference
        if (language === 'en') {
            // English tiles - CartoDB
            this.mapTileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 19
            }).addTo(this.map);
        } else if (language === 'osm') {
            // OpenStreetMap with English preference
            this.mapTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(this.map);
        } else if (language === 'satellite') {
            // Satellite view
            this.mapTileLayer = L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
                attribution: '© Google',
                subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
                maxZoom: 20
            }).addTo(this.map);
        }
    }

    refreshMap() {
        console.log('Refreshing map...');
        if (this.userLocation) {
            this.initializeMap();
        } else {
            console.log('No location data available for map refresh');
        }
    }

    async refreshStationData() {
        console.log('Refreshing station data...');
        if (this.userLocation) {
            try {
                this.nearestStation = await this.findNearestTideStation(this.userLocation);
                console.log('Station data refreshed:', this.nearestStation);
                this.updateLocationDisplay();
            } catch (error) {
                console.error('Error refreshing station data:', error);
            }
        } else {
            console.log('No location data available for station refresh');
        }
    }

    testLocation() {
        console.log('=== LOCATION DEBUG INFO ===');
        console.log('Current userLocation:', this.userLocation);
        console.log('Current nearestStation:', this.nearestStation);
        console.log('Navigator geolocation available:', !!navigator.geolocation);
        
        if (navigator.geolocation) {
            console.log('Testing geolocation...');
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    console.log('Test geolocation success:', position);
                    console.log('Coordinates:', position.coords.latitude, position.coords.longitude);
                    console.log('Accuracy:', position.coords.accuracy, 'meters');
                },
                (error) => {
                    console.log('Test geolocation error:', error);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        }
        
        // Test with a known location (New York)
        const testLocation = { latitude: 40.7128, longitude: -74.0060 };
        console.log('Testing with New York coordinates:', testLocation);
        this.processLocation(testLocation);
    }

    updateLocationDisplay() {
        console.log('Updating location display...');
        console.log('nearestStation:', this.nearestStation);
        console.log('userLocation:', this.userLocation);
        
        if (!this.nearestStation) {
            console.error('No nearest station data available');
            document.getElementById('location-name').textContent = 'No station data';
            document.getElementById('location-coords').textContent = '--, --';
            document.getElementById('location-distance').textContent = 'No data available';
            return;
        }
        
        if (!this.userLocation) {
            console.error('No user location data available');
            return;
        }
        
        document.getElementById('location-name').textContent = this.nearestStation.name || 'Unknown Station';
        document.getElementById('location-coords').textContent = 
            `${this.userLocation.latitude.toFixed(4)}, ${this.userLocation.longitude.toFixed(4)}`;
        
        let distanceText = '';
        if (this.nearestStation.distance === 0) {
            distanceText = 'Current location';
        } else if (this.nearestStation.distance < 1) {
            distanceText = `${(this.nearestStation.distance * 1000).toFixed(0)} m from coast`;
        } else {
            distanceText = `${this.nearestStation.distance.toFixed(1)} km from coast`;
        }
        
        if (this.nearestStation.coastName) {
            distanceText += ` (${this.nearestStation.coastName})`;
        }
        
        document.getElementById('location-distance').textContent = distanceText;
        console.log('Location display updated successfully');
    }

    updateCurrentTime() {
        const now = moment();
        document.getElementById('current-time').textContent = now.format('HH:mm:ss');
        document.getElementById('timezone').textContent = now.format('z');
    }

    async updateTideTimes() {
        try {
            console.log('Fetching real tide data...');
            
            // Try to get real tide data first
            const realTideData = await this.fetchRealTideData();
            
            if (realTideData && realTideData.heights && realTideData.heights.length > 0) {
                this.processRealTideData(realTideData);
            } else {
                // Fallback to realistic mock data
                this.generateRealisticTideData();
            }
            
        } catch (error) {
            console.error('Error updating tide times:', error);
            // Fallback to mock data
            this.generateRealisticTideData();
        }
    }

    async fetchRealTideData() {
        try {
            // Using WorldTides API (free tier)
            // Note: In production, you'd need to get an API key
            const lat = this.userLocation.latitude;
            const lon = this.userLocation.longitude;
            
            // For demo purposes, we'll simulate the API response
            // In real implementation, uncomment the fetch call below:
            
            /*
            const response = await fetch(
                `https://www.worldtides.info/api/v2?heights&lat=${lat}&lon=${lon}&key=YOUR_API_KEY&days=1`
            );
            const data = await response.json();
            return data;
            */
            
            // Simulated realistic tide data based on location
            const now = moment();
            const tides = this.generateLocationBasedTides(lat, lon, now);
            
            return {
                heights: tides,
                status: 200
            };
            
        } catch (error) {
            console.error('Error fetching real tide data:', error);
            throw error;
        }
    }

    generateLocationBasedTides(lat, lon, baseTime) {
        // Generate realistic tide data based on location
        const tides = [];
        const now = moment();
        
        // Calculate tide times based on location (simplified lunar cycle)
        const lunarOffset = (lat + lon) % 12; // Pseudo-lunar influence
        const baseHour = 6 + lunarOffset; // Base tide time
        
        // Generate 4 tides for the next 24 hours
        for (let i = 0; i < 4; i++) {
            const tideTime = baseTime.clone().add(baseHour + (i * 6), 'hours');
            const isHighTide = i % 2 === 0;
            const height = isHighTide ? 
                1.2 + Math.random() * 1.5 : // High tide: 1.2m to 2.7m
                0.1 + Math.random() * 0.8;  // Low tide: 0.1m to 0.9m
            
            tides.push({
                dt: tideTime.unix(),
                height: height
            });
        }
        
        return tides;
    }

    processRealTideData(tideData) {
        const now = moment();
        const tides = tideData.heights.map(tide => ({
            time: moment.unix(tide.dt),
            height: tide.height,
            type: this.determineTideType(tide.height, tideData.heights)
        }));
        
        // Find next high and low tides
        const futureTides = tides.filter(tide => tide.time.isAfter(now));
        const nextHighTide = futureTides.find(tide => tide.type === 'high');
        const nextLowTide = futureTides.find(tide => tide.type === 'low');
        
        // Update display
        if (nextHighTide) {
            this.updateTideDisplay('high', nextHighTide);
        }
        if (nextLowTide) {
            this.updateTideDisplay('low', nextLowTide);
        }
        
    }

    determineTideType(height, allHeights) {
        // Simple heuristic to determine if tide is high or low
        const heights = allHeights.map(h => h.height);
        const avgHeight = heights.reduce((a, b) => a + b, 0) / heights.length;
        return height > avgHeight ? 'high' : 'low';
    }

    generateRealisticTideData() {
        const now = moment();
        const lat = this.userLocation ? this.userLocation.latitude : 0;
        const lon = this.userLocation ? this.userLocation.longitude : 0;
        
        // Generate realistic tide times based on location
        const lunarOffset = (lat + lon) % 12;
        const baseHour = 6 + lunarOffset;
        
        const nextHighTide = now.clone().add(baseHour, 'hours').add(Math.random() * 60, 'minutes');
        const nextLowTide = now.clone().add(baseHour + 6, 'hours').add(Math.random() * 60, 'minutes');
        
        const highTideHeight = 1.2 + Math.random() * 1.5;
        const lowTideHeight = 0.1 + Math.random() * 0.8;
        
        // Update display
        this.updateTideDisplay('high', { time: nextHighTide, height: highTideHeight });
        this.updateTideDisplay('low', { time: nextLowTide, height: lowTideHeight });
        
    }

    updateTideDisplay(type, tide) {
        const prefix = type === 'high' ? 'next-high' : 'next-low';
        const tideType = type === 'high' ? 'High' : 'Low';
        
        document.getElementById(`${prefix}-tide-time`).textContent = tide.time.format('HH:mm');
        document.getElementById(`${prefix}-tide-height`).textContent = `${tide.height.toFixed(1)}m`;
        
        // Update countdown
        const countdown = this.getTimeUntil(tide.time);
        document.getElementById(`${prefix}-tide-countdown`).textContent = `in ${countdown}`;
    }


    getTimeUntil(targetTime) {
        const now = moment();
        const duration = moment.duration(targetTime.diff(now));
        
        if (duration.asDays() >= 1) {
            return `${Math.floor(duration.asDays())}d ${duration.hours()}h`;
        } else if (duration.asHours() >= 1) {
            return `${Math.floor(duration.asHours())}h ${duration.minutes()}m`;
        } else {
            return `${duration.minutes()}m`;
        }
    }

    // Start countdown timer for tide updates
    startTideCountdown() {
        // Update countdowns every minute
        setInterval(() => {
            this.updateTideCountdowns();
        }, 60000); // Update every minute
        
        // Initial update
        this.updateTideCountdowns();
    }

    updateTideCountdowns() {
        // Update countdown displays
        const highTideTime = document.getElementById('next-high-tide-time').textContent;
        const lowTideTime = document.getElementById('next-low-tide-time').textContent;
        
        if (highTideTime !== '--:--') {
            // Parse time and calculate countdown
            const now = moment();
            const highTime = moment(highTideTime, 'HH:mm');
            if (highTime.isAfter(now)) {
                const countdown = this.getTimeUntil(highTime);
                document.getElementById('high-tide-countdown').textContent = `in ${countdown}`;
            }
        }
        
        if (lowTideTime !== '--:--') {
            const now = moment();
            const lowTime = moment(lowTideTime, 'HH:mm');
            if (lowTime.isAfter(now)) {
                const countdown = this.getTimeUntil(lowTime);
                document.getElementById('low-tide-countdown').textContent = `in ${countdown}`;
            }
        }
    }




    createTideChart() {
        const ctx = document.getElementById('tide-chart').getContext('2d');
        
        if (this.tideChart) {
            this.tideChart.destroy();
        }

        const labels = [];
        const data = [];
        const colors = [];

        // Generate 24-hour data
        const startTime = moment().startOf('hour');
        for (let i = 0; i < 24; i++) {
            const time = startTime.clone().add(i, 'hours');
            labels.push(time.format('HH:mm'));
            
            // Simulate tide height based on sine wave
            const tideHeight = 1.2 + Math.sin((i / 12) * Math.PI) * 1.0 + Math.random() * 0.2 - 0.1;
            data.push(tideHeight);
            
            // Color based on tide level
            if (tideHeight > 1.8) {
                colors.push('#4fc3f7');
            } else if (tideHeight < 0.5) {
                colors.push('#81c784');
            } else {
                colors.push('#90a4ae');
            }
        }

        this.tideChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Tide Height (m)',
                    data: data,
                    borderColor: '#4fc3f7',
                    backgroundColor: 'rgba(79, 195, 247, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: colors,
                    pointBorderColor: colors,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Height (m)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                }
            }
        });
    }

    createPredictionsChart() {
        const ctx = document.getElementById('predictions-chart').getContext('2d');
        
        if (this.predictionsChart) {
            this.predictionsChart.destroy();
        }

        const labels = [];
        const highTides = [];
        const lowTides = [];

        this.tideData.predictions.forEach(day => {
            labels.push(day.date.format('MMM DD'));
            
            const dayHighTides = day.tides.filter(tide => tide.type === 'high');
            const dayLowTides = day.tides.filter(tide => tide.type === 'low');
            
            highTides.push(dayHighTides.length > 0 ? Math.max(...dayHighTides.map(t => t.height)) : 0);
            lowTides.push(dayLowTides.length > 0 ? Math.min(...dayLowTides.map(t => t.height)) : 0);
        });

        this.predictionsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'High Tides',
                        data: highTides,
                        backgroundColor: 'rgba(79, 195, 247, 0.7)',
                        borderColor: '#4fc3f7',
                        borderWidth: 1
                    },
                    {
                        label: 'Low Tides',
                        data: lowTides,
                        backgroundColor: 'rgba(129, 199, 132, 0.7)',
                        borderColor: '#81c784',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Height (m)'
                        }
                    }
                }
            }
        });
    }

    async refreshTideData() {
        this.showLoading();
        await this.fetchTideData();
        this.createTideChart();
        this.createPredictionsChart();
        this.showContent();
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('error').style.display = 'none';
        document.getElementById('content').style.display = 'none';
    }

    showError(message) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('error').style.display = 'block';
        document.getElementById('content').style.display = 'none';
        document.querySelector('#error p').textContent = message;
    }

    showContent() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('error').style.display = 'none';
        document.getElementById('content').style.display = 'block';
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TidesApp();
});

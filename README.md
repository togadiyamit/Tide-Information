# Tides Information App

A comprehensive web application for tracking tide information, built as an assignment for NeuralQuark Computing's Software Developer position.

## Features

### Core Functionality
- **Location Services**: Automatically detects user's current location using the Geolocation API
- **Tide Data**: Displays next high and low tide times with heights
- **Interactive Map**: Shows user location and nearest tide station using Leaflet.js
- **Real-time Updates**: Current time display with timezone support

### Advanced Features
- **Local Storage**: Caches user location for faster subsequent loads
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Visual Timeline**: 24-hour tide chart using Chart.js
- **7-Day Predictions**: Extended tide forecasting with interactive charts
- **Weather Integration**: Current weather conditions at the location
- **Smart Alerts**: Configurable notifications for tide changes
- **Timezone Handling**: Proper timezone support using Moment.js

### Novel Features
1. **Tide Alerts System**: Users can set up notifications for high and low tides
2. **Weather Integration**: Displays current weather conditions affecting tide activities
3. **Predictive Analytics**: 7-day tide predictions with visual charts
4. **Smart Caching**: Intelligent location caching with manual refresh options
5. **Interactive Timeline**: Visual representation of tide patterns over 24 hours

## Technical Implementation

### Technologies Used
- **HTML5**: Semantic markup with modern features
- **CSS3**: Responsive design with CSS Grid and Flexbox
- **JavaScript (ES6+)**: Modern JavaScript with classes and async/await
- **Leaflet.js**: Interactive mapping library
- **Chart.js**: Data visualization for tide charts
- **Moment.js**: Date and time manipulation with timezone support
- **Font Awesome**: Icon library for enhanced UI

### APIs and Services
- **Geolocation API**: Browser-based location detection
- **OpenStreetMap**: Map tiles for location visualization
- **NOAA Tides and Currents API**: Tide data (simulated for demo)
- **Weather API**: Weather data integration (simulated for demo)

### Key Features Implementation

#### Location Services
```javascript
navigator.geolocation.getCurrentPosition(
    async (position) => {
        const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
        };
        await this.processLocation(location);
    }
);
```

#### Local Storage
```javascript
saveLocation() {
    if (this.userLocation) {
        localStorage.setItem('tidesApp_location', JSON.stringify(this.userLocation));
    }
}
```

#### Timezone Handling
```javascript
updateCurrentTime() {
    const now = moment();
    document.getElementById('current-time').textContent = now.format('HH:mm:ss');
    document.getElementById('timezone').textContent = now.format('z');
}
```

## Project Structure

```
tides-app/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── app.js             # JavaScript application logic
├── start.js           # JavaScript server launcher
├── start.bat          # Windows batch file launcher
├── package.json       # Project configuration
└── README.md          # Project documentation
```

## Getting Started

### Option 1: Direct Browser (Simplest)
1. **Open** `index.html` in a modern web browser
2. **Allow** location access when prompted
3. **Explore** the tide information and features

### Option 2: Local Server (Recommended)
1. **Install Node.js** (if not already installed)
2. **Run** `npm start` or `node start.js`
3. **Browser** will open automatically at `http://localhost:8000`
4. **Allow** location access when prompted

### Option 3: Quick Server
1. **Run** `npm run serve` for quick http-server
2. **Open** `http://localhost:8000` in your browser

### Option 4: Windows Users
1. **Double-click** `start.bat` to run the server
2. **Browser** will open automatically

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance Optimizations

- **Lazy Loading**: Charts and maps load only when needed
- **Efficient Caching**: Smart localStorage usage
- **Responsive Images**: Optimized for different screen sizes
- **Minimal Dependencies**: Only essential libraries included

## Future Enhancements

- Real-time tide data from NOAA API
- Push notifications for tide alerts
- Offline functionality with service workers
- Multiple location support
- Tide prediction accuracy improvements
- Social sharing features

## Assignment Requirements Met

✅ **Location Services**: Geolocation API implementation  
✅ **Tide Times**: High and low tide display  
✅ **User Interface**: Clean, responsive design  
✅ **Data Display**: Current time, time until next tide, visual representation  
✅ **Novel Features**: Tide alerts, weather integration, predictions  
✅ **Local Storage**: Location caching with clear option  
✅ **External Libraries**: Leaflet.js, Moment.js, Chart.js  
✅ **Timezone Handling**: Proper timezone support  

## Demo Data

The application uses simulated data for demonstration purposes. In a production environment, it would integrate with:
- NOAA Tides and Currents API for real tide data
- OpenWeatherMap API for weather information
- Geocoding services for station location lookup

---

**Built for NeuralQuark Computing Software Developer Assignment**  
*Demonstrating modern web development skills and innovative feature implementation*

// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.apiKey = 'YOUR_API_KEY'; // You'll need to get a free API key from OpenWeatherMap
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadLastCity();
    }

    bindEvents() {
        const searchBtn = document.getElementById('search-btn');
        const cityInput = document.getElementById('city-input');

        searchBtn.addEventListener('click', () => this.searchWeather());
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchWeather();
            }
        });
    }

    async searchWeather() {
        const cityInput = document.getElementById('city-input');
        const city = cityInput.value.trim();

        if (!city) {
            this.showError('Please enter a city name');
            return;
        }

        this.showLoading(true);
        this.hideError();

        try {
            const weatherData = await this.getWeatherData(city);
            const forecastData = await this.getForecastData(city);
            
            this.displayWeather(weatherData);
            this.displayForecast(forecastData);
            this.saveLastCity(city);
            
            this.showWeatherCard();
        } catch (error) {
            console.error('Error fetching weather data:', error);
            this.showError('City not found. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    async getWeatherData(city) {
        const url = `${this.baseUrl}/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        return await response.json();
    }

    async getForecastData(city) {
        const url = `${this.baseUrl}/forecast?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Forecast data not available');
        }
        
        return await response.json();
    }

    displayWeather(data) {
        document.getElementById('city-name').textContent = data.name;
        document.getElementById('country').textContent = data.sys.country;
        document.getElementById('temperature').textContent = Math.round(data.main.temp);
        document.getElementById('weather-description').textContent = data.weather[0].description;
        document.getElementById('feels-like').textContent = `${Math.round(data.main.feels_like)}°C`;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        document.getElementById('wind-speed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
        document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;

        // Set weather icon
        const weatherIcon = this.getWeatherIcon(data.weather[0].main, data.weather[0].description);
        document.getElementById('weather-icon').className = `fas ${weatherIcon}`;
    }

    displayForecast(data) {
        const forecastGrid = document.getElementById('forecast-grid');
        forecastGrid.innerHTML = '';

        // Get daily forecasts (every 8th item as data is in 3-hour intervals)
        const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

        dailyForecasts.forEach(forecast => {
            const date = new Date(forecast.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const temp = Math.round(forecast.main.temp);
            const description = forecast.weather[0].description;
            const icon = this.getWeatherIcon(forecast.weather[0].main, forecast.weather[0].description);

            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                <div class="forecast-date">${dayName}</div>
                <div class="forecast-icon">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="forecast-temp">${temp}°C</div>
                <div class="forecast-desc">${description}</div>
            `;

            forecastGrid.appendChild(forecastItem);
        });
    }

    getWeatherIcon(main, description) {
        const weatherIcons = {
            'Clear': 'fa-sun',
            'Clouds': description.includes('scattered') ? 'fa-cloud-sun' : 'fa-cloud',
            'Rain': description.includes('light') ? 'fa-cloud-rain' : 'fa-cloud-showers-heavy',
            'Snow': 'fa-snowflake',
            'Thunderstorm': 'fa-bolt',
            'Drizzle': 'fa-cloud-rain',
            'Mist': 'fa-smog',
            'Smoke': 'fa-smog',
            'Haze': 'fa-smog',
            'Dust': 'fa-smog',
            'Fog': 'fa-smog',
            'Sand': 'fa-smog',
            'Ash': 'fa-smog',
            'Squall': 'fa-wind',
            'Tornado': 'fa-wind'
        };

        return weatherIcons[main] || 'fa-cloud';
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        loading.style.display = show ? 'flex' : 'none';
    }

    showError(message) {
        const errorMessage = document.getElementById('error-message');
        const errorText = document.getElementById('error-text');
        errorText.textContent = message;
        errorMessage.style.display = 'block';
        this.hideWeatherCard();
    }

    hideError() {
        const errorMessage = document.getElementById('error-message');
        errorMessage.style.display = 'none';
    }

    showWeatherCard() {
        const weatherCard = document.getElementById('weather-card');
        const forecastContainer = document.getElementById('forecast-container');
        weatherCard.style.display = 'block';
        forecastContainer.style.display = 'block';
    }

    hideWeatherCard() {
        const weatherCard = document.getElementById('weather-card');
        const forecastContainer = document.getElementById('forecast-container');
        weatherCard.style.display = 'none';
        forecastContainer.style.display = 'none';
    }

    saveLastCity(city) {
        localStorage.setItem('lastCity', city);
    }

    loadLastCity() {
        const lastCity = localStorage.getItem('lastCity');
        if (lastCity) {
            document.getElementById('city-input').value = lastCity;
            this.searchWeather();
        }
    }
}

// Initialize the weather app
document.addEventListener('DOMContentLoaded', () => {
    const app = new WeatherApp();
    
    // For demo purposes, let's show a sample city if no API key is set
    if (app.apiKey === 'YOUR_API_KEY') {
        // Show demo data
        document.getElementById('city-input').value = 'London';
        document.getElementById('city-name').textContent = 'London';
        document.getElementById('country').textContent = 'GB';
        document.getElementById('temperature').textContent = '18';
        document.getElementById('weather-description').textContent = 'partly cloudy';
        document.getElementById('feels-like').textContent = '16°C';
        document.getElementById('humidity').textContent = '65%';
        document.getElementById('wind-speed').textContent = '12 km/h';
        document.getElementById('visibility').textContent = '10.0 km';
        document.getElementById('weather-icon').className = 'fas fa-cloud-sun';
        
        app.showWeatherCard();
        app.hideError();
        
        // Show demo forecast
        const forecastGrid = document.getElementById('forecast-grid');
        forecastGrid.innerHTML = `
            <div class="forecast-item">
                <div class="forecast-date">Mon</div>
                <div class="forecast-icon"><i class="fas fa-sun"></i></div>
                <div class="forecast-temp">20°C</div>
                <div class="forecast-desc">clear sky</div>
            </div>
            <div class="forecast-item">
                <div class="forecast-date">Tue</div>
                <div class="forecast-icon"><i class="fas fa-cloud-sun"></i></div>
                <div class="forecast-temp">19°C</div>
                <div class="forecast-desc">partly cloudy</div>
            </div>
            <div class="forecast-item">
                <div class="forecast-date">Wed</div>
                <div class="forecast-icon"><i class="fas fa-cloud-rain"></i></div>
                <div class="forecast-temp">16°C</div>
                <div class="forecast-desc">light rain</div>
            </div>
            <div class="forecast-item">
                <div class="forecast-date">Thu</div>
                <div class="forecast-icon"><i class="fas fa-cloud"></i></div>
                <div class="forecast-temp">17°C</div>
                <div class="forecast-desc">overcast clouds</div>
            </div>
            <div class="forecast-item">
                <div class="forecast-date">Fri</div>
                <div class="forecast-icon"><i class="fas fa-sun"></i></div>
                <div class="forecast-temp">21°C</div>
                <div class="forecast-desc">clear sky</div>
            </div>
        `;
        
        document.getElementById('forecast-container').style.display = 'block';
    }
});

// Add some interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling
    const searchBtn = document.getElementById('search-btn');
    searchBtn.addEventListener('click', () => {
        setTimeout(() => {
            document.querySelector('.weather-card').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 500);
    });

    // Add input animation
    const cityInput = document.getElementById('city-input');
    cityInput.addEventListener('focus', () => {
        cityInput.style.transform = 'scale(1.02)';
    });
    
    cityInput.addEventListener('blur', () => {
        cityInput.style.transform = 'scale(1)';
    });
}); 
import { useState } from "react";
import "./App.css";
import { WiDaySunny, WiCloud, WiRain, WiSnow, WiDayFog } from "react-icons/wi";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city) return;
    try {
      setError("");
      setWeather(null);

      // 1. Get coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found!");
        return;
      }
      const { latitude, longitude, name, country } = geoData.results[0];

      // 2. Get weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: `${name}, ${country}`,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        code: weatherData.current_weather.weathercode,
      });
    } catch {
      setError("Failed to fetch weather. Try again!");
    }
  };

  // Weather condition mapping
  const getWeatherIcon = (code) => {
    if (!code) return <WiDayFog className="icon" />;
    if ([0].includes(code)) return <WiDaySunny className="icon sun" />; // Clear
    if ([1, 2, 3].includes(code)) return <WiCloud className="icon cloud" />; // Cloudy
    if ([61, 63, 65, 80, 81, 82].includes(code)) return <WiRain className="icon rain" />; // Rain
    if ([71, 73, 75, 77, 85, 86].includes(code)) return <WiSnow className="icon snow" />; // Snow
    return <WiDayFog className="icon" />; // Default
  };

  return (
    <div className="container">
      <h1 className="title">🌦️ Weather Now</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={fetchWeather}>Check</button>
      </div>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.city}</h2>
          <div className="icon-box">{getWeatherIcon(weather.code)}</div>
          <p className="temp">{weather.temp}°C</p>
          <p>💨 Wind: {weather.wind} km/h</p>
        </div>
      )}
    </div>
  );
}

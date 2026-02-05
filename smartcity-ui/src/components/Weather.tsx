import React, { useEffect, useState } from "react";
import { config } from "../config";
import "./weather.scss";

interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}

interface WeatherProps {
  lat: number;
  lon: number;
}

const Weather: React.FC<WeatherProps> = ({ lat, lon }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        const url = `${config.weather.baseURL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${config.weather.apiKey}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch weather data");
        const data = await res.json();

        const weatherData: WeatherData = {
          temp: data.main.temp,
          description: data.weather[0].description,
          icon: `http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
          humidity: data.main.humidity,
          windSpeed: data.main.wind?.speed ?? 0,
        };

        setWeather(weatherData);
      } catch (err: any) {
        setError(err.message || "Unkown error");
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [lat, lon]);

  if (loading) return <div>Loading weather...</div>;
  if (error) return <div>Error:{error}</div>;
  if (!weather) return null;

  return (
    <div className="weather-card">
      <div className="weather-title">
        <h3>Weather</h3>
        <img src={weather.icon} alt={weather.description} />
      </div>
      <div className="weather-info">
        <p className="temperature">{weather.temp.toFixed(1)}°C</p>
        <p>Humidity: {weather.humidity}%</p>
        <p>Wind: {weather.windSpeed} m/s</p>
      </div>
    </div>
  );
};

export default Weather;

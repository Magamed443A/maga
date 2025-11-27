import { useState, useEffect } from 'react';

const API_KEY = '6b89a4d73b2877d91a3dd853052bf45f'; // Замените на ваш ключ OpenWeatherMap
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const useWeather = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourlyForecast, setHourlyForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [units, setUnits] = useState('metric'); // metric или imperial

  // Загрузка избранных городов из localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('weatherFavorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  const saveFavorites = (newFavorites) => {
    setFavorites(newFavorites);
    localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites));
  };

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) return;
    
    setLoading(true);
    setError('');

    try {
      // Запрос текущей погоды
      const weatherResponse = await fetch(
        `${BASE_URL}/weather?q=${cityName}&appid=${API_KEY}&units=${units}&lang=ru`
      );
      
      if (!weatherResponse.ok) throw new Error('Город не найден');
      
      const weatherData = await weatherResponse.json();

      // Запрос прогноза на 5 дней
      const forecastResponse = await fetch(
        `${BASE_URL}/forecast?q=${cityName}&appid=${API_KEY}&units=${units}&lang=ru`
      );
      
      if (!forecastResponse.ok) throw new Error('Ошибка загрузки прогноза');
      
      const forecastData = await forecastResponse.json();

      setWeather(weatherData);
      processForecastData(forecastData);
      setCity(cityName);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const processForecastData = (data) => {
    // Группировка по дням для 5-дневного прогноза
    const dailyForecast = [];
    const dailyData = {};

    data.list.forEach(item => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      if (!dailyData[date]) {
        dailyData[date] = {
          date: item.dt,
          temp_min: item.main.temp_min,
          temp_max: item.main.temp_max,
          humidity: item.main.humidity,
          weather: item.weather[0],
          items: []
        };
      }
      
      dailyData[date].items.push(item);
      dailyData[date].temp_min = Math.min(dailyData[date].temp_min, item.main.temp_min);
      dailyData[date].temp_max = Math.max(dailyData[date].temp_max, item.main.temp_max);
    });

    // Берем только следующие 5 дней
    setForecast(Object.values(dailyData).slice(0, 6));
    
    // Почасовой прогноз на 24 часа
    setHourlyForecast(data.list.slice(0, 8));
  };

  const toggleFavorite = () => {
    if (!weather) return;
    
    const cityKey = `${weather.name},${weather.sys.country}`;
    const isFavorite = favorites.some(fav => 
      `${fav.name},${fav.sys.country}` === cityKey
    );

    let newFavorites;
    if (isFavorite) {
      newFavorites = favorites.filter(fav => 
        `${fav.name},${fav.sys.country}` !== cityKey
      );
    } else {
      newFavorites = [...favorites, weather];
    }

    saveFavorites(newFavorites);
  };

  const toggleUnits = () => {
    setUnits(units === 'metric' ? 'imperial' : 'metric');
  };

  // При изменении единиц измерения перезагружаем данные
  useEffect(() => {
    if (weather) {
      fetchWeather(city);
    }
  }, [units]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Геолокация не поддерживается вашим браузером');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=${units}&lang=ru`
          );
          const data = await response.json();
          setWeather(data);
          setCity(data.name);
        } catch (err) {
          setError('Ошибка определения местоположения');
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setError('Не удалось получить ваше местоположение');
        setLoading(false);
      }
    );
  };

  return {
    city,
    setCity,
    weather,
    forecast,
    hourlyForecast,
    loading,
    error,
    favorites,
    units,
    fetchWeather,
    toggleFavorite,
    toggleUnits,
    getCurrentLocation
  };
};
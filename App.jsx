import React, { useState } from 'react';
import { useWeather } from './hooks/useWeather';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import HourlyForecast from './components/HourlyForecast';
import Loading from './components/Loading';
import ErrorMessage from './components/ErrorMessage';
import WelcomeScreen from './components/WelcomeScreen';
import './App.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('current');
  const {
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
  } = useWeather();

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) fetchWeather(city.trim());
  };

  const handleSelectCity = (cityName) => {
    setCity(cityName);
    fetchWeather(cityName);
  };

  const handleFavoriteSelect = (cityName) => {
    setCity(cityName);
    fetchWeather(cityName);
  };

  const isCurrentFavorite = weather && favorites.some(fav => 
    `${fav.name},${fav.sys.country}` === `${weather.name},${weather.sys.country}`
  );

  return (
    <div className="app">
      <header className="header">
        <h1>🌤️ Прогноз Погоды</h1>
        <p>Узнайте погоду в любом городе мира</p>
      </header>

      <main className="container">
        <SearchBar 
          city={city}
          setCity={setCity}
          onSubmit={handleSearch}
          onGeolocation={getCurrentLocation}
          favorites={favorites}
          onFavoriteSelect={handleFavoriteSelect}
        />

        {error && <ErrorMessage message={error} />}
        {loading && <Loading />}

        {!weather && !loading && !error && (
          <WelcomeScreen onSelectCity={handleSelectCity} />
        )}

        {weather && (
          <>
            <div className="tabs">
              <button
                className={`tab-btn ${activeTab === 'current' ? 'active' : ''}`}
                onClick={() => setActiveTab('current')}
              >
                Сегодня
              </button>
              <button
                className={`tab-btn ${activeTab === 'hourly' ? 'active' : ''}`}
                onClick={() => setActiveTab('hourly')}
              >
                Почасовой
              </button>
              <button
                className={`tab-btn ${activeTab === 'forecast' ? 'active' : ''}`}
                onClick={() => setActiveTab('forecast')}
              >
                На 5 дней
              </button>
            </div>

            <div className="content">
              {activeTab === 'current' && (
                <CurrentWeather 
                  weather={weather}
                  isFavorite={isCurrentFavorite}
                  onToggleFavorite={toggleFavorite}
                  units={units}
                  onToggleUnits={toggleUnits}
                />
              )}
              
              {activeTab === 'hourly' && (
                <HourlyForecast 
                  hourly={hourlyForecast}
                  units={units}
                />
              )}
              
              {activeTab === 'forecast' && (
                <Forecast 
                  forecast={forecast}
                  units={units}
                />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
import { useState, useEffect } from 'react';
import { GeocodingResult, WeatherDataParsed } from './types';
import { parseWeatherData } from './utils/weatherUtils';
import { WeatherSearch } from './components/WeatherSearch';
import { CurrentWeather } from './components/CurrentWeather';
import { ForecastSection } from './components/ForecastSection';
import { Recommendations } from './components/Recommendations';
import { WeatherIcon } from './components/WeatherIcon';
import { motion, AnimatePresence } from 'motion/react';

// Default fallback city if there's no stored bookmarks
const DEFAULT_CITY: GeocodingResult = {
  id: 2950159,
  name: 'Berlin',
  latitude: 52.5244,
  longitude: 13.4105,
  country: 'Germany',
  timezone: 'Europe/Berlin'
};

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherDataParsed | null>(null);
  const [currentLocation, setCurrentLocation] = useState<GeocodingResult | null>(null);
  
  // Settings / Preferences
  const [isCelsius, setIsCelsius] = useState<boolean>(() => {
    const saved = localStorage.getItem('weather_unit');
    return saved ? saved === 'C' : true;
  });
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('weather_dark_mode');
    if (saved) return saved === 'true';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  const [savedLocations, setSavedLocations] = useState<GeocodingResult[]>(() => {
    const saved = localStorage.getItem('weather_saved_locations');
    return saved ? JSON.parse(saved) : [];
  });

  // Track state for the "Detecting Location" phase
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  // Sync unit preference to localStorage
  useEffect(() => {
    localStorage.setItem('weather_unit', isCelsius ? 'C' : 'F');
  }, [isCelsius]);

  // Sync theme class to HTML node
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('weather_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Sync saved locations to localStorage
  useEffect(() => {
    localStorage.setItem('weather_saved_locations', JSON.stringify(savedLocations));
  }, [savedLocations]);

  // Initial load
  useEffect(() => {
    if (savedLocations.length > 0) {
      fetchWeatherForLocation(savedLocations[0]);
    } else {
      fetchWeatherForLocation(DEFAULT_CITY);
    }
  }, []);

  /**
   * Primary function to fetch weather from Open-Meteo Forecast API
   */
  const fetchWeatherForLocation = async (location: GeocodingResult) => {
    setIsLoading(true);
    setError(null);
    setCurrentLocation(location);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_probability_max,wind_speed_10m_max&timezone=${encodeURIComponent(location.timezone || 'auto')}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch meteorological forecast data.');
      }
      const data = await response.json();
      
      const parsed = parseWeatherData(
        location.name,
        location.country,
        location.admin1,
        { latitude: location.latitude, longitude: location.longitude, timezone: data.timezone },
        data
      );

      setWeatherData(parsed);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while loading weather data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Search for city using the Open-Meteo Geocoding API
   */
  const handleSearchCity = async (cityName: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
      const response = await fetch(geoUrl);
      if (!response.ok) {
        throw new Error('Geocoding service unavailable.');
      }
      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        throw new Error(`We couldn't find "${cityName}". Please check the spelling and try again.`);
      }

      const topMatch = data.results[0];
      await fetchWeatherForLocation(topMatch);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to locate city. Please try another search term.');
      setIsLoading(false);
    }
  };

  /**
   * Browser Geolocation detection
   */
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const myLocation: GeocodingResult = {
          id: 88880000,
          name: 'My Location',
          latitude,
          longitude,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'GMT',
          country: 'Local Coordinates'
        };
        await fetchWeatherForLocation(myLocation);
        setIsDetectingLocation(false);
      },
      (err) => {
        console.warn(err);
        setError('Location access denied or unavailable. Please enter a city manually.');
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  /**
   * Save/Remove bookmark location toggle
   */
  const handleToggleSaveLocation = (location: GeocodingResult) => {
    const exists = savedLocations.some(
      loc => loc.id === location.id || (loc.latitude === location.latitude && loc.longitude === location.longitude)
    );

    if (exists) {
      setSavedLocations(prev => prev.filter(
        loc => !(loc.id === location.id || (loc.latitude === location.latitude && loc.longitude === location.longitude))
      ));
    } else {
      // Add unique ID if not present
      const cleanLoc = {
        ...location,
        id: location.id || Date.now()
      };
      setSavedLocations(prev => [...prev, cleanLoc]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans pb-16">
      
      {/* Top Header Navigation */}
      <header className="border-b border-slate-200/80 dark:border-slate-900/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/25">
              <WeatherIcon name="CloudSunRain" className="animate-pulse" size={22} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-indigo-400 bg-clip-text text-transparent font-display">
                Weather Intelligence
              </h1>
              <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold tracking-widest uppercase">
                METEOROLOGICAL INSIGHTS & PLANNING
              </p>
            </div>
          </div>

          {/* Quick preference actions */}
          <div className="flex items-center gap-2">
            {/* Dark Mode toggle */}
            <button
              onClick={() => setIsDarkMode(prev => !prev)}
              type="button"
              className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-slate-500 dark:text-slate-400 cursor-pointer transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <WeatherIcon name={isDarkMode ? 'Sun' : 'Moon'} size={16} />
            </button>

            {/* Celsius / Fahrenheit Metric Toggle */}
            <button
              onClick={() => setIsCelsius(prev => !prev)}
              type="button"
              className="px-3 py-2 text-xs font-bold font-mono rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 cursor-pointer transition-all flex items-center gap-1 shadow-sm"
              title="Toggle Unit System"
            >
              <WeatherIcon name="Gauge" size={14} />
              <span>{isCelsius ? '°C' : '°F'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-6">
        
        {/* Search controls + Browser Location */}
        <section className="bg-white/80 dark:bg-slate-900/40 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl backdrop-blur-md flex flex-col md:flex-row gap-4 items-center">
          <div className="w-full md:flex-1">
            <WeatherSearch
              onSearch={handleSearchCity}
              onSelectCoords={fetchWeatherForLocation}
              isLoading={isLoading}
              savedLocations={savedLocations}
              onToggleSaveLocation={handleToggleSaveLocation}
              currentLocation={currentLocation}
            />
          </div>
          
          <button
            onClick={handleDetectLocation}
            disabled={isDetectingLocation || isLoading}
            type="button"
            className="w-full md:w-auto px-6 py-3 rounded-full bg-slate-100 dark:bg-slate-850 hover:bg-indigo-55 dark:hover:bg-indigo-950/20 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-75 shadow-sm"
          >
            {isDetectingLocation ? (
              <WeatherIcon name="Loader2" className="animate-spin" size={16} />
            ) : (
              <WeatherIcon name="Navigation" className="text-indigo-500 fill-indigo-500/10" size={16} />
            )}
            <span>{isDetectingLocation ? 'Detecting...' : 'Detect My Location'}</span>
          </button>
        </section>

        {/* Error / Warning Alert Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
              id="error-banner"
            >
              <div className="bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 p-4 rounded-2xl flex items-start gap-3">
                <div className="p-1 rounded-lg bg-red-500/20 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0">
                  <WeatherIcon name="AlertCircle" size={18} />
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="font-bold text-sm">Geographical Search Issue</h4>
                  <p className="text-xs leading-relaxed">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  type="button"
                  className="text-red-400 hover:text-red-600 dark:hover:text-red-200 p-1 rounded-lg hover:bg-red-500/10 transition cursor-pointer"
                >
                  <WeatherIcon name="X" size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved Bookmarks strip (Horizontal Scroll) */}
        {savedLocations.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <WeatherIcon name="Star" className="text-amber-500 fill-amber-500" size={12} /> Bookmarks
            </h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {savedLocations.map((loc) => {
                const isActive = currentLocation && (currentLocation.id === loc.id || (currentLocation.latitude === loc.latitude && currentLocation.longitude === loc.longitude));
                return (
                  <div
                    key={loc.id}
                    className="flex-shrink-0 flex items-center"
                  >
                    <button
                      onClick={() => fetchWeatherForLocation(loc)}
                      type="button"
                      className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-sm border ${
                        isActive
                          ? 'bg-indigo-600 text-white border-transparent'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-55 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <WeatherIcon name="MapPin" size={12} />
                      <span>{loc.name}</span>
                      {loc.country_code && <span className={`text-[9px] ${isActive ? 'text-indigo-200' : 'text-slate-400'} uppercase font-bold`}>{loc.country_code}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Primary Dashboard Content Panel */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 space-y-4"
              id="loader-screen"
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-indigo-500">
                  <WeatherIcon name="CloudSun" size={24} className="animate-bounce" />
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Retrieving precise meteorological projections...
              </p>
            </motion.div>
          ) : weatherData ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Top Row: Current Weather & Insights Summary Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <CurrentWeather weather={weatherData} isCelsius={isCelsius} />
                </div>
                
                {/* Additional Quick Stats Card */}
                <div className="bg-white/80 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-xl backdrop-blur-sm relative overflow-hidden">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mb-4">
                      <WeatherIcon name="Info" className="text-indigo-500" size={14} /> Astrological & Hydrological
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Sunrise / Sunset times for today */}
                      <div className="flex items-center justify-between p-3.5 bg-slate-55 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-900/50">
                        <div className="flex items-center gap-3">
                          <WeatherIcon name="Sunrise" className="text-amber-500" size={20} />
                          <div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-display">Sunrise</p>
                            <p className="text-[10px] text-slate-400 font-medium">First light</p>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 font-mono">
                          {weatherData.daily[0]?.sunrise || 'N/A'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-slate-55 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-900/50">
                        <div className="flex items-center gap-3">
                          <WeatherIcon name="Sunset" className="text-indigo-400" size={20} />
                          <div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-display">Sunset</p>
                            <p className="text-[10px] text-slate-400 font-medium">Dusk fall</p>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 font-mono">
                          {weatherData.daily[0]?.sunset || 'N/A'}
                        </span>
                      </div>

                      {/* Rain Probability for today */}
                      <div className="flex items-center justify-between p-3.5 bg-slate-55 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-900/50">
                        <div className="flex items-center gap-3">
                          <WeatherIcon name="Droplets" className="text-indigo-500" size={20} />
                          <div>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-display">Precipitation Prob.</p>
                            <p className="text-[10px] text-slate-400 font-medium">Likelihood of rain/showers</p>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 font-mono">
                          {weatherData.daily[0]?.precipitationProbability !== undefined ? `${weatherData.daily[0].precipitationProbability}%` : '0%'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
                    <WeatherIcon name="CheckCircle2" className="text-emerald-500" size={14} />
                    <span>Real-time projections synced successfully.</span>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <Recommendations weather={weatherData} />

              {/* 7-Day Forecast */}
              <ForecastSection weather={weatherData} isCelsius={isCelsius} />

            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 max-w-md mx-auto space-y-4"
              id="empty-welcome-screen"
            >
              <div className="p-4 bg-indigo-50 dark:bg-slate-900 rounded-full w-20 h-20 mx-auto flex items-center justify-center text-indigo-500">
                <WeatherIcon name="CloudSun" size={40} />
              </div>
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
                Welcome to Weather Intelligence
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Enter a city name above or select one from the quick suggestions to explore deep meteorological analytics and smart daily recommendations.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Humble Footer */}
      <footer className="mt-20 border-t border-slate-200/60 dark:border-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
          <div className="flex items-center gap-1">
            <span>Powered by</span>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-500 hover:underline font-bold"
            >
              Open-Meteo Public APIs
            </a>
          </div>
          <div>
            <span>© 2026 Weather Intelligence. No API keys or commercial dependencies.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { WeatherDataParsed } from '../types';
import { getWeatherCondition, celsiusToFahrenheit, kmhToMph } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { motion } from 'motion/react';

interface CurrentWeatherProps {
  weather: WeatherDataParsed;
  isCelsius: boolean;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ weather, isCelsius }) => {
  const current = weather.current;
  const condition = getWeatherCondition(current.weatherCode, current.isDay);

  const displayTempNumberOnly = (temp: number) => {
    return isCelsius ? Math.round(temp) : celsiusToFahrenheit(temp);
  };

  const displayWind = (speed: number) => {
    return isCelsius ? `${Math.round(speed)} km/h` : `${kmhToMph(speed)} mph`;
  };

  const displayTempFull = (temp: number) => {
    return isCelsius ? `${Math.round(temp)}°C` : `${celsiusToFahrenheit(temp)}°F`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-3xl border border-slate-200/80 dark:border-white/10 p-8 shadow-2xl relative overflow-hidden transition-all duration-500 bg-gradient-to-br from-indigo-50/90 via-slate-50/50 to-slate-100 dark:from-indigo-950/40 dark:via-slate-900/40 dark:to-slate-950 text-slate-800 dark:text-slate-100"
      id="current-weather-card"
    >
      {/* Decorative ambient blurred orb */}
      <div className="absolute -right-16 -top-16 w-60 h-60 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Main Temperature and Condition */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 uppercase tracking-widest">
                Current Weather
              </span>
              <span className="text-xs font-mono text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <WeatherIcon name="Clock" size={12} />
                {weather.timezone}
              </span>
            </div>

            <div className="pt-2">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                {weather.city}
              </h2>
              {weather.region || weather.country ? (
                <p className="text-sm font-semibold text-slate-400 dark:text-slate-400 mt-1">
                  {condition.label} • {weather.region ? `${weather.region}, ` : ''}{weather.country}
                </p>
              ) : (
                <p className="text-sm font-semibold text-slate-400 dark:text-slate-400 mt-1">
                  {condition.label}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-end gap-6 mt-4">
            <div className="flex flex-col">
              <div className="text-8xl md:text-9xl font-extrabold tracking-tighter leading-none text-slate-950 dark:text-white flex items-start select-none">
                <span>{displayTempNumberOnly(current.temperature)}</span>
                <span className="text-indigo-500 dark:text-indigo-400 text-5xl md:text-6xl font-light ml-1">°</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 pb-2">
              <div className="p-3 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md text-indigo-500 dark:text-indigo-400 flex items-center justify-center">
                <WeatherIcon name={condition.iconName} size={36} className="drop-shadow-lg" />
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Weather Stats */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="grid grid-cols-2 gap-4 bg-white/50 dark:bg-slate-900/60 rounded-3xl p-6 border border-slate-200/60 dark:border-slate-800/80 shadow-md backdrop-blur-sm">
            
            {/* Feels Like Temp */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-slate-800 rounded-xl text-indigo-600 dark:text-indigo-400">
                <WeatherIcon name="Thermometer" size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Feels Like</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {current.apparentTemperature !== undefined ? displayTempFull(current.apparentTemperature) : 'N/A'}
                </p>
              </div>
            </div>

            {/* Wind Speed */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-slate-800 rounded-xl text-indigo-600 dark:text-indigo-400">
                <WeatherIcon name="Wind" size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wind</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {displayWind(current.windSpeed)}
                </p>
              </div>
            </div>

            {/* Humidity */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-slate-800 rounded-xl text-indigo-600 dark:text-indigo-400">
                <WeatherIcon name="Droplets" size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Humidity</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {current.humidity !== undefined ? `${current.humidity}%` : 'N/A'}
                </p>
              </div>
            </div>

            {/* Cloud Cover */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-slate-800 rounded-xl text-indigo-600 dark:text-indigo-400">
                <WeatherIcon name="Cloud" size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clouds</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {current.cloudCover !== undefined ? `${current.cloudCover}%` : 'N/A'}
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Lat/Lon coordinate display in bottom margin */}
      <div className="mt-8 pt-4 border-t border-slate-200/60 dark:border-slate-800/80 flex justify-between items-center text-[10px] font-mono tracking-wider opacity-60">
        <div>LAT/LON: {weather.latitude.toFixed(4)}°N, {weather.longitude.toFixed(4)}°E</div>
        <div className="flex items-center gap-1.5">
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${current.isDay ? 'bg-amber-500 animate-pulse' : 'bg-indigo-400'}`} />
          {current.isDay ? 'DAY LIGHT' : 'NIGHT MODE'}
        </div>
      </div>
    </motion.div>
  );
};

import React, { useState } from 'react';
import { WeatherDataParsed, DailyForecastParsed } from '../types';
import { getWeatherCondition, formatDate, celsiusToFahrenheit } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { motion } from 'motion/react';

interface ForecastSectionProps {
  weather: WeatherDataParsed;
  isCelsius: boolean;
}

export const ForecastSection: React.FC<ForecastSectionProps> = ({ weather, isCelsius }) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(0);
  const daily = weather.daily;

  const displayTemp = (temp: number) => {
    return isCelsius ? `${Math.round(temp)}°` : `${celsiusToFahrenheit(temp)}°`;
  };  return (
    <div className="space-y-4" id="forecast-section">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <WeatherIcon name="Calendar" className="text-indigo-500" size={16} />
          7-Day Weather Projections
        </h3>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase">Click on any day for details</p>
      </div>

      {/* Grid of 7 Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {daily.map((day, index) => {
          const { dayName, formattedDate } = formatDate(day.date);
          const condition = getWeatherCondition(day.weatherCode, true);
          const isSelected = selectedDayIndex === index;

          // Highlight today specially if index is 0
          const isToday = index === 0;

          return (
            <motion.button
              key={day.date}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
              onClick={() => setSelectedDayIndex(index)}
              className={`flex flex-col items-center p-4 rounded-2xl border text-center transition-all duration-300 relative overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                isSelected
                  ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-500 dark:border-indigo-500/50 shadow-xl ring-1 ring-indigo-500/30'
                  : 'bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500/30 dark:hover:border-indigo-500/30 hover:bg-slate-50 dark:hover:bg-slate-900/80'
              }`}
            >
              {isToday && (
                <div className="absolute top-0 right-0 left-0 h-1 bg-indigo-600" />
              )}

              {/* Date */}
              <div className="flex flex-col items-center leading-tight">
                <span className={`text-sm font-extrabold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {isToday ? 'Today' : dayName}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">{formattedDate}</span>
              </div>

              {/* Condition Icon */}
              <div className={`my-4 p-3 rounded-full transition-all duration-300 group-hover:scale-110 ${
                isSelected ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}>
                <WeatherIcon name={condition.iconName} size={20} />
              </div>

              {/* Temperatures */}
              <div className="flex items-baseline justify-center gap-1.5 mt-auto">
                <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {displayTemp(day.tempMax)}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  {displayTemp(day.tempMin)}
                </span>
              </div>

              {/* Rain Probability Indicator */}
              {day.precipitationProbability !== undefined && day.precipitationProbability > 0 && (
                <div className="mt-3 flex items-center gap-0.5 text-[9px] text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded-full">
                  <WeatherIcon name="Droplets" size={8} />
                  <span>{day.precipitationProbability}%</span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Expanded Stats for Selected Day */}
      {selectedDayIndex !== null && daily[selectedDayIndex] && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.3 }}
          className="bg-slate-50 dark:bg-slate-900/40 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 mt-4 shadow-inner"
        >
          {(() => {
            const day = daily[selectedDayIndex];
            const { dayName, formattedDate } = formatDate(day.date);
            const condition = getWeatherCondition(day.weatherCode, true);
            return (
              <div>
                <div className="flex flex-wrap items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60 pb-4 mb-4 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                      {selectedDayIndex === 0 ? "Today's" : `${dayName}, ${formattedDate}`} Meteorological Forecast
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                      {condition.label}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider flex items-center gap-1">
                    <WeatherIcon name="Clock" size={10} />
                    FULL METRIC BREAKDOWN
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  {/* Temp Range */}
                  <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Temperature Range</p>
                    <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-1 flex items-center justify-center gap-2">
                      <span className="text-rose-500 font-semibold">Max {displayTemp(day.tempMax)}</span>
                      <span className="text-indigo-500 font-semibold">Min {displayTemp(day.tempMin)}</span>
                    </p>
                  </div>

                  {/* Apparent Temp Range */}
                  <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Feels Like Range</p>
                    <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-1 flex items-center justify-center gap-2">
                      <span className="text-amber-500 font-semibold">Max {day.apparentTempMax !== undefined ? displayTemp(day.apparentTempMax) : 'N/A'}</span>
                      <span className="text-indigo-500 font-semibold">Min {day.apparentTempMin !== undefined ? displayTemp(day.apparentTempMin) : 'N/A'}</span>
                    </p>
                  </div>

                  {/* Sun Times */}
                  <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sun Cycle</p>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 flex items-center justify-center gap-3">
                      <span className="flex items-center gap-1">
                        <WeatherIcon name="Sunrise" className="text-amber-500" size={14} />
                        {day.sunrise || 'N/A'}
                      </span>
                      <span className="flex items-center gap-1">
                        <WeatherIcon name="Sunset" className="text-indigo-400" size={14} />
                        {day.sunset || 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Precipitation Sum & Prob */}
                  <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800 shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Precipitation</p>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 flex items-center justify-center gap-3">
                      <span className="flex items-center gap-1 text-indigo-500">
                        <WeatherIcon name="Droplets" size={12} />
                        {day.precipitationProbability !== undefined ? `${day.precipitationProbability}%` : 'N/A'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">|</span>
                      <span>
                        {day.precipitationSum !== undefined ? `${day.precipitationSum.toFixed(1)} mm` : '0 mm'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { GeocodingResult } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface WeatherSearchProps {
  onSearch: (city: string) => Promise<void>;
  onSelectCoords: (geo: GeocodingResult) => void;
  isLoading: boolean;
  savedLocations: GeocodingResult[];
  onToggleSaveLocation: (geo: GeocodingResult) => void;
  currentLocation: GeocodingResult | null;
}

export const WeatherSearch: React.FC<WeatherSearchProps> = ({
  onSearch,
  onSelectCoords,
  isLoading,
  savedLocations,
  onToggleSaveLocation,
  currentLocation,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const popularCities = [
    { name: 'London', country: 'United Kingdom', lat: 51.5085, lon: -0.1257, timezone: 'Europe/London' },
    { name: 'Tokyo', country: 'Japan', lat: 35.6895, lon: 139.6917, timezone: 'Asia/Tokyo' },
    { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, timezone: 'America/New_York' },
    { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris' },
    { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney' },
  ];

  // Fetch geocoding autocomplete as the user types (with delay debouncing)
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearchingSuggestions(true);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`
        );
        const data = await response.json();
        if (data.results && Array.isArray(data.results)) {
          setSuggestions(data.results);
        } else {
          setSuggestions([]);
        }
      } catch (error) {
        console.error('Error fetching autocomplete suggestions:', error);
      } finally {
        setIsSearchingSuggestions(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  };

  const handleSelect = (geo: GeocodingResult) => {
    onSelectCoords(geo);
    setQuery(`${geo.name}${geo.country ? `, ${geo.country}` : ''}`);
    setShowDropdown(false);
  };

  const isCurrentSaved = currentLocation 
    ? savedLocations.some(loc => loc.id === currentLocation.id || (loc.latitude === currentLocation.latitude && loc.longitude === currentLocation.longitude))
    : false;

  return (
    <div className="w-full relative" ref={dropdownRef} id="weather-search-container">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
            <WeatherIcon name="Search" size={16} />
          </div>
          <input
            type="text"
            className="w-full pl-11 pr-10 py-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder-slate-400 dark:placeholder-slate-500 shadow-inner text-sm"
            placeholder="Search city (e.g. New York, Tokyo)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <WeatherIcon name="X" size={16} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-full shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-75"
        >
          {isLoading ? (
            <WeatherIcon name="Loader2" className="animate-spin" size={16} />
          ) : (
            <WeatherIcon name="Search" size={16} />
          )}
          <span>Search</span>
        </button>

        {currentLocation && (
          <button
            type="button"
            onClick={() => onToggleSaveLocation(currentLocation)}
            title={isCurrentSaved ? "Remove from Bookmarks" : "Save to Bookmarks"}
            className={`p-3 rounded-full border transition-all shadow-md cursor-pointer flex items-center justify-center ${
              isCurrentSaved
                ? 'bg-amber-500/10 border-amber-300 dark:border-amber-950 text-amber-500 hover:bg-amber-500/20'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
            }`}
          >
            <WeatherIcon name="Star" className={isCurrentSaved ? 'fill-amber-500' : ''} size={16} />
          </button>
        )}
      </form>

      {/* Autocomplete / Popular Cities dropdown */}
      {showDropdown && (
        <div className="absolute w-full mt-2 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          
          {/* Autocomplete Suggestions */}
          {query.trim().length >= 2 && (
            <div className="p-1">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <WeatherIcon name="MapPin" size={12} /> Search Results
              </div>
              
              {isSearchingSuggestions && (
                <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <WeatherIcon name="Loader2" className="animate-spin" size={16} />
                  Searching geographical registry...
                </div>
              )}

              {!isSearchingSuggestions && suggestions.length === 0 && (
                <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                  No matching cities found
                </div>
              )}

              {!isSearchingSuggestions && suggestions.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => handleSelect(result)}
                  className="w-full text-left px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition flex items-center justify-between text-sm group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-400 group-hover:text-indigo-500 transition">
                      <WeatherIcon name="MapPin" size={16} />
                    </span>
                    <div className="truncate">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{result.name}</span>
                      <span className="text-slate-400 text-xs ml-1.5">
                        {result.admin1 ? `${result.admin1}, ` : ''}
                        {result.country || ''}
                      </span>
                    </div>
                  </div>
                  {result.country_code && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase">
                      {result.country_code}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Saved Bookmarked Locations */}
          {query.trim().length < 2 && savedLocations.length > 0 && (
            <div className="p-1 border-b border-slate-100 dark:border-slate-800/60">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <WeatherIcon name="Star" className="text-amber-500 fill-amber-500" size={12} /> Bookmarked Locations
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-1">
                {savedLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelect(loc)}
                    className="text-left px-3 py-2 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 rounded-xl transition flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 group"
                  >
                    <WeatherIcon name="MapPin" size={14} className="text-indigo-500" />
                    <div className="truncate">
                      <span className="font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">{loc.name}</span>
                      <span className="text-slate-400 text-xs block truncate">
                        {loc.country ? loc.country : ''}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Popular Cities */}
          {query.trim().length < 2 && (
            <div className="p-1">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <WeatherIcon name="TrendingUp" size={12} /> Quick Shortcuts
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 p-1">
                {popularCities.map((city, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelect({
                      id: 999900 + index,
                      name: city.name,
                      latitude: city.lat,
                      longitude: city.lon,
                      country: city.country,
                      timezone: city.timezone
                    })}
                    className="px-3 py-2 text-center text-xs bg-slate-50 dark:bg-slate-800/40 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition font-medium border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/40"
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

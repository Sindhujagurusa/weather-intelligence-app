import { 
  WeatherConditionInfo, 
  WeatherDataParsed, 
  PlanningRecommendation,
  DailyForecastParsed
} from '../types';

/**
 * Maps WMO weather interpretation codes to human-readable text, icons, and theme classes.
 */
export function getWeatherCondition(code: number, isDay: boolean = true): WeatherConditionInfo {
  // WMO Code list: https://open-meteo.com/en/docs
  switch (code) {
    case 0:
      return {
        label: isDay ? 'Clear Sky' : 'Clear Night',
        iconName: isDay ? 'Sun' : 'Moon',
        bgClass: isDay 
          ? 'from-sky-400 via-amber-200 to-amber-100 dark:from-slate-900 dark:via-amber-950/20 dark:to-slate-900'
          : 'from-slate-900 via-indigo-950 to-slate-950 dark:from-slate-950 dark:via-indigo-950/50 dark:to-slate-950',
        textClass: isDay ? 'text-amber-800 dark:text-amber-200' : 'text-indigo-200 dark:text-indigo-100',
        cardBgClass: isDay ? 'bg-amber-50/70 border-amber-200/50 dark:bg-slate-900/80 dark:border-amber-950/30' : 'bg-indigo-950/40 border-indigo-900/50 dark:bg-slate-900/80 dark:border-indigo-950/30'
      };
    case 1:
    case 2:
      return {
        label: 'Partly Cloudy',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        bgClass: isDay 
          ? 'from-blue-400 via-sky-300 to-sky-100 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-900'
          : 'from-slate-900 via-slate-950 to-slate-950 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950',
        textClass: 'text-slate-800 dark:text-slate-200',
        cardBgClass: 'bg-white/60 border-slate-200/50 dark:bg-slate-900/80 dark:border-slate-800/50'
      };
    case 3:
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgClass: 'from-slate-400 via-slate-300 to-slate-200 dark:from-slate-900 dark:via-slate-800/40 dark:to-slate-950',
        textClass: 'text-slate-800 dark:text-slate-300',
        cardBgClass: 'bg-slate-100/70 border-slate-300/50 dark:bg-slate-900/80 dark:border-slate-800/50'
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        iconName: 'CloudFog',
        bgClass: 'from-slate-300 via-zinc-200 to-zinc-100 dark:from-slate-900 dark:via-zinc-900/40 dark:to-slate-950',
        textClass: 'text-zinc-700 dark:text-zinc-300',
        cardBgClass: 'bg-zinc-100/70 border-zinc-200/50 dark:bg-slate-900/80 dark:border-slate-800/50'
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        iconName: 'CloudDrizzle',
        bgClass: 'from-blue-300 via-slate-200 to-zinc-100 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-950',
        textClass: 'text-blue-800 dark:text-blue-300',
        cardBgClass: 'bg-blue-50/70 border-blue-200/50 dark:bg-slate-900/80 dark:border-blue-950/30'
      };
    case 56:
    case 57:
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgClass: 'from-cyan-200 via-slate-100 to-blue-50 dark:from-slate-900 dark:via-cyan-950/20 dark:to-slate-950',
        textClass: 'text-cyan-800 dark:text-cyan-300',
        cardBgClass: 'bg-cyan-50/70 border-cyan-200/50 dark:bg-slate-900/80 dark:border-cyan-950/30'
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rainy',
        iconName: 'CloudRain',
        bgClass: 'from-sky-600 via-sky-800 to-slate-900 dark:from-slate-950 dark:via-sky-950/40 dark:to-slate-950',
        textClass: 'text-sky-100 dark:text-sky-200',
        cardBgClass: 'bg-sky-950/40 border-sky-900/50 dark:bg-slate-900/80 dark:border-sky-950/30'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snowy',
        iconName: 'Snowflake',
        bgClass: 'from-blue-100 via-sky-50 to-white dark:from-slate-900 dark:via-sky-950/20 dark:to-slate-950',
        textClass: 'text-sky-800 dark:text-sky-300',
        cardBgClass: 'bg-white/80 border-sky-100/50 dark:bg-slate-900/80 dark:border-sky-900/30'
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        iconName: 'CloudHail',
        bgClass: 'from-cyan-400 via-sky-700 to-slate-900 dark:from-slate-950 dark:via-cyan-950/30 dark:to-slate-950',
        textClass: 'text-cyan-100 dark:text-cyan-200',
        cardBgClass: 'bg-cyan-950/40 border-cyan-900/50 dark:bg-slate-900/80 dark:border-cyan-950/30'
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'CloudSnow',
        bgClass: 'from-blue-200 via-sky-100 to-slate-50 dark:from-slate-900 dark:via-sky-950/20 dark:to-slate-950',
        textClass: 'text-sky-700 dark:text-sky-300',
        cardBgClass: 'bg-sky-50/70 border-sky-200/50 dark:bg-slate-900/80 dark:border-sky-950/30'
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgClass: 'from-violet-950 via-slate-900 to-purple-950 dark:from-slate-950 dark:via-violet-950/30 dark:to-slate-950',
        textClass: 'text-violet-200 dark:text-violet-100',
        cardBgClass: 'bg-violet-950/40 border-violet-900/50 dark:bg-slate-900/80 dark:border-violet-950/30'
      };
    default:
      return {
        label: 'Unknown',
        iconName: 'Cloud',
        bgClass: 'from-slate-300 via-slate-200 to-slate-100 dark:from-slate-900 dark:via-slate-800/30 dark:to-slate-950',
        textClass: 'text-slate-700 dark:text-slate-300',
        cardBgClass: 'bg-slate-100/70 border-slate-200/50 dark:bg-slate-900/80 dark:border-slate-800/50'
      };
  }
}

/**
 * Format string dates like '2026-07-06' to prettier formats like 'Mon, Jul 6'
 */
export function formatDate(dateStr: string): { dayName: string; formattedDate: string } {
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return { dayName: dateStr, formattedDate: '' };
    
    // Create Date using parts to prevent timezone offsets
    const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    return { dayName, formattedDate };
  } catch {
    return { dayName: dateStr, formattedDate: '' };
  }
}

/**
 * Parses the Open-Meteo API response to our custom types
 */
export function parseWeatherData(
  city: string, 
  country: string | undefined, 
  region: string | undefined,
  geoData: { latitude: number; longitude: number; timezone: string },
  apiData: any
): WeatherDataParsed {
  const current = apiData.current;
  const daily = apiData.daily;

  const currentParsed = {
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
    time: current.time,
    cloudCover: current.cloud_cover,
  };

  const dailyForecasts: DailyForecastParsed[] = [];
  if (daily && daily.time) {
    for (let i = 0; i < daily.time.length; i++) {
      dailyForecasts.push({
        date: daily.time[i],
        weatherCode: daily.weather_code[i],
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        apparentTempMax: daily.apparent_temperature_max?.[i],
        apparentTempMin: daily.apparent_temperature_min?.[i],
        precipitationProbability: daily.precipitation_probability_max?.[i],
        precipitationSum: daily.precipitation_sum?.[i],
        windSpeedMax: daily.wind_speed_10m_max?.[i],
        sunrise: daily.sunrise?.[i]?.split('T')?.[1],
        sunset: daily.sunset?.[i]?.split('T')?.[1],
      });
    }
  }

  return {
    city,
    country,
    region,
    latitude: geoData.latitude,
    longitude: geoData.longitude,
    timezone: geoData.timezone,
    current: currentParsed,
    daily: dailyForecasts,
  };
}

/**
 * Temperature converter helpers
 */
export function celsiusToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

/**
 * Computes deep planning recommendations based on current and daily forecast data
 */
export function generateRecommendations(weather: WeatherDataParsed): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const currentTemp = weather.current.temperature;
  const currentCode = weather.current.weatherCode;
  const currentCondition = getWeatherCondition(currentCode, weather.current.isDay);

  // Look ahead in the next 3 days of forecast for upcoming alerts
  const next3Days = weather.daily.slice(0, 3);
  const rainExpectedSoon = next3Days.some(d => {
    // 51 to 67 are rain/drizzle codes, 80 to 82 are rain showers
    const c = d.weatherCode;
    return (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || (d.precipitationProbability !== undefined && d.precipitationProbability > 50) || (d.precipitationSum !== undefined && d.precipitationSum > 1.0);
  });

  const heavyPrecipitation = next3Days.some(d => (d.precipitationSum !== undefined && d.precipitationSum > 10.0));
  const freezingExpected = next3Days.some(d => d.tempMin < 0);
  const snowExpected = next3Days.some(d => {
    const c = d.weatherCode;
    return (c >= 71 && c <= 77) || (c >= 85 && c <= 86);
  });
  const stormsExpected = next3Days.some(d => d.weatherCode >= 95);
  const maxTempSoon = Math.max(...next3Days.map(d => d.tempMax));
  const minTempSoon = Math.min(...next3Days.map(d => d.tempMin));

  // 1. Temperature-based Alerts & Apparel Guidelines
  if (currentTemp >= 30 || maxTempSoon >= 30) {
    recommendations.push({
      id: 'hydration',
      type: 'warning',
      title: 'Hydration & Sun Safety',
      description: `Temperature exceeds 30°C (${celsiusToFahrenheit(Math.max(currentTemp, maxTempSoon))}°F). Drink plenty of water, wear light and breathable clothing, and apply SPF 30+ sunscreen.`,
      iconName: 'SunDim'
    });
  } else if (currentTemp <= 10 || minTempSoon <= 10) {
    const isBelowFreezing = currentTemp <= 0 || minTempSoon <= 0;
    recommendations.push({
      id: 'warm_clothing',
      type: isBelowFreezing ? 'danger' : 'warning',
      title: isBelowFreezing ? 'Sub-Zero Freeze Alert' : 'Warm Layering Advised',
      description: isBelowFreezing
        ? `Below freezing temperatures detected! Wear heavy insulated coats, gloves, thermal layers, and headwear. Watch for black ice on walk paths.`
        : `Chilly conditions (below 10°C / 50°F). We recommend a warm jacket, fleece, or windbreaker for outdoor commutes.`,
      iconName: 'Shirt'
    });
  } else {
    // Pleasant temperature range
    recommendations.push({
      id: 'pleasant_apparel',
      type: 'success',
      title: 'Comfortable Dress Weather',
      description: 'Temperatures are moderate and pleasant. A light sweater, long sleeve, or casual tee is perfect for today.',
      iconName: 'Smile'
    });
  }

  // 2. Umbrella / Rain Alerts
  if (rainExpectedSoon) {
    const isRainingNow = (currentCode >= 51 && currentCode <= 67) || (currentCode >= 80 && currentCode <= 82);
    recommendations.push({
      id: 'umbrella',
      type: 'danger',
      title: isRainingNow ? 'Umbrella Needed Immediately' : 'Keep Umbrella Handy',
      description: isRainingNow
        ? 'Precipitation is actively falling. Carry an umbrella or wear a waterproof rain jacket with hood if stepping outside.'
        : 'Rain is highly probable within the next 24-48 hours. Keep rain gear near your door or in your vehicle.',
      iconName: 'Umbrella'
    });
  }

  // 3. Storm warnings
  if (stormsExpected) {
    recommendations.push({
      id: 'thunderstorm',
      type: 'danger',
      title: 'Thunderstorms Forecasted',
      description: 'Active electrical storms are in the area or coming. Secure outdoor belongings, avoid open fields/tall trees, and stay indoors if you hear thunder.',
      iconName: 'Zap'
    });
  }

  // 4. Fog warning
  if (currentCode === 45 || currentCode === 48) {
    recommendations.push({
      id: 'fog_caution',
      type: 'warning',
      title: 'Low Road Visibility',
      description: 'Heavy fog is limiting visibility. If driving, use low-beam headlights, maintain a larger safety buffer, and allow extra commute time.',
      iconName: 'Compass'
    });
  }

  // 5. High wind speed
  const maxWind = Math.max(weather.current.windSpeed, ...(next3Days.map(d => d.windSpeedMax || 0)));
  if (maxWind >= 24) {
    recommendations.push({
      id: 'high_winds',
      type: 'warning',
      title: 'Strong Windy Gusts',
      description: `Wind speeds are averaging up to ${Math.round(maxWind)} km/h. Secure lightweight outdoor furniture and hold hats or loose accessories firmly.`,
      iconName: 'Wind'
    });
  }

  // 6. Perfect Day Activities
  const isExtremelyPleasant = 
    currentTemp >= 16 && 
    currentTemp <= 26 && 
    (currentCode === 0 || currentCode === 1 || currentCode === 2) && 
    weather.current.windSpeed < 20;

  if (isExtremelyPleasant) {
    recommendations.push({
      id: 'outdoor_activities',
      type: 'success',
      title: 'Excellent Outdoor Planning',
      description: 'Beautiful, mild clear weather! Today is ideal for cycling, a picnic in the park, jogging, or a weekend hiking trip.',
      iconName: 'Navigation'
    });
  } else if (currentCode === 0 && currentTemp > 26 && currentTemp < 32) {
    recommendations.push({
      id: 'beach_or_pool',
      type: 'success',
      title: 'Splendid Pool or Beach Day',
      description: 'The weather is warm and bright. Excellent opportunity for swimming, iced refreshments, or shaded outdoor lounges.',
      iconName: 'Palmtree'
    });
  }

  // 7. Snow recommendations
  if (snowExpected) {
    recommendations.push({
      id: 'snow_activities',
      type: 'info',
      title: 'Snowfall Advisory',
      description: 'Snowfall is expected. Perfect for building a snowman or hitting the slopes, but prepare for icy driveways and shovel early!',
      iconName: 'Snowflake'
    });
  }

  return recommendations;
}

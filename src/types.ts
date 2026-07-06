export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1_id?: number;
  admin2_id?: number;
  timezone: string;
  population?: number;
  country_id?: number;
  country?: string;
  admin1?: string;
  admin2?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms: number;
}

export interface WeatherConditionInfo {
  label: string;
  iconName: string; // Used to pick correct Lucide icon
  bgClass: string;   // Tailind classes for background
  textClass: string; // Tailwind classes for text
  cardBgClass: string; // Tailwind classes for cards
}

export interface CurrentWeatherParsed {
  temperature: number;
  apparentTemperature?: number;
  humidity?: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  time: string;
  cloudCover?: number;
}

export interface DailyForecastParsed {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax?: number;
  apparentTempMin?: number;
  precipitationProbability?: number;
  precipitationSum?: number;
  windSpeedMax?: number;
  sunrise?: string;
  sunset?: string;
}

export interface WeatherDataParsed {
  city: string;
  country?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeatherParsed;
  daily: DailyForecastParsed[];
}

export interface SavedLocation {
  id: string; // name_lat_lon
  name: string;
  country?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface PlanningRecommendation {
  id: string;
  type: 'danger' | 'warning' | 'info' | 'success';
  title: string;
  description: string;
  iconName: string;
}

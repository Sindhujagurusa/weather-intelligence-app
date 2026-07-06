import React from 'react';
import * as Icons from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = '', size = 24 }) => {
  // Safe registry of used icons in the app
  const iconMap: Record<string, React.ComponentType<any>> = {
    Sun: Icons.Sun,
    Moon: Icons.Moon,
    CloudSun: Icons.CloudSun,
    CloudMoon: Icons.CloudMoon,
    Cloud: Icons.Cloud,
    CloudFog: Icons.CloudFog,
    CloudDrizzle: Icons.CloudDrizzle,
    CloudSnow: Icons.CloudSnow,
    CloudRain: Icons.CloudRain,
    Snowflake: Icons.Snowflake,
    CloudHail: Icons.CloudHail,
    CloudLightning: Icons.CloudLightning,
    SunDim: Icons.SunDim,
    Shirt: Icons.Shirt,
    Smile: Icons.Smile,
    Umbrella: Icons.Umbrella,
    Zap: Icons.Zap,
    Compass: Icons.Compass,
    Wind: Icons.Wind,
    Navigation: Icons.Navigation,
    Palmtree: Icons.Palmtree,
    
    // UI Icons
    Search: Icons.Search,
    MapPin: Icons.MapPin,
    Loader2: Icons.Loader2,
    Droplets: Icons.Droplets,
    Thermometer: Icons.Thermometer,
    Sunset: Icons.Sunset,
    Sunrise: Icons.Sunrise,
    TrendingUp: Icons.TrendingUp,
    TrendingDown: Icons.TrendingDown,
    ChevronRight: Icons.ChevronRight,
    History: Icons.History,
    Star: Icons.Star,
    Trash2: Icons.Trash2,
    Volume2: Icons.Volume2,
    CloudSunRain: Icons.CloudSunRain,
    Calendar: Icons.Calendar,
    Info: Icons.Info,
    Gauge: Icons.Gauge,
    Clock: Icons.Clock,
    Sparkles: Icons.Sparkles,
    AlertCircle: Icons.AlertCircle,
    InfoCircle: Icons.Info,
    CheckCircle2: Icons.CheckCircle2,
    HelpCircle: Icons.HelpCircle,
    X: Icons.X,
    Heart: Icons.Heart,
  };

  const IconComponent = iconMap[name] || Icons.Cloud;

  return <IconComponent className={className} size={size} />;
};

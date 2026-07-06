import React from 'react';
import { WeatherDataParsed } from '../types';
import { generateRecommendations } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { motion } from 'motion/react';

interface RecommendationsProps {
  weather: WeatherDataParsed;
}

export const Recommendations: React.FC<RecommendationsProps> = ({ weather }) => {
  const recommendations = generateRecommendations(weather);

  const getCardStyles = (type: string) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-red-500/5 dark:bg-red-500/5 border-red-100 dark:border-red-500/20',
          title: 'text-red-900 dark:text-red-400',
          icon: 'text-red-500 bg-red-100/80 dark:bg-red-500/15',
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/5 dark:bg-amber-500/5 border-amber-100 dark:border-amber-500/20',
          title: 'text-amber-900 dark:text-amber-400',
          icon: 'text-amber-500 bg-amber-100/80 dark:bg-amber-500/15',
        };
      case 'success':
        return {
          bg: 'bg-emerald-500/5 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/20',
          title: 'text-emerald-900 dark:text-emerald-400',
          icon: 'text-emerald-500 bg-emerald-100/80 dark:bg-emerald-500/15',
        };
      case 'info':
      default:
        return {
          bg: 'bg-indigo-500/5 dark:bg-indigo-500/5 border-indigo-100 dark:border-indigo-500/20',
          title: 'text-indigo-900 dark:text-indigo-400',
          icon: 'text-indigo-500 bg-indigo-100/80 dark:bg-indigo-500/15',
        };
    }
  };

  return (
    <div className="space-y-4" id="recommendations-container">
      <div className="flex items-center gap-2">
        <WeatherIcon name="Sparkles" className="text-indigo-500 dark:text-indigo-400 animate-pulse" size={20} />
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Smart Planning Recommendations
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((rec, index) => {
          const styles = getCardStyles(rec.type);
          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`p-5 rounded-2xl border ${styles.bg} flex items-start gap-4 transition-all duration-300 shadow-sm`}
            >
              <div className={`p-3 rounded-xl ${styles.icon} flex-shrink-0 flex items-center justify-center`}>
                <WeatherIcon name={rec.iconName} size={20} />
              </div>
              <div className="space-y-1">
                <h4 className={`font-extrabold text-sm leading-snug ${styles.title}`}>
                  {rec.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {rec.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

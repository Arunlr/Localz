import { forwardRef } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle, Clock, MapPin, Navigation, Phone, Star, TrendingUp } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { Place } from '../types/place';

interface PlaceCardProps {
  place: Place;
  index: number;
  getTypeIcon: (type: string) => any;
  getTypeColor: (type: string) => string;
  onPlaceClick?: (place: Place) => void;
}

export const PlaceCard = forwardRef<HTMLDivElement, PlaceCardProps>(
  ({ place, index, getTypeIcon, getTypeColor, onPlaceClick }, ref) => {
    const TypeIcon = getTypeIcon(place.type);

    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ delay: Math.min(index * 0.04, 0.3) }}
        whileHover={{ y: -6 }}
        onClick={() => onPlaceClick?.(place)}
        className="group relative bg-white/5 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 hover:border-indigo-400/50 shadow-xl transition-all cursor-pointer"
      >
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
          {place.trending && (
            <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg text-white text-xs font-bold shadow-lg">
              <TrendingUp className="w-3 h-3" />
              TRENDING
            </div>
          )}
          {place.recentlyVerified && (
            <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg text-white text-xs font-bold shadow-lg">
              <Clock className="w-3 h-3" />
              NEW
            </div>
          )}
        </div>

        <div className="relative h-48 bg-slate-900 overflow-hidden">
          <ImageWithFallback
            src={place.image}
            alt={place.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent z-10" />

          <div className="absolute bottom-3 left-3 z-20">
            <div className={`flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r ${getTypeColor(place.type)} rounded-xl text-white font-bold text-sm shadow-lg`}>
              <TypeIcon className="w-4 h-4" />
              <span className="capitalize">{place.type}</span>
            </div>
          </div>

          <div className="absolute top-3 right-3 z-20">
            <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-950/80 border border-white/15 backdrop-blur-sm rounded-xl font-bold text-sm shadow-lg text-white">
              <Navigation className="w-3 h-3 text-indigo-400" />
              <span>{place.distance.toFixed(1)} km</span>
            </div>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-black text-xl text-white mb-1 group-hover:text-indigo-300 transition-colors">
            {place.name}
          </h3>
          <p className="text-sm text-slate-400 flex items-center gap-1 mb-3">
            <MapPin className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
            <span className="truncate">{place.address}</span>
          </p>

          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-bold text-white">{place.rating}</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-slate-300">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold">{place.verificationCount}</span>
              <span className="text-slate-400">verifications</span>
            </div>
          </div>

          {place.price && (
            <div className="mb-3">
              <span className="text-sm font-bold text-indigo-300">{place.price}</span>
            </div>
          )}

          <p className="text-xs text-slate-300 line-clamp-2 mb-3">{place.description}</p>

          <div className="mb-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-medium">{place.hours}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <a
                href={`tel:${place.phone}`}
                className="font-medium hover:text-cyan-300 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {place.phone}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {place.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="px-2 py-1 bg-indigo-500/15 border border-indigo-400/20 text-indigo-200 text-xs font-semibold rounded-lg"
              >
                {amenity}
              </span>
            ))}
            {place.amenities.length > 3 && (
              <span className="px-2 py-1 bg-white/10 text-slate-300 text-xs font-semibold rounded-lg">
                +{place.amenities.length - 3} more
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
              window.open(mapsUrl, '_blank');
            }}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            <span>Get Directions</span>
          </button>
        </div>

        {place.verified && (
          <div className="absolute top-3 right-24 z-20" title="Verified Place">
            <div className="p-1.5 bg-emerald-500 rounded-full shadow-lg">
              <Award className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        )}
      </motion.div>
    );
  }
);

PlaceCard.displayName = 'PlaceCard';

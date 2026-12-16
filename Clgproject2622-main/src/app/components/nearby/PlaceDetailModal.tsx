import { useEffect, useState } from 'react';
import { CheckCircle, Clock, MapPin, Navigation, Phone, Shield, Star, X, MessageSquare, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { fetchPlaceReviews, type ReviewRecord } from '@/services/localzApi';
import type { Place } from '../../types/place';

interface PlaceDetailModalProps {
  place: Place | null;
  onClose: () => void;
}

export function PlaceDetailModal({ place, onClose }: PlaceDetailModalProps) {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    if (!place?.id) {
      setReviews([]);
      return;
    }
    let cancelled = false;
    setLoadingReviews(true);
    fetchPlaceReviews(place.id)
      .then((list) => {
        if (!cancelled) setReviews(list);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReviews(false);
      });
    return () => {
      cancelled = true;
    };
  }, [place?.id]);

  return (
    <AnimatePresence>
      {place && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-white/15 rounded-3xl shadow-2xl z-[101]"
          >
            <div className="relative h-56 overflow-hidden">
              <ImageWithFallback
                src={place.image}
                alt={place.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/15 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-indigo-600/90 text-white text-xs font-bold uppercase tracking-wider mb-2">
                    {place.type}
                  </span>
                  <h2 className="text-2xl font-black text-white">{place.name}</h2>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-sm font-bold text-white">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span>{place.rating}</span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-slate-300 text-sm leading-relaxed">{place.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200">
                  <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>{place.address}</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200">
                  <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{place.hours}</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200">
                  <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span>{place.phone}</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-xl p-3 text-slate-200">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{place.verificationCount} local verifications</span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Amenities &amp; Highlights
                </h3>
                <div className="flex flex-wrap gap-2">
                  {place.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="px-3 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-semibold"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                  Submitted Community Reviews ({reviews.length})
                </h3>
                {loadingReviews ? (
                  <p className="text-xs text-slate-400">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p className="text-xs text-slate-400 bg-white/5 border border-white/10 rounded-xl p-3">
                    No Supabase reviews submitted for this place yet. Be the first to review it!
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{rev.authorName}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-amber-400 font-bold">{rev.rating}/5 ★</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                rev.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : rev.status === 'flagged'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {rev.status}
                            </span>
                          </div>
                        </div>
                        <p className="text-slate-300">{rev.reviewText}</p>
                        {rev.status === 'flagged' && (
                          <p className="text-amber-300 flex items-center gap-1 text-[11px]">
                            <AlertTriangle className="w-3 h-3" />
                            Flagged by AI check (risk {rev.aiRiskScore}/100)
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => {
                    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
                    window.open(mapsUrl, '_blank');
                  }}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions ({place.distance.toFixed(1)} km)
                </button>
                <button
                  onClick={() => {
                    onClose();
                    navigate('/add-review', {
                      state: {
                        placeId: place.id,
                        placeName: place.name,
                        placeType: place.type,
                        address: place.address,
                      },
                    });
                  }}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
                >
                  <Shield className="w-4 h-4" />
                  Write a Review
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

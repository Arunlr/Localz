import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity, CheckCircle, Coffee, Dumbbell, GraduationCap, Home, Hotel,
  MapPin, MoreHorizontal, Navigation, Radio, Search, Sparkles, Star,
  Target, Ticket, TrendingUp, Trophy, Utensils
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PlaceCard } from '../components/PlaceCard';
import { PlaceDetailModal } from '../components/nearby/PlaceDetailModal';
import { calculateDistance, getMockNearbyPlaces } from '../data/nearbyPlacesData';
import { fetchAllPlaces } from '@/services/localzApi';
import type { Place, PlaceType } from '../types/place';

const TYPE_META: Record<
  PlaceType,
  { label: string; subtitle: string; icon: any; gradient: string }
> = {
  hotel: { label: 'Hotels', subtitle: 'verified properties', icon: Hotel, gradient: 'from-blue-500 to-cyan-500' },
  gym: { label: 'Gyms & Fitness', subtitle: 'verified centers', icon: Dumbbell, gradient: 'from-orange-500 to-amber-500' },
  restaurant: { label: 'Restaurants', subtitle: 'verified restaurants', icon: Utensils, gradient: 'from-red-500 to-orange-500' },
  hospital: { label: 'Hospitals', subtitle: 'verified hospitals', icon: Activity, gradient: 'from-teal-500 to-cyan-500' },
  neighborhood: { label: 'Neighborhoods', subtitle: 'verified areas', icon: Home, gradient: 'from-purple-500 to-indigo-500' },
  school: { label: 'Schools & Colleges', subtitle: 'verified institutions', icon: GraduationCap, gradient: 'from-green-500 to-emerald-500' },
  cafe: { label: 'Cafes', subtitle: 'verified cafes', icon: Coffee, gradient: 'from-amber-500 to-yellow-500' },
  amusement: { label: 'Amusement Parks', subtitle: 'verified parks', icon: Ticket, gradient: 'from-pink-500 to-rose-500' },
  sports: { label: 'Sports Academy', subtitle: 'verified academies', icon: Trophy, gradient: 'from-yellow-500 to-orange-500' },
  other: { label: 'Other Places', subtitle: 'verified places', icon: MoreHorizontal, gradient: 'from-slate-500 to-slate-600' },
};

const TYPE_ORDER: PlaceType[] = [
  'hotel',
  'gym',
  'neighborhood',
  'school',
  'cafe',
  'amusement',
  'hospital',
  'sports',
  'restaurant',
  'other',
];

export default function NearbyPlaces() {
  const location = useLocation();
  const state = (location.state as {
    latitude?: number;
    longitude?: number;
    selectedType?: PlaceType;
    searchQuery?: string;
  }) || {};

  const latitude = state.latitude ?? 12.9716;
  const longitude = state.longitude ?? 77.5946;

  const [selectedType, setSelectedType] = useState<'all' | PlaceType>(state.selectedType ?? 'all');
  const [searchQuery, setSearchQuery] = useState(state.searchQuery ?? '');
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'verifications'>('distance');
  const [maxDistance, setMaxDistance] = useState(10);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [remotePlaces, setRemotePlaces] = useState<Place[]>([]);

  useEffect(() => {
    fetchAllPlaces()
      .then((list) => {
        const normalized: Place[] = list.map((p) => {
          const lat = Number(p.latitude) || latitude;
          const lon = Number(p.longitude) || longitude;
          return {
            id: p.id,
            name: p.name,
            type: (p.type as PlaceType) || 'other',
            rating: p.rating || 0,
            verificationCount: p.verificationCount || 0,
            distance: calculateDistance(latitude, longitude, lat, lon),
            latitude: lat,
            longitude: lon,
            address: p.address,
            price: p.price,
            verified: Boolean(p.verified),
            trending: Boolean(p.trending),
            recentlyVerified: true,
            image: p.image || 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&auto=format&fit=crop',
            amenities: p.amenities || [],
            description: p.description || `${p.name} in ${p.city}`,
            hours: p.hours || 'Open daily',
            phone: p.phone || 'Not listed',
            dietType: p.dietType,
          };
        });
        setRemotePlaces(normalized);
      })
      .catch(() => {
        // Keep local directory if remote fetch fails
      });
  }, [latitude, longitude]);

  const allPlaces = useMemo(() => {
    const local = getMockNearbyPlaces(latitude, longitude);
    const seen = new Set(remotePlaces.map((p) => p.id));
    return [...remotePlaces, ...local.filter((p) => !seen.has(p.id))];
  }, [latitude, longitude, remotePlaces]);

  const sortPlaces = (list: Place[]) =>
    [...list].sort((a, b) => {
      if (sortBy === 'distance') return a.distance - b.distance;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.verificationCount - a.verificationCount;
    });

  const baseFiltered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allPlaces.filter((place) => {
      if (place.distance > maxDistance) return false;
      if (query) {
        const matchesQuery =
          place.name.toLowerCase().includes(query) ||
          place.address.toLowerCase().includes(query) ||
          place.type.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [allPlaces, maxDistance, searchQuery]);

  const filteredPlaces = useMemo(() => {
    let list = baseFiltered;
    if (selectedType !== 'all') {
      list = list.filter((p) => p.type === selectedType);
    }
    if (selectedType === 'restaurant' && dietFilter !== 'all') {
      list = list.filter((p) => p.dietType === dietFilter);
    }
    return sortPlaces(list);
  }, [baseFiltered, selectedType, dietFilter, sortBy]);

  const categorizedPlaces = useMemo(() => {
    const result = {} as Record<PlaceType, Place[]>;
    for (const type of TYPE_ORDER) {
      let group = baseFiltered.filter((p) => p.type === type);
      if (type === 'restaurant' && dietFilter !== 'all') {
        group = group.filter((p) => p.dietType === dietFilter);
      }
      result[type] = sortPlaces(group);
    }
    return result;
  }, [baseFiltered, dietFilter, sortBy]);

  const avgRating =
    filteredPlaces.length > 0
      ? (filteredPlaces.reduce((sum, p) => sum + p.rating, 0) / filteredPlaces.length).toFixed(1)
      : '—';

  const getTypeIcon = (type: string) => TYPE_META[type as PlaceType]?.icon ?? MapPin;
  const getTypeColor = (type: string) => TYPE_META[type as PlaceType]?.gradient ?? 'from-slate-500 to-slate-600';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 relative overflow-hidden">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl shadow-xl border border-white/15">
              <Navigation className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Nearby Places
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/15 rounded-full text-xs font-semibold text-slate-200">
                  <Radio className="w-3.5 h-3.5 text-amber-400" />
                  Scanning {maxDistance} km radius
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                  <Sparkles className="w-3 h-3" />
                  {filteredPlaces.length} Verified Spots
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search places or areas..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm font-semibold outline-none"
            >
              <option value="distance">Sort: Nearest</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="verifications">Sort: Most Verified</option>
            </select>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Total Places</p>
                <p className="text-2xl font-black text-indigo-400 mt-1">{filteredPlaces.length}</p>
              </div>
              <MapPin className="w-8 h-8 text-indigo-400/40" />
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Trending</p>
                <p className="text-2xl font-black text-orange-400 mt-1">
                  {filteredPlaces.filter((p) => p.trending).length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-400/40" />
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Avg Rating</p>
                <p className="text-2xl font-black text-yellow-400 mt-1">{avgRating}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-400/40" />
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase">Verified</p>
                <p className="text-2xl font-black text-emerald-400 mt-1">
                  {filteredPlaces.filter((p) => p.verified).length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-400/40" />
            </div>
          </div>
        </div>

        {/* Distance Radius Control */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 mb-6 flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Search Radius</p>
              <p className="text-xs text-slate-400">Up to {maxDistance} km</p>
            </div>
          </div>

          <input
            type="range"
            min="1"
            max="10"
            value={maxDistance}
            onChange={(e) => setMaxDistance(Number(e.target.value))}
            className="flex-1 w-full accent-indigo-500 cursor-pointer"
          />

          <div className="flex gap-2">
            {[2, 5, 10].map((km) => (
              <button
                key={km}
                onClick={() => setMaxDistance(km)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  maxDistance === km
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                {km} km
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2.5 mb-8">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
              selectedType === 'all'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>All Places</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/15">{baseFiltered.length}</span>
          </button>

          {TYPE_ORDER.map((type) => {
            const meta = TYPE_META[type];
            const Icon = meta.icon;
            const count = categorizedPlaces[type].length;
            const active = selectedType === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  active
                    ? `bg-gradient-to-r ${meta.gradient} text-white shadow-lg`
                    : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{meta.label}</span>
                <span className="px-2 py-0.5 rounded-full text-xs bg-white/15">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Restaurant Diet Filter */}
        {selectedType === 'restaurant' && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Utensils className="w-5 h-5 text-orange-400" />
              <span className="font-bold text-white">Dietary Preference</span>
            </div>
            <div className="flex gap-2">
              {(['all', 'veg', 'non-veg'] as const).map((diet) => (
                <button
                  key={diet}
                  onClick={() => setDietFilter(diet)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    dietFilter === diet
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {diet === 'all' ? 'All' : diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Places Grid */}
        {selectedType === 'all' ? (
          <div className="space-y-12">
            {TYPE_ORDER.map((type) => {
              const items = categorizedPlaces[type];
              if (items.length === 0) return null;
              const meta = TYPE_META[type];
              const Icon = meta.icon;
              return (
                <section key={type}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`p-3 bg-gradient-to-br ${meta.gradient} rounded-2xl shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-white">{meta.label}</h2>
                      <p className="text-xs text-slate-400">
                        {items.length} {meta.subtitle}
                      </p>
                    </div>
                  </div>
                  <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                      {items.map((place, index) => (
                        <PlaceCard
                          key={place.id}
                          place={place}
                          index={index}
                          getTypeIcon={getTypeIcon}
                          getTypeColor={getTypeColor}
                          onPlaceClick={setSelectedPlace}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </section>
              );
            })}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredPlaces.map((place, index) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  index={index}
                  getTypeIcon={getTypeIcon}
                  getTypeColor={getTypeColor}
                  onPlaceClick={setSelectedPlace}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {filteredPlaces.length === 0 && (
          <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl mt-6">
            <MapPin className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">No places found</h3>
            <p className="text-slate-400">Try adjusting your search, category, or distance radius.</p>
          </div>
        )}
      </div>

      <Footer />
      <PlaceDetailModal place={selectedPlace} onClose={() => setSelectedPlace(null)} />
    </div>
  );
}

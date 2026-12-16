import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PhotoUploadWithLocation } from '../components/PhotoUploadWithLocation';
import { ReviewGuidelinesCard } from '../components/review/ReviewGuidelinesCard';
import { ReviewSuccessModal } from '../components/review/ReviewSuccessModal';
import { ArrowLeft, CheckCircle, MapPin, Sparkles, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { submitReviewRecord } from '@/services/localzApi';
import type { ReviewAnalysisResult } from '../utils/reviewModeration';
import { toast } from 'sonner';

const placeTypes = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'gym', label: 'Gym' },
  { value: 'neighborhood', label: 'Neighborhood' },
  { value: 'pg', label: 'PG/Hostel' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'school', label: 'School / College' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'other', label: 'Other' },
];

const cities = [
  'Bangalore', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad',
  'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Gurgaon',
];

export function AddReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const prefill = (location.state as {
    placeId?: string;
    placeName?: string;
    placeType?: string;
    address?: string;
  }) || {};

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [formData, setFormData] = useState({
    placeId: prefill.placeId || '',
    placeName: prefill.placeName || '',
    placeType: prefill.placeType || '',
    city: user?.city || 'Bangalore',
    address: prefill.address || '',
    review: '',
  });
  const [photos, setPhotos] = useState<(File | null)[]>([null, null, null]);
  const [photoLocations, setPhotoLocations] = useState<(GeolocationCoordinates | null)[]>([null, null, null]);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ReviewAnalysisResult | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handlePhotoChange = (
    index: number,
    file: File | null,
    coordinates: GeolocationCoordinates | null
  ) => {
    const nextPhotos = [...photos];
    nextPhotos[index] = file;
    setPhotos(nextPhotos);

    const nextLocs = [...photoLocations];
    nextLocs[index] = coordinates;
    setPhotoLocations(nextLocs);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.placeName.trim()) {
      setFormError('Place name is required.');
      return;
    }
    if (!formData.placeType) {
      setFormError('Please select a place category.');
      return;
    }
    if (!formData.city) {
      setFormError('Please select a city.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError('Please select a star rating between 1 and 5.');
      return;
    }
    if (formData.review.trim().length < 15) {
      setFormError('Please write at least 15 characters describing your experience.');
      return;
    }

    try {
      setIsSubmitting(true);
      const photoNames = photos
        .filter((f): f is File => Boolean(f))
        .map((f) => f.name);

      const { analysis } = await submitReviewRecord({
        placeId: formData.placeId || null,
        placeName: formData.placeName.trim(),
        placeType: formData.placeType,
        city: formData.city,
        address: formData.address.trim(),
        rating,
        reviewText: formData.review.trim(),
        photos: photoNames,
        authorName: user?.name || user?.email?.split('@')[0],
      });

      setAnalysisResult(analysis);
      setShowSuccessModal(true);
      toast.success('Review saved to Supabase!');
    } catch (err: any) {
      const msg = err?.message || 'Unable to submit review';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingLabels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-300 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back</span>
          </button>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Verified Submission
            </div>
            <h1 className="text-3xl font-black text-white mb-2">Write a Review</h1>
            <p className="text-slate-300 mb-8">
              Every review is analyzed for spam, duplicate phrasing, and authenticity before awarding XP.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Place Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.placeName}
                    onChange={(e) => setFormData({ ...formData, placeName: e.target.value })}
                    placeholder="e.g., Grand Plaza Hotel"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.placeType}
                    onChange={(e) => setFormData({ ...formData, placeType: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/15 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="">Select category</option>
                    {placeTypes.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    City *
                  </label>
                  <select
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/15 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Address / Area
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="e.g., Indiranagar, Bangalore"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Overall Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="p-1.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= (hoveredRating || rating)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  {rating > 0 && (
                    <span className="ml-3 text-sm font-bold text-indigo-300">
                      {rating}/5 — {ratingLabels[rating - 1]}
                    </span>
                  )}
                </div>
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Detailed Review *
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.review}
                  onChange={(e) => setFormData({ ...formData, review: e.target.value })}
                  placeholder="Share specific observations about cleanliness, safety, pricing, staff, and facilities..."
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <p className="text-xs text-slate-400 mt-1">
                  {formData.review.trim().length} characters (minimum 15)
                </p>
              </div>

              {/* Optional Supporting Photos */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-3">
                  Supporting Photos (Optional, with EXIF/GPS check)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map((index) => (
                    <PhotoUploadWithLocation
                      key={index}
                      label={`Photo ${index + 1}`}
                      helperText="JPEG with GPS EXIF preferred"
                      onImageChange={(file, coordinates) =>
                        handlePhotoChange(index, file, coordinates)
                      }
                    />
                  ))}
                </div>
              </div>

              {formError && (
                <div className="p-4 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-sm font-medium">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-base shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all"
              >
                <CheckCircle className="w-5 h-5" />
                {isSubmitting ? 'Analyzing & Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <ReviewGuidelinesCard />
        </div>
      </div>

      <Footer />

      <ReviewSuccessModal
        isOpen={showSuccessModal}
        analysis={analysisResult}
        onGoToDashboard={() => {
          setShowSuccessModal(false);
          navigate('/dashboard');
        }}
        onAddAnother={() => {
          setShowSuccessModal(false);
          setFormData({
            placeId: '',
            placeName: '',
            placeType: '',
            city: user?.city || 'Bangalore',
            address: '',
            review: '',
          });
          setRating(0);
          setPhotos([null, null, null]);
        }}
      />
    </div>
  );
}

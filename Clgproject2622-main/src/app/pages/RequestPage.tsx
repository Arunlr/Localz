import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CheckCircle, MapPin, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { submitVerificationRequest } from '@/services/localzApi';
import { toast } from 'sonner';

export function RequestPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    city: user?.city || '',
    placeType: '',
    placeName: '',
    address: '',
    priorities: [] as string[],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const placeTypes = [
    'PG/Hostel',
    'Hotel',
    'School/College',
    'Neighborhood',
    'Apartment/Flat',
    'Office Space',
  ];

  const priorityOptions = [
    'Safety & Security',
    'Cleanliness',
    'Amenities',
    'Nearby Facilities',
    'Internet Connectivity',
    'Public Transport Access',
    'Noise Levels',
    'Actual vs Photos',
  ];

  const handlePriorityToggle = (priority: string) => {
    setFormData(prev => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter(p => p !== priority)
        : [...prev.priorities, priority],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error('Please sign in first');
      navigate('/');
      return;
    }

    try {
      setIsSubmitting(true);
      await submitVerificationRequest(user.id, {
        city: formData.city.trim(),
        placeType: formData.placeType,
        placeName: formData.placeName.trim(),
        address: formData.address.trim(),
        priorities: formData.priorities,
      });
      toast.success('Verification request saved!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to submit verification request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8">
            <div className="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              LOCALZ Request
            </div>
            <h1 className="text-3xl font-black text-white mb-2">Request Verification</h1>
            <p className="text-slate-300 mb-8">
              Fill in the details below and we&apos;ll assign a trusted local to verify this location for you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="city" className="block font-medium text-slate-200 mb-2">
                  City *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="city"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g., Mumbai, Bangalore, Delhi"
                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="placeType" className="block font-medium text-slate-200 mb-2">
                  Place Type *
                </label>
                <select
                  id="placeType"
                  required
                  value={formData.placeType}
                  onChange={(e) => setFormData({ ...formData, placeType: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-900/90 border border-white/15 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                  <option value="">Select a type</option>
                  {placeTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="placeName" className="block font-medium text-slate-200 mb-2">
                  Place Name *
                </label>
                <input
                  type="text"
                  id="placeName"
                  required
                  value={formData.placeName}
                  onChange={(e) => setFormData({ ...formData, placeName: e.target.value })}
                  placeholder="e.g., ABC PG, XYZ Hotel"
                  className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label htmlFor="address" className="block font-medium text-slate-200 mb-2">
                  Address
                </label>
                <textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address or Google Maps link"
                  rows={3}
                  className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-200 mb-2">
                  Verification Priorities
                </label>
                <p className="text-sm text-slate-400 mb-4">Select what matters most to you</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {priorityOptions.map(priority => {
                    const checked = formData.priorities.includes(priority);
                    return (
                      <label
                        key={priority}
                        className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${
                          checked
                            ? 'bg-indigo-500/20 border-indigo-400/50 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handlePriorityToggle(priority)}
                          className="w-4 h-4 accent-indigo-500 rounded"
                        />
                        <span className="ml-3 text-sm">{priority}</span>
                        {checked && <CheckCircle className="w-4 h-4 text-indigo-400 ml-auto" />}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="bg-indigo-500/15 border border-indigo-400/30 rounded-2xl p-4">
                <h3 className="font-semibold text-indigo-200 mb-1">Pricing</h3>
                <p className="text-indigo-100/80 text-sm">
                  Standard Verification: ₹299 | Express (6 hours): ₹499
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/25"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import {
  Mail, Phone, MapPin, Shield, CheckCircle, Coins, Award,
  Sparkles, LogOut, Star, Trash2, AlertTriangle, Clock
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import {
  deleteReviewRecord,
  fetchUserStatsAndTrust,
  updateUserProfileRecord,
  type ReviewRecord,
} from '@/services/localzApi';
import type { TrustScoreBreakdown } from '../utils/reviewModeration';
import { toast } from 'sonner';

export function AccountPage() {
  const navigate = useNavigate();
  const { user, signOut, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [stats, setStats] = useState<any>({ xp: 0, credits: 0, trustScore: 40, level: 1 });
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [trustBreakdown, setTrustBreakdown] = useState<TrustScoreBreakdown | null>(null);

  const [editData, setEditData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Bangalore',
  });

  useEffect(() => {
    setEditData({
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Bangalore',
    });
  }, [user]);

  const loadAccountData = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoadingData(true);
      const data = await fetchUserStatsAndTrust(user.id);
      setStats(data.stats);
      setReviews(data.reviews);
      setTrustBreakdown(data.trustBreakdown);
    } catch (err: any) {
      toast.error(err?.message || 'Unable to load account statistics');
    } finally {
      setLoadingData(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleSave = async () => {
    if (!user?.id) return;
    if (!editData.name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    try {
      setSaving(true);
      await updateUserProfileRecord(user.id, {
        name: editData.name.trim(),
        phone: editData.phone.trim(),
        city: editData.city.trim() || 'Bangalore',
      });
      await refreshProfile();
      setIsEditing(false);
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReviewRecord(reviewId);
      toast.success('Review deleted');
      await loadAccountData();
    } catch (err: any) {
      toast.error(err?.message || 'Could not delete review (Edge Function update may be required)');
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const displayName = user?.name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-5 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4">
              <Sparkles className="w-4 h-4" />
              LOCALZ Account
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
              Manage Your Identity
            </h1>
            <p className="text-slate-300 max-w-2xl mx-auto">
              View your verified Supabase profile, explainable trust score, and submitted reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Profile Card */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center border-2 border-white/20 shadow-xl flex-shrink-0">
                    <span className="text-4xl font-black text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                      {isEditing ? (
                        <input
                          value={editData.name}
                          onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                          className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-xl outline-none"
                        />
                      ) : (
                        <h2 className="text-2xl font-black text-white">{displayName}</h2>
                      )}
                      <span className="inline-flex items-center justify-center gap-1.5 bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase border border-indigo-400/30">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {user?.role || 'user'}
                      </span>
                    </div>

                    <p className="text-slate-300 text-sm flex items-center justify-center md:justify-start gap-2 mb-5">
                      <MapPin className="w-4 h-4 text-indigo-400" />
                      {isEditing ? (
                        <input
                          value={editData.city}
                          onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                          className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-sm outline-none"
                        />
                      ) : (
                        <span>Based in {user?.city || 'Bangalore'}</span>
                      )}
                    </p>

                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                      {!isEditing ? (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm transition-all"
                        >
                          Edit Profile
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            onClick={() => setIsEditing(false)}
                            className="px-6 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold text-sm transition-all"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      <button
                        onClick={handleLogout}
                        className="px-6 py-2.5 bg-white/5 hover:bg-red-500/15 border border-white/15 hover:border-red-400/30 text-slate-200 hover:text-red-300 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Email Address</p>
                    <p className="text-white font-semibold flex items-center gap-2">
                      <Mail className="w-4 h-4 text-indigo-400" />
                      {user?.email}
                    </p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Phone Number</p>
                    {isEditing ? (
                      <input
                        value={editData.phone}
                        onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                        placeholder="Add phone number"
                        className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm outline-none"
                      />
                    ) : (
                      <p className="text-white font-semibold flex items-center gap-2">
                        <Phone className="w-4 h-4 text-cyan-400" />
                        {user?.phone || 'Not provided'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Explainable Trust Score Breakdown */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-indigo-500/20 rounded-2xl flex items-center justify-center">
                      <Shield className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white">Contributor Trust Score</h2>
                      <p className="text-xs text-slate-400">
                        Calculated transparently from your moderation outcomes
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-indigo-300">
                      {trustBreakdown?.score ?? stats.trustScore}/100
                    </p>
                    <p className="text-xs font-bold text-emerald-400">
                      {trustBreakdown?.levelLabel || 'New Contributor'}
                    </p>
                  </div>
                </div>

                {loadingData ? (
                  <p className="text-sm text-slate-400">Loading trust breakdown...</p>
                ) : (
                  <div className="space-y-3">
                    {(trustBreakdown?.factors || []).map((factor) => (
                      <div
                        key={factor.label}
                        className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-xl text-sm"
                      >
                        <div>
                          <p className="font-bold text-white">{factor.label}</p>
                          <p className="text-xs text-slate-400">{factor.detail}</p>
                        </div>
                        <span
                          className={`font-black ${
                            factor.points >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {factor.points >= 0 ? `+${factor.points}` : factor.points}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* User Review History */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-black text-white">Your Submitted Reviews</h2>
                  <button
                    onClick={() => navigate('/add-review')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all"
                  >
                    + Add Review
                  </button>
                </div>

                {loadingData ? (
                  <p className="text-sm text-slate-400">Loading your reviews...</p>
                ) : reviews.length === 0 ? (
                  <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-slate-300 font-semibold mb-2">No reviews submitted yet</p>
                    <p className="text-xs text-slate-400 mb-4">
                      Submit a verified local place review to build your trust score and earn XP.
                    </p>
                    <button
                      onClick={() => navigate('/add-review')}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold"
                    >
                      Write Your First Review
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-2"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-bold text-white">{rev.placeName}</h3>
                            <p className="text-xs text-slate-400">
                              {rev.city} • {new Date(rev.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                                rev.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : rev.status === 'flagged'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : rev.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {rev.status}
                            </span>
                            <button
                              onClick={() => handleDeleteReview(rev.id)}
                              title="Delete review"
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-amber-400 text-sm">
                          <Star className="w-4 h-4 fill-amber-400" />
                          <span className="font-bold">{rev.rating}/5</span>
                          <span className="text-slate-400 text-xs ml-2">
                            AI Risk Assessment: {rev.aiRiskScore}/100 ({rev.aiProvider})
                          </span>
                        </div>

                        <p className="text-sm text-slate-300">{rev.reviewText}</p>

                        {rev.aiReasons.length > 0 && (
                          <div className="flex items-start gap-2 text-xs text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-xl p-2.5">
                            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            <span>{rev.aiReasons.join(' ')}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-2xl">
                <Coins className="w-10 h-10 mb-4 opacity-80" />
                <h3 className="text-xs font-black uppercase tracking-widest text-indigo-100 mb-1">
                  Contribution XP &amp; Credits
                </h3>
                <div className="text-4xl font-black mb-1">{stats.xp || 0} XP</div>
                <p className="text-sm text-indigo-100 mb-6">
                  {stats.credits || 0} platform credits • Level {stats.level || 1}
                </p>
                <div className="space-y-2 text-xs text-indigo-100/90 border-t border-white/20 pt-4">
                  <div className="flex justify-between">
                    <span>Approved Reviews</span>
                    <span className="font-bold">{trustBreakdown?.approvedCount ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending / Flagged</span>
                    <span className="font-bold">
                      {(trustBreakdown?.pendingCount ?? 0) + (trustBreakdown?.flaggedCount ?? 0)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/rewards-levels')}
                  className="mt-6 w-full bg-white text-indigo-700 py-3 rounded-xl font-black text-sm hover:bg-slate-100 transition-all"
                >
                  View Levels &amp; Rewards
                </button>
              </div>

              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-400" />
                  Earned Milestones
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-slate-200">First Approved Review</span>
                    <span className={(trustBreakdown?.approvedCount ?? 0) >= 1 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {(trustBreakdown?.approvedCount ?? 0) >= 1 ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-slate-200">Trusted Consistency (3+ Approved)</span>
                    <span className={(trustBreakdown?.approvedCount ?? 0) >= 3 && (trustBreakdown?.flaggedCount ?? 0) === 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {(trustBreakdown?.approvedCount ?? 0) >= 3 && (trustBreakdown?.flaggedCount ?? 0) === 0 ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Cashback payouts are not enabled; rewards are XP &amp; badge credits.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

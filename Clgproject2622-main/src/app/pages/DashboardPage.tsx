import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  MapPin, Calendar, TrendingUp, Clock, Award, Zap, Search,
  Star, Target, Gift, Map, Activity, CreditCard, CheckCircle2,
  Shield, Sparkles, Trash2, AlertTriangle, Plus
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  deleteReviewRecord,
  fetchUserStatsAndTrust,
  fetchVerificationRequests,
  type ReviewRecord,
  type VerificationRequestRecord,
} from '@/services/localzApi';
import type { TrustScoreBreakdown } from '../utils/reviewModeration';
import { toast } from 'sonner';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending' | 'flagged' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [requests, setRequests] = useState<VerificationRequestRecord[]>([]);
  const [stats, setStats] = useState<any>({ xp: 0, credits: 0, trustScore: 40, level: 1 });
  const [trustBreakdown, setTrustBreakdown] = useState<TrustScoreBreakdown | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const [statsData, reqData] = await Promise.all([
        fetchUserStatsAndTrust(user.id),
        fetchVerificationRequests(user.id).catch(() => [] as VerificationRequestRecord[]),
      ]);
      setStats(statsData.stats);
      setReviews(statsData.reviews);
      setTrustBreakdown(statsData.trustBreakdown);
      setRequests(reqData);
    } catch (err: any) {
      toast.error(err?.message || 'Unable to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteReviewRecord(id);
      toast.success('Review deleted');
      await loadDashboard();
    } catch (err: any) {
      toast.error(err?.message || 'Delete requires the updated Supabase Edge Function');
    }
  };

  const filteredReviews = reviews.filter((rev) => {
    const matchesFilter = filterStatus === 'all' || rev.status === filterStatus;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      rev.placeName.toLowerCase().includes(q) ||
      rev.city.toLowerCase().includes(q) ||
      rev.reviewText.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Dashboard Overview
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                Welcome Back{user?.name ? `, ${user.name}` : ''}!
              </h1>
              <p className="text-slate-300 text-lg mt-2 font-medium">
                Track your submitted reviews, AI moderation status, and verification requests.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/add-review')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-5 py-3 rounded-2xl shadow-xl font-bold text-sm flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Write Review
              </button>
              <button
                onClick={() => navigate('/request')}
                className="bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-2xl font-bold text-sm"
              >
                Request Check
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-5 mb-10">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <TrendingUp className="w-6 h-6 text-indigo-400 mb-3" />
              <p className="text-slate-400 font-bold text-xs uppercase mb-1">My Reviews</p>
              <p className="text-3xl font-black text-white">{reviews.length}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-3" />
              <p className="text-slate-400 font-bold text-xs uppercase mb-1">Approved</p>
              <p className="text-3xl font-black text-white">{trustBreakdown?.approvedCount ?? 0}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <Clock className="w-6 h-6 text-amber-400 mb-3" />
              <p className="text-slate-400 font-bold text-xs uppercase mb-1">Flagged / Pending</p>
              <p className="text-3xl font-black text-white">
                {(trustBreakdown?.flaggedCount ?? 0) + (trustBreakdown?.pendingCount ?? 0)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-6 text-white">
              <CreditCard className="w-6 h-6 text-white mb-3" />
              <p className="text-indigo-100 font-bold text-xs uppercase mb-1">XP / Credits</p>
              <p className="text-3xl font-black">{stats.xp || 0} XP</p>
            </div>
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <Shield className="w-6 h-6 text-cyan-400 mb-3" />
              <p className="text-slate-400 font-bold text-xs uppercase mb-1">Trust Score</p>
              <p className="text-3xl font-black text-white">{trustBreakdown?.score ?? 40}/100</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-10">
            <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'New Review', icon: Target, color: 'bg-indigo-500', path: '/add-review' },
                { label: 'Explore Nearby', icon: Map, color: 'bg-blue-500', path: '/nearby' },
                { label: 'My Account & Trust', icon: Award, color: 'bg-amber-500', path: '/account' },
                { label: 'Rewards & Levels', icon: Gift, color: 'bg-emerald-500', path: '/rewards-levels' },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center gap-3 p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all"
                >
                  <div className={`w-12 h-12 ${action.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-bold text-white">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-4">
                  <h2 className="text-2xl font-black text-white">Your Reviews</h2>
                  <div className="flex flex-wrap gap-2">
                    {(['all', 'approved', 'pending', 'flagged', 'rejected'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs uppercase transition-all ${
                          filterStatus === status
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white/10 text-slate-300 hover:bg-white/15'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search your reviews by place or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 text-sm outline-none"
                  />
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center bg-white/5 rounded-3xl border border-white/10 text-slate-300">
                  Loading your dashboard...
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="p-10 text-center bg-white/5 rounded-3xl border border-white/10">
                  <p className="text-lg font-bold text-white mb-2">No matching reviews found</p>
                  <p className="text-sm text-slate-400 mb-5">
                    Submit a review for a local place to see AI verification results here.
                  </p>
                  <button
                    onClick={() => navigate('/add-review')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm"
                  >
                    Write a Review
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-black text-white">{rev.placeName}</h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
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
                          </div>
                          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                            {rev.city} • {rev.placeType}
                            <Calendar className="w-3.5 h-3.5 ml-2" />
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 text-sm font-bold">
                            <Star className="w-4 h-4 fill-amber-400" />
                            {rev.rating}/5
                          </span>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-300"
                            title="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-200">{rev.reviewText}</p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs text-slate-400">
                        <span>
                          AI Risk Score: <strong className="text-white">{rev.aiRiskScore}/100</strong> ({rev.aiProvider})
                        </span>
                        {rev.aiReasons.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {rev.aiReasons[0]}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar: Verification Requests */}
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
                <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-400" />
                  Verification Requests
                </h2>
                {requests.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No verification requests submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {requests.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-white text-sm">{req.placeName}</h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/20 text-indigo-300">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          {req.city} • {req.placeType}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

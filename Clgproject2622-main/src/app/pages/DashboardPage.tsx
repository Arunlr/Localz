import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';
import {
  Eye, MapPin, Calendar, TrendingUp, Clock, Award, Zap, Search,
  Bell, Star, Flame, Target, Gift, ChevronRight, Map, Activity,
  CreditCard, Users, CheckCircle2, Shield, Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';

const mockRequests = [
  {
    id: 1,
    placeName: 'ABC PG',
    city: 'Bangalore',
    placeType: 'PG/Hostel',
    status: 'completed' as const,
    requestDate: '2026-02-08',
    completionDate: '2026-02-09',
    trustScore: 4.7,
    verifier: 'Raj Kumar',
  },
  {
    id: 2,
    placeName: 'XYZ Hotel',
    city: 'Mumbai',
    placeType: 'Hotel',
    status: 'in-progress' as const,
    requestDate: '2026-02-10',
    completionDate: null,
    trustScore: null,
    verifier: 'Priya Sharma',
    progress: 65,
  },
  {
    id: 3,
    placeName: 'DEF International School',
    city: 'Delhi',
    placeType: 'School/College',
    status: 'pending' as const,
    requestDate: '2026-02-10',
    completionDate: null,
    trustScore: null,
    verifier: null,
  },
  {
    id: 4,
    placeName: 'FitZone Premium Gym',
    city: 'Pune',
    placeType: 'Gym',
    status: 'completed' as const,
    requestDate: '2026-02-07',
    completionDate: '2026-02-08',
    trustScore: 4.9,
    verifier: 'Amit Patel',
  },
  {
    id: 5,
    placeName: 'Green Valley Apartments',
    city: 'Hyderabad',
    placeType: 'Neighborhood',
    status: 'completed' as const,
    requestDate: '2026-02-05',
    completionDate: '2026-02-06',
    trustScore: 4.6,
    verifier: 'Neha Singh',
  },
];

const recentActivity = [
  { id: 1, action: 'Verification completed', place: 'ABC PG', time: '2 hours ago', icon: CheckCircle2, color: 'text-emerald-400' },
  { id: 2, action: 'Verifier assigned', place: 'XYZ Hotel', time: '5 hours ago', icon: Users, color: 'text-indigo-400' },
  { id: 3, action: 'Credits earned', amount: '+50', time: '1 day ago', icon: CreditCard, color: 'text-cyan-400' },
  { id: 4, action: 'New badge unlocked', badge: 'Explorer', time: '2 days ago', icon: Award, color: 'text-amber-400' },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'in-progress' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRequests = mockRequests.filter(request => {
    const matchesFilter = filterStatus === 'all' || request.status === filterStatus;
    const matchesSearch =
      request.placeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    totalVerifications: mockRequests.length,
    completed: mockRequests.filter(r => r.status === 'completed').length,
    inProgress: mockRequests.filter(r => r.status === 'in-progress').length,
    credits: 450,
    streak: 7,
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Dashboard Overview
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                  Welcome Back{user?.name ? `, ${user.name}` : ''}!
                </h1>
                <p className="text-slate-300 text-lg mt-2 font-medium">
                  Track your verifications and local insights.
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/request')}
                className="relative bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/20 font-bold text-sm flex items-center gap-2"
              >
                <Bell className="w-5 h-5" />
                New Request
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-indigo-400" />
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Total Requests</p>
              <p className="text-3xl font-black text-white">{stats.totalVerifications}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Completed</p>
              <p className="text-3xl font-black text-white">{stats.completed}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-cyan-400" />
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Active</p>
              <p className="text-3xl font-black text-white">{stats.inProgress}</p>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-6 shadow-xl shadow-indigo-600/20 text-white">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <p className="text-indigo-100 font-bold text-xs uppercase tracking-wider mb-1">Credits</p>
              <p className="text-3xl font-black">{stats.credits}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10">
              <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-4">
                <Flame className="w-6 h-6 text-amber-400" />
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Streak</p>
              <p className="text-3xl font-black text-white">{stats.streak} Days</p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-10">
            <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <Zap className="w-6 h-6 text-indigo-400" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'New Request', icon: Target, color: 'bg-indigo-500', path: '/request' },
                { label: 'Explore Nearby', icon: Map, color: 'bg-blue-500', path: '/nearby' },
                { label: 'My Badges', icon: Award, color: 'bg-amber-500', path: '/account' },
                { label: 'Rewards', icon: Gift, color: 'bg-emerald-500', path: '/rewards-levels' },
              ].map((action) => (
                <motion.button
                  key={action.label}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center gap-4 p-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                >
                  <div className={`w-14 h-14 ${action.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <action.icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-sm font-black text-white">{action.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2">
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  <h2 className="text-2xl font-black text-white">Your Verifications</h2>

                  <div className="flex gap-2">
                    {['all', 'completed', 'in-progress'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status as any)}
                        className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                          filterStatus === status
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'bg-white/10 text-slate-300 hover:bg-white/15'
                        }`}
                      >
                        {status === 'in-progress' ? 'Active' : status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by location or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-6 py-3.5 bg-white/10 border border-white/15 rounded-2xl focus:ring-2 focus:ring-indigo-500 text-white placeholder-slate-400 font-medium outline-none"
                  />
                </div>
              </div>

              <div className="space-y-6">
                {filteredRequests.map((request) => (
                  <div
                    key={request.id}
                    className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden hover:border-indigo-400/40 transition-all"
                  >
                    <div className="p-8">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-2xl font-black text-white">{request.placeName}</h3>
                            <StatusBadge status={request.status} />
                          </div>
                          <div className="flex items-center text-slate-300 font-bold text-sm mb-4">
                            <MapPin className="w-4 h-4 mr-2 text-indigo-400" />
                            {request.city} • {request.placeType}
                          </div>
                          {request.verifier && (
                            <div className="flex items-center gap-3 text-sm font-medium text-slate-200 bg-white/10 px-4 py-2 rounded-xl inline-flex">
                              <Users className="w-4 h-4 text-indigo-400" />
                              Verified by {request.verifier}
                            </div>
                          )}
                        </div>

                        {request.trustScore && (
                          <div className="flex flex-col items-end">
                            <div className="flex items-center gap-2 bg-amber-500/15 px-4 py-2 rounded-2xl border border-amber-400/30">
                              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                              <span className="text-xl font-black text-white">{request.trustScore}</span>
                            </div>
                            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest mt-2">
                              Trust Score
                            </span>
                          </div>
                        )}
                      </div>

                      {request.status === 'in-progress' && request.progress && (
                        <div className="mb-6 p-5 bg-white/5 rounded-2xl border border-white/10">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="font-bold text-white">Verification in Progress</span>
                            <span className="font-black text-indigo-400">{request.progress}%</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                            <div
                              style={{ width: `${request.progress}%` }}
                              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-white/10">
                        <div className="flex items-center text-sm font-bold text-slate-400">
                          <Calendar className="w-4 h-4 mr-2" />
                          Requested {new Date(request.requestDate).toLocaleDateString()}
                        </div>

                        {request.status === 'completed' ? (
                          <button
                            onClick={() => navigate(`/report/${request.id}`)}
                            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                          >
                            <Eye className="w-4 h-4" />
                            View Full Report
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 text-xs font-black text-indigo-300 bg-indigo-500/15 px-5 py-2.5 rounded-2xl border border-indigo-400/30">
                            <Activity className="w-4 h-4 animate-spin" />
                            LIVE UPDATES ACTIVE
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8">
                <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                  <Activity className="w-6 h-6 text-indigo-400" />
                  Recent Activity
                </h2>
                <div className="space-y-5">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 bg-white/10 border border-white/10">
                        <activity.icon className={`w-5 h-5 ${activity.color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-white leading-tight">{activity.action}</p>
                        <p className="text-xs font-semibold text-slate-400 mt-1">
                          {activity.place || activity.amount || activity.badge}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white">
                <Shield className="w-10 h-10 mb-4 opacity-80" />
                <h3 className="text-2xl font-black mb-2">Be a Local Guide</h3>
                <p className="text-indigo-100 font-medium mb-6 leading-relaxed">
                  Help others verify places in your neighborhood and earn up to 500 credits weekly.
                </p>
                <button
                  onClick={() => navigate('/local/tasks')}
                  className="w-full bg-white text-indigo-700 py-3.5 rounded-2xl font-black text-sm hover:bg-slate-100 transition-all shadow-xl"
                >
                  Explore Tasks
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

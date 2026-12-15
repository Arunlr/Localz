import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { StatusBadge } from '../components/StatusBadge';
import { Eye, MapPin, Calendar, TrendingUp, Clock, Award, Zap, Filter, Search, Bell, Star, Flame, Target, Gift, ChevronRight, Map, Activity, CreditCard, Users, CheckCircle2, AlertCircle, Shield, CheckCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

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
  { id: 1, action: 'Verification completed', place: 'ABC PG', time: '2 hours ago', icon: CheckCircle2, color: 'text-emerald-500' },
  { id: 2, action: 'Verifier assigned', place: 'XYZ Hotel', time: '5 hours ago', icon: Users, color: 'text-indigo-500' },
  { id: 3, action: 'Credits earned', amount: '+50', time: '1 day ago', icon: CreditCard, color: 'text-blue-500' },
  { id: 4, action: 'New badge unlocked', badge: 'Explorer', time: '2 days ago', icon: Award, color: 'text-amber-500' },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'in-progress' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRequests = mockRequests.filter(request => {
    const matchesFilter = filterStatus === 'all' || request.status === filterStatus;
    const matchesSearch = request.placeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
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
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      
      <div className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Dashboard Overview
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                  Welcome Back, Rahul!
                </h1>
                <p className="text-slate-600 text-lg mt-2 font-medium">Track your verifications and local insights.</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative bg-indigo-600 text-white p-4 rounded-2xl shadow-xl shadow-indigo-600/20 active:scale-95 transition-all"
              >
                <Bell className="w-6 h-6" />
                <span className="absolute top-0 right-0 w-4 h-4 bg-blue-400 rounded-full border-4 border-white"></span>
              </motion.button>
            </div>
          </div>

          {/* Stats Cards - Modern Tech Aesthetic */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
            {/* Total Verifications */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 group hover:border-indigo-500/50 transition-all"
            >
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-1">Total Requests</p>
              <p className="text-3xl font-black text-slate-900">{stats.totalVerifications}</p>
            </motion.div>

            {/* Completed */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 group hover:border-emerald-500/50 transition-all"
            >
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-1">Completed</p>
              <p className="text-3xl font-black text-slate-900">{stats.completed}</p>
            </motion.div>

            {/* In Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 group hover:border-blue-500/50 transition-all"
            >
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-1">Active</p>
              <p className="text-3xl font-black text-slate-900">{stats.inProgress}</p>
            </motion.div>

            {/* Credits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-indigo-600 rounded-3xl p-6 shadow-xl shadow-indigo-600/20 text-white relative overflow-hidden group"
            >
              <motion.div 
                className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <p className="text-indigo-100 font-bold text-xs uppercase tracking-wider mb-1">Credits</p>
              <p className="text-3xl font-black">{stats.credits}</p>
            </motion.div>

            {/* Streak */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-slate-900 rounded-3xl p-6 shadow-xl shadow-slate-900/20 text-white relative overflow-hidden group"
            >
              <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Flame className="w-6 h-6 text-blue-400" />
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-1">Streak</p>
              <p className="text-3xl font-black">{stats.streak} Days</p>
            </motion.div>
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-[32px] shadow-sm border border-slate-200 p-8 mb-10"
          >
            <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
              <Zap className="w-6 h-6 text-indigo-600" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'New Request', icon: Target, color: 'bg-indigo-500', path: '/request' },
                { label: 'Explore Map', icon: Map, color: 'bg-blue-500', path: '/' },
                { label: 'My Badges', icon: Award, color: 'bg-amber-500', path: '/account' },
                { label: 'Rewards', icon: Gift, color: 'bg-emerald-500', path: '/account' },
              ].map((action) => (
                <motion.button
                  key={action.label}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => action.path && navigate(action.path)}
                  className="flex flex-col items-center gap-4 p-6 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all group"
                >
                  <div className={`w-14 h-14 ${action.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-sm font-black text-slate-900">{action.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Main Verifications List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 p-8 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  <h2 className="text-2xl font-black text-slate-900">Your Verifications</h2>
                  
                  <div className="flex gap-2">
                    {['all', 'completed', 'in-progress'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status as any)}
                        className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                          filterStatus === status
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {status === 'in-progress' ? 'Active' : status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-8 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by location or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium"
                  />
                </div>
              </div>

              {/* Verifications Cards */}
              <div className="space-y-6">
                {filteredRequests.map((request, index) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden hover:shadow-xl transition-all group"
                  >
                    <div className="p-8">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {request.placeName}
                            </h3>
                            <StatusBadge status={request.status} />
                          </div>
                          <div className="flex items-center text-slate-500 font-bold text-sm mb-4">
                            <MapPin className="w-4 h-4 mr-2 text-indigo-400" />
                            {request.city} • {request.placeType}
                          </div>
                          {request.verifier && (
                            <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-slate-50 px-4 py-2 rounded-xl inline-flex">
                              <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                                <Users className="w-3.5 h-3.5 text-indigo-600" />
                              </div>
                              Verified by {request.verifier}
                            </div>
                          )}
                        </div>
                        
                        {request.trustScore && (
                          <div className="flex flex-col items-end">
                            <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100 shadow-sm">
                              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                              <span className="text-xl font-black text-slate-900">{request.trustScore}</span>
                            </div>
                            <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest mt-2">Trust Score</span>
                          </div>
                        )}
                      </div>

                      {/* Progress Bar for Active Requests */}
                      {request.status === 'in-progress' && request.progress && (
                        <div className="mb-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center justify-between text-sm mb-3">
                            <span className="font-black text-slate-900">Verification in Progress</span>
                            <span className="font-black text-indigo-600">{request.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${request.progress}%` }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              className="h-full bg-indigo-600 rounded-full"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-slate-100">
                        <div className="flex items-center text-sm font-bold text-slate-400">
                          <Calendar className="w-4 h-4 mr-2" />
                          Requested {new Date(request.requestDate).toLocaleDateString()}
                        </div>

                        {request.status === 'completed' ? (
                          <button
                            onClick={() => navigate(`/report/${request.id}`)}
                            className="bg-slate-900 hover:bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm transition-all flex items-center gap-3 shadow-lg shadow-slate-900/10 active:scale-95"
                          >
                            <Eye className="w-4 h-4" />
                            View Full Report
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-3 text-sm font-black text-indigo-600 bg-indigo-50 px-6 py-3 rounded-2xl border border-indigo-100">
                            <Activity className="w-4 h-4 animate-spin" />
                            LIVE UPDATES ACTIVE
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Activity Feed */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-[32px] shadow-sm border border-slate-200 p-8"
              >
                <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                  <Activity className="w-6 h-6 text-indigo-600" />
                  Recent Activity
                </h2>
                <div className="space-y-6">
                  {recentActivity.map((activity, index) => (
                    <div key={activity.id} className="flex gap-4 relative">
                      {index !== recentActivity.length - 1 && (
                        <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-slate-100" />
                      )}
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 bg-slate-50 border border-slate-100`}>
                        <activity.icon className={`w-5 h-5 ${activity.color}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-black text-slate-900 leading-tight">{activity.action}</p>
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                          {activity.place || activity.amount || activity.badge}
                        </p>
                        <p className="text-[10px] font-medium text-slate-300 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Achievements Card */}
              <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 blur-3xl rounded-full" />
                <h2 className="text-xl font-black mb-8 flex items-center gap-3">
                  <Award className="w-6 h-6 text-indigo-400" />
                  Rank & Badges
                </h2>
                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 group-hover:bg-white/10 transition-all">
                    <div className="w-12 h-12 bg-amber-400/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                      🏆
                    </div>
                    <div>
                      <p className="font-black text-sm">Explorer Status</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-20 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div className="w-[60%] h-full bg-amber-400" />
                        </div>
                        <span className="text-[10px] font-black text-amber-400">LEVEL 3</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 group-hover:bg-white/10 transition-all">
                    <div className="w-12 h-12 bg-blue-400/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                      ⚡
                    </div>
                    <div>
                      <p className="font-black text-sm">Active Verifier</p>
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-1">Next badge at 10 requests</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Promo Card */}
              <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[32px] p-8 text-white relative overflow-hidden">
                <motion.div
                  className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <Shield className="w-10 h-10 mb-4 opacity-50" />
                <h3 className="text-2xl font-black mb-2">Be a Local Guide</h3>
                <p className="text-indigo-100 font-medium mb-8 leading-relaxed">
                  Help others verify places in your neighborhood and earn up to 500 credits weekly.
                </p>
                <button 
                  onClick={() => navigate('/account')}
                  className="w-full bg-white text-indigo-600 py-4 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all active:scale-95 shadow-xl"
                >
                  Apply Now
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
import { AdminLayout } from '../components/admin/AdminLayout';
import {
  Users, UserCheck, MessageSquare, AlertTriangle,
  Clock, Gift, TrendingUp, Activity, ArrowUp, ArrowDown,
  Eye, Shield, Zap, Target, Award, DollarSign
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

export function AdminDashboard() {
  // Analytics Data
  const stats = [
    {
      label: 'Total Users',
      value: '124,567',
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30'
    },
    {
      label: 'Active Contributors',
      value: '8,943',
      change: '+8.2%',
      trend: 'up',
      icon: UserCheck,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30'
    },
    {
      label: 'Reviews Today',
      value: '2,341',
      change: '+23.1%',
      trend: 'up',
      icon: MessageSquare,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30'
    },
    {
      label: 'Fake Reviews Detected',
      value: '127',
      change: '-5.3%',
      trend: 'down',
      icon: AlertTriangle,
      color: 'from-red-500 to-orange-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/30'
    },
    {
      label: 'Pending Verifications',
      value: '456',
      change: '+4.7%',
      trend: 'up',
      icon: Clock,
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30'
    },
    {
      label: 'Rewards Distributed',
      value: '₹1.2M',
      change: '+15.8%',
      trend: 'up',
      icon: Gift,
      color: 'from-pink-500 to-rose-500',
      bgColor: 'bg-pink-500/10',
      borderColor: 'border-pink-500/30'
    },
    {
      label: 'Revenue Today',
      value: '₹45,678',
      change: '+18.2%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-cyan-500 to-teal-500',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/30'
    },
    {
      label: 'System Health',
      value: '99.8%',
      change: '+0.1%',
      trend: 'up',
      icon: Activity,
      color: 'from-emerald-500 to-green-500',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30'
    },
  ];

  // User Growth Chart Data
  const userGrowthData = [
    { month: 'Jan', users: 45000, contributors: 3200 },
    { month: 'Feb', users: 52000, contributors: 3800 },
    { month: 'Mar', users: 61000, contributors: 4500 },
    { month: 'Apr', users: 73000, contributors: 5200 },
    { month: 'May', users: 89000, contributors: 6400 },
    { month: 'Jun', users: 102000, contributors: 7800 },
    { month: 'Jul', users: 124567, contributors: 8943 },
  ];

  // Review Analytics Data
  const reviewAnalyticsData = [
    { day: 'Mon', verified: 340, pending: 45, rejected: 12 },
    { day: 'Tue', verified: 410, pending: 38, rejected: 15 },
    { day: 'Wed', verified: 380, pending: 52, rejected: 8 },
    { day: 'Thu', verified: 450, pending: 41, rejected: 18 },
    { day: 'Fri', verified: 520, pending: 35, rejected: 10 },
    { day: 'Sat', verified: 290, pending: 28, rejected: 6 },
    { day: 'Sun', verified: 250, pending: 22, rejected: 5 },
  ];

  // AI Detection Stats
  const aiDetectionData = [
    { name: 'Genuine Reviews', value: 2214, color: '#10b981' },
    { name: 'Fake Detected', value: 127, color: '#ef4444' },
    { name: 'Suspicious', value: 89, color: '#f59e0b' },
    { name: 'Under Review', value: 45, color: '#3b82f6' },
  ];

  // Recent Activities
  const recentActivities = [
    { id: 1, type: 'review', user: 'Rahul Sharma', action: 'posted a review for Hotel Taj', time: '2 mins ago', icon: MessageSquare, color: 'text-blue-400' },
    { id: 2, type: 'alert', user: 'AI System', action: 'detected fake review attempt', time: '5 mins ago', icon: Shield, color: 'text-red-400' },
    { id: 3, type: 'reward', user: 'Priya Patel', action: 'earned ₹500 cashback', time: '12 mins ago', icon: Award, color: 'text-yellow-400' },
    { id: 4, type: 'user', user: 'Amit Kumar', action: 'registered as new user', time: '18 mins ago', icon: Users, color: 'text-green-400' },
    { id: 5, type: 'verification', user: 'AI System', action: 'verified 45 new reviews', time: '25 mins ago', icon: Zap, color: 'text-purple-400' },
  ];

  // Top Contributors
  const topContributors = [
    { name: 'Rahul Sharma', reviews: 342, xp: 12450, rank: 1, avatar: 'RS' },
    { name: 'Priya Patel', reviews: 298, xp: 10890, rank: 2, avatar: 'PP' },
    { name: 'Amit Kumar', reviews: 276, xp: 9870, rank: 3, avatar: 'AK' },
    { name: 'Sneha Singh', reviews: 245, xp: 8765, rank: 4, avatar: 'SS' },
    { name: 'Vikas Gupta', reviews: 231, xp: 8234, rank: 5, avatar: 'VG' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
            <p className="text-gray-400 mt-1">AI-powered analytics and insights</p>
          </div>
          <div className="flex items-center gap-3">
            <select className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>All Time</option>
            </select>
            <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-cyan-500/50 transition-all">
              Export Report
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative overflow-hidden bg-slate-900/50 backdrop-blur-xl border ${stat.borderColor} rounded-2xl p-6 hover:shadow-2xl hover:shadow-cyan-500/10 transition-all group`}
              >
                {/* Gradient Background */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 blur-3xl group-hover:opacity-20 transition-all`} />

                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 ${stat.bgColor} border ${stat.borderColor} rounded-xl`}>
                      <Icon className={`w-6 h-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} style={{ WebkitTextFillColor: 'transparent' }} />
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-medium ${
                      stat.trend === 'up' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {stat.trend === 'up' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                      {stat.change}
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">User Growth Trend</h2>
                <p className="text-gray-400 text-sm mt-1">Monthly active users and contributors</p>
              </div>
              <TrendingUp className="w-6 h-6 text-cyan-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff'
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="users" stroke="#06b6d4" strokeWidth={3} dot={{ fill: '#06b6d4', r: 6 }} />
                <Line type="monotone" dataKey="contributors" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Review Analytics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Review Analytics</h2>
                <p className="text-gray-400 text-sm mt-1">Daily review verification status</p>
              </div>
              <MessageSquare className="w-6 h-6 text-purple-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reviewAnalyticsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff'
                  }}
                />
                <Legend />
                <Bar dataKey="verified" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="pending" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                <Bar dataKey="rejected" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Detection Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">AI Detection Stats</h2>
                <p className="text-gray-400 text-sm mt-1">Review authenticity analysis</p>
              </div>
              <Shield className="w-6 h-6 text-green-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={aiDetectionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {aiDetectionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Recent Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Recent Activity</h2>
              <Eye className="w-6 h-6 text-blue-400" />
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {recentActivities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                    <div className={`p-2 bg-white/5 rounded-lg ${activity.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-white">
                        <span className="font-medium">{activity.user}</span> {activity.action}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Top Contributors */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Top Contributors</h2>
              <Award className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="space-y-4">
              {topContributors.map((contributor) => (
                <div key={contributor.rank} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-cyan-400">#{contributor.rank}</span>
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{contributor.avatar}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{contributor.name}</p>
                    <p className="text-xs text-gray-400">{contributor.reviews} reviews • {contributor.xp} XP</p>
                  </div>
                  <Target className="w-5 h-5 text-yellow-400" />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}

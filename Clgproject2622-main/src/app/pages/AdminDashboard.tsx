import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/admin/AdminLayout';
import {
  Users, MessageSquare, AlertTriangle, Clock, CheckCircle, XCircle, MapPin, Shield
} from 'lucide-react';
import { Link } from 'react-router';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { fetchAdminOverview, type ReviewRecord } from '@/services/localzApi';
import { toast } from 'sonner';

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    users: 0,
    places: 0,
    reviews: 0,
    approved: 0,
    pending: 0,
    flagged: 0,
    rejected: 0,
    requests: 0,
  });
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);

  useEffect(() => {
    fetchAdminOverview()
      .then((res) => {
        setCounts(res.counts);
        setReviews(res.reviews);
      })
      .catch((err: any) => {
        toast.error(err?.message || 'Unable to load admin metrics');
      })
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Registered Users', value: counts.users, icon: Users, color: 'text-blue-400' },
    { label: 'Total Reviews', value: counts.reviews, icon: MessageSquare, color: 'text-indigo-400' },
    { label: 'Approved Reviews', value: counts.approved, icon: CheckCircle, color: 'text-emerald-400' },
    { label: 'Pending Reviews', value: counts.pending, icon: Clock, color: 'text-cyan-400' },
    { label: 'Flagged Reviews', value: counts.flagged, icon: AlertTriangle, color: 'text-amber-400' },
    { label: 'Rejected Reviews', value: counts.rejected, icon: XCircle, color: 'text-rose-400' },
    { label: 'Saved Places', value: counts.places, icon: MapPin, color: 'text-purple-400' },
    { label: 'Requests', value: counts.requests, icon: Shield, color: 'text-teal-400' },
  ];

  const statusData = [
    { name: 'Approved', value: counts.approved, color: '#10b981' },
    { name: 'Pending', value: counts.pending, color: '#6366f1' },
    { name: 'Flagged', value: counts.flagged, color: '#f59e0b' },
    { name: 'Rejected', value: counts.rejected, color: '#ef4444' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Overview</h1>
            <p className="text-slate-400 mt-1">
              Live metrics from your Supabase platform data
            </p>
          </div>
          <Link
            to="/admin/ai-moderation"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm hover:opacity-95 transition-all"
          >
            Open Moderation Queue ({counts.flagged + counts.pending})
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase text-slate-400">
                    {card.label}
                  </span>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <p className="text-3xl font-black text-white">
                  {loading ? '—' : card.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Review Status Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Moderation Share</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData.filter((d) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {statusData
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Recent Review Submissions</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400">No reviews submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-white/5 border border-white/10 rounded-xl"
                >
                  <div>
                    <p className="font-bold text-white text-sm">{rev.placeName}</p>
                    <p className="text-xs text-slate-400">
                      {rev.authorName} • Risk {rev.aiRiskScore}/100 ({rev.aiProvider})
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase self-start sm:self-center ${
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
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

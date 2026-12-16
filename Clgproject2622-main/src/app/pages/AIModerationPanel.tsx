import { useCallback, useEffect, useState } from 'react';
import { AdminLayout } from '../components/admin/AdminLayout';
import {
  Brain, Shield, AlertTriangle, CheckCircle, XCircle, Clock, RefreshCw
} from 'lucide-react';
import { fetchAdminOverview, moderateReviewAdmin, type ReviewRecord } from '@/services/localzApi';
import { toast } from 'sonner';

export function AIModerationPanel() {
  const [selectedTab, setSelectedTab] = useState<'all' | 'flagged' | 'pending' | 'approved' | 'rejected'>('all');
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [moderatingId, setModeratingId] = useState<string | null>(null);
  const [serverBackedAdmin, setServerBackedAdmin] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAdminOverview();
      setReviews(data.reviews);
      setServerBackedAdmin(data.serverBackedAdmin);
    } catch (err: any) {
      toast.error(err?.message || 'Unable to load moderation queue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleModerate = async (reviewId: string, status: 'approved' | 'rejected' | 'flagged') => {
    try {
      setModeratingId(reviewId);
      await moderateReviewAdmin(reviewId, status);
      toast.success(`Review marked as ${status}`);
      await loadData();
    } catch (err: any) {
      toast.error(
        err?.message ||
          'Moderation endpoint requires deploying the updated Supabase Edge Function (server/index.tsx).'
      );
    } finally {
      setModeratingId(null);
    }
  };

  const filtered = reviews.filter((r) => selectedTab === 'all' || r.status === selectedTab);

  const counts = {
    all: reviews.length,
    flagged: reviews.filter((r) => r.status === 'flagged').length,
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Brain className="w-8 h-8 text-cyan-400" />
              AI Moderation Panel
            </h1>
            <p className="text-gray-400 mt-1">
              Review AI &amp; heuristic risk assessments and approve or reject flagged submissions
            </p>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-xl font-semibold text-sm transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Queue
          </button>
        </div>

        {!serverBackedAdmin && (
          <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-sm">
            Note: Remote Edge Function moderation endpoints (`/admin/overview`, `/admin/reviews/:id/moderate`) are not deployed on Supabase yet—showing live reviews from `/reviews`, while server-side Approve/Reject actions require deploying the updated Edge Function.
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {([
            { key: 'all', label: 'Total Reviews', color: 'text-white' },
            { key: 'flagged', label: 'Flagged', color: 'text-amber-400' },
            { key: 'pending', label: 'Pending', color: 'text-indigo-400' },
            { key: 'approved', label: 'Approved', color: 'text-emerald-400' },
            { key: 'rejected', label: 'Rejected', color: 'text-rose-400' },
          ] as const).map((item) => (
            <button
              key={item.key}
              onClick={() => setSelectedTab(item.key)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                selectedTab === item.key
                  ? 'bg-cyan-500/15 border-cyan-400/40'
                  : 'bg-slate-900/50 border-white/10 hover:bg-white/5'
              }`}
            >
              <p className="text-xs text-slate-400 font-semibold uppercase">{item.label}</p>
              <p className={`text-2xl font-black mt-1 ${item.color}`}>{counts[item.key]}</p>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-10 text-center bg-slate-900/50 border border-white/10 rounded-2xl text-slate-300">
            Loading submitted reviews...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center bg-slate-900/50 border border-white/10 rounded-2xl">
            <Shield className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-white font-bold">No reviews in this queue</p>
            <p className="text-sm text-slate-400 mt-1">
              Submitted reviews matching this filter will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((rev) => (
              <div
                key={rev.id}
                className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-bold text-white">{rev.placeName}</h3>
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
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                        Risk Score: {rev.aiRiskScore}/100 ({rev.aiProvider})
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      By {rev.authorName} • {rev.city} • Rating {rev.rating}/5 •{' '}
                      {new Date(rev.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={moderatingId === rev.id}
                      onClick={() => handleModerate(rev.id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-all"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      disabled={moderatingId === rev.id}
                      onClick={() => handleModerate(rev.id, 'flagged')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold transition-all"
                    >
                      <Clock className="w-4 h-4" />
                      Flag
                    </button>
                    <button
                      disabled={moderatingId === rev.id}
                      onClick={() => handleModerate(rev.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold transition-all"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-200 bg-white/5 border border-white/10 rounded-xl p-4">
                  {rev.reviewText}
                </p>

                {rev.aiReasons.length > 0 && (
                  <div className="flex items-start gap-2 text-xs text-amber-200 bg-amber-500/10 border border-amber-400/20 rounded-xl p-3">
                    <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">AI / Heuristic Assessment Reasons:</span>{' '}
                      {rev.aiReasons.join(' ')}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/admin/AdminLayout';
import { Users, Search, Shield, Mail } from 'lucide-react';
import { fetchAdminOverview, type ReviewRecord } from '@/services/localzApi';
import { toast } from 'sonner';

export function AdminUserManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOverview()
      .then((res) => {
        setUsers(res.users);
        setReviews(res.reviews);
      })
      .catch((err: any) => {
        toast.error(err?.message || 'Unable to load registered users');
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const email = (u.email || '').toLowerCase();
    const name = (u.user_metadata?.name || '').toLowerCase();
    return !q || email.includes(q) || name.includes(q);
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Users className="w-8 h-8 text-cyan-400" />
              User Management
            </h1>
            <p className="text-gray-400 mt-1">
              Registered Supabase Auth users and their submission counts
            </p>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by email or name..."
              className="pl-10 pr-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-white text-sm placeholder-slate-400 outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center bg-slate-900/50 border border-white/10 rounded-2xl text-slate-300">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/50 border border-white/10 rounded-2xl text-slate-400">
            No user records returned (requires admin role on `/admin/users`).
          </div>
        ) : (
          <div className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
            <div className="divide-y divide-white/10">
              {filteredUsers.map((u) => {
                const userReviews = reviews.filter((r) => r.userId === u.id);
                const role = u.user_metadata?.role || 'user';
                const name = u.user_metadata?.name || u.email?.split('@')[0] || 'User';
                return (
                  <div
                    key={u.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                  >
                    <div>
                      <p className="font-bold text-white">{name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                        <Mail className="w-3.5 h-3.5 text-cyan-400" />
                        {u.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200 font-semibold">
                        {userReviews.length} review{userReviews.length === 1 ? '' : 's'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-bold uppercase">
                        <Shield className="w-3 h-3" />
                        {role}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

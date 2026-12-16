import { Bell, CheckCircle, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { NotificationRecord } from '@/services/localzApi';

interface NavbarAlertsDropdownProps {
  isOpen: boolean;
  notifications: NotificationRecord[];
  onMarkRead: (id: string) => void;
  onClose: () => void;
  onViewAll: () => void;
}

export function NavbarAlertsDropdown({
  isOpen,
  notifications,
  onMarkRead,
  onClose,
  onViewAll,
}: NavbarAlertsDropdownProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 mt-3 w-96 bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-50"
        >
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-white" />
              <h3 className="font-bold text-white text-lg">Alerts</h3>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto divide-y divide-white/10">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-400">
                No notifications yet. Submit a review or verification request to receive status updates.
              </div>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => onMarkRead(notif.id)}
                  className={`w-full text-left p-4 hover:bg-white/5 transition-colors flex gap-3 ${
                    notif.isRead ? 'opacity-65' : ''
                  }`}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                    {notif.type === 'moderation' ? (
                      <CheckCircle className="w-5 h-5 text-white" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{notif.message}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {new Date(notif.createdAt).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="bg-slate-950/70 px-6 py-3 border-t border-white/10">
            <button
              onClick={onViewAll}
              className="w-full text-center text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View Dashboard Updates →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

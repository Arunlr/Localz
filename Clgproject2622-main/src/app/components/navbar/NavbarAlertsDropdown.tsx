import { Award, Bell, CheckCircle, Eye, MapPinned, Sparkles, TrendingUp, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarAlertsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onViewAll: () => void;
}

export function NavbarAlertsDropdown({ isOpen, onClose, onViewAll }: NavbarAlertsDropdownProps) {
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
            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">New Verification Complete!</h4>
                    <span className="text-xs text-slate-400">2m ago</span>
                  </div>
                  <p className="text-sm text-slate-300 mt-1">
                    Your verification for <span className="font-semibold text-white">The Oberoi Hotel</span> was approved.
                  </p>
                  <div className="inline-flex items-center gap-1 bg-amber-500/20 border border-amber-400/30 px-2.5 py-0.5 rounded-full mt-2">
                    <Award className="w-3 h-3 text-amber-400" />
                    <span className="text-xs font-bold text-amber-300">+50 Credits</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">Place You Verified is Trending</h4>
                    <span className="text-xs text-slate-400">1h ago</span>
                  </div>
                  <p className="text-sm text-slate-300 mt-1">
                    <span className="font-semibold text-white">FitZone Gym, Koramangala</span> helped 127 people today.
                  </p>
                  <div className="inline-flex items-center gap-1 bg-orange-500/20 border border-orange-400/30 px-2.5 py-0.5 rounded-full mt-2">
                    <Eye className="w-3 h-3 text-orange-400" />
                    <span className="text-xs font-bold text-orange-300">127 Views</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPinned className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">New Verification Task Near You</h4>
                    <span className="text-xs text-slate-400">3h ago</span>
                  </div>
                  <p className="text-sm text-slate-300 mt-1">
                    A hotel in <span className="font-semibold text-white">Indiranagar (1.2km)</span> needs verification.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 rounded-full text-xs font-bold text-emerald-300">
                      <Sparkles className="w-3 h-3" /> High Priority
                    </span>
                    <span className="bg-indigo-500/20 border border-indigo-400/30 px-2 py-0.5 rounded-full text-xs font-bold text-indigo-300">
                      ₹200 Reward
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/70 px-6 py-3 border-t border-white/10">
            <button
              onClick={onViewAll}
              className="w-full text-center text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View Dashboard Alerts →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

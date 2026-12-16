import { History, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { recentHistory } from '../../data/navbarData';

interface NavbarHistoryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onViewAll: () => void;
}

export function NavbarHistoryDropdown({ isOpen, onClose, onViewAll }: NavbarHistoryDropdownProps) {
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
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-white" />
              <h3 className="font-bold text-white text-lg">Recent History</h3>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto divide-y divide-white/10">
            {recentHistory.map((item) => (
              <div key={item.id} className="p-4 hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex gap-3">
                  <div className={`w-11 h-11 bg-gradient-to-br ${item.gradient} rounded-full flex items-center justify-center flex-shrink-0 shadow-lg`}>
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-white text-sm">{item.title}</h4>
                      <span className="text-xs text-slate-400 flex-shrink-0">{item.time}</span>
                    </div>
                    <p className="text-sm text-slate-300 mt-1">{item.location}</p>
                    <span
                      className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        item.type === 'verification'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/70 px-6 py-3 border-t border-white/10">
            <button
              onClick={onViewAll}
              className="w-full py-1.5 text-center text-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View Full History →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

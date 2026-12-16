import { Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { badgeInfo, type BadgeName } from '../../data/navbarData';

interface NavbarBadgeModalProps {
  selectedBadge: BadgeName | null;
  onClose: () => void;
}

export function NavbarBadgeModal({ selectedBadge, onClose }: NavbarBadgeModalProps) {
  const badge = selectedBadge ? badgeInfo[selectedBadge] : null;

  return (
    <AnimatePresence>
      {selectedBadge && badge && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-slate-900 border border-white/15 rounded-3xl shadow-2xl z-[101] overflow-hidden"
          >
            <div className={`relative bg-gradient-to-br ${badge.gradient} p-8 text-white`}>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-20 h-20 mx-auto bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-4 shadow-xl">
                <badge.icon className="w-10 h-10 text-white" />
              </div>

              <h2 className="text-2xl font-black text-center">{selectedBadge}</h2>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-slate-300 text-center leading-relaxed">{badge.description}</p>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-400">Progress</span>
                  <span className="text-sm font-bold text-indigo-400">{badge.progress}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-400">Earned On</span>
                  <span className="text-sm font-bold text-white">{badge.earned}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Done
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

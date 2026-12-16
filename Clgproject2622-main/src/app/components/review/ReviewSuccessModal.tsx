import { CheckCircle, Coins, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReviewSuccessModalProps {
  isOpen: boolean;
  onGoToDashboard: () => void;
  onAddAnother: () => void;
}

export function ReviewSuccessModal({
  isOpen,
  onGoToDashboard,
  onAddAnother,
}: ReviewSuccessModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onGoToDashboard}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

          <motion.div
            initial={{ scale: 0.8, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 40 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 md:p-10 shadow-2xl overflow-hidden">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center shadow-2xl">
                  <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-3xl font-black bg-gradient-to-r from-purple-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent mb-2">
                  Successfully Uploaded!
                </h2>
                <p className="text-slate-200">Your review has been submitted to LOCALZ.</p>
              </div>

              <div className="bg-purple-500/15 border border-purple-400/30 rounded-2xl p-5 mb-6 text-center">
                <div className="flex items-center justify-center gap-3">
                  <Coins className="w-10 h-10 text-purple-300" />
                  <div>
                    <p className="text-4xl font-black text-white">+10</p>
                    <p className="text-sm font-bold text-purple-300">Credits Earned!</p>
                  </div>
                  <Sparkles className="w-10 h-10 text-blue-300" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onGoToDashboard}
                  className="flex-1 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Go to Dashboard
                </button>
                <button
                  onClick={onAddAnother}
                  className="flex-1 px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold border border-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Add Another
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

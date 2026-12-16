import { AlertTriangle, CheckCircle, Coins, Shield, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { ReviewAnalysisResult } from '../../utils/reviewModeration';

interface ReviewSuccessModalProps {
  isOpen: boolean;
  analysis: ReviewAnalysisResult | null;
  onGoToDashboard: () => void;
  onAddAnother: () => void;
}

export function ReviewSuccessModal({
  isOpen,
  analysis,
  onGoToDashboard,
  onAddAnother,
}: ReviewSuccessModalProps) {
  const status = analysis?.status || 'pending';
  const isApproved = status === 'approved';
  const isFlagged = status === 'flagged';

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
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, y: 30 }}
            transition={{ type: 'spring', duration: 0.45 }}
            className="relative max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 shadow-2xl overflow-hidden">
              <div className="flex justify-center mb-5">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl ${
                    isApproved
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                      : isFlagged
                      ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                      : 'bg-gradient-to-br from-indigo-500 to-purple-500'
                  }`}
                >
                  {isFlagged ? (
                    <AlertTriangle className="w-10 h-10 text-white" />
                  ) : (
                    <CheckCircle className="w-11 h-11 text-white" />
                  )}
                </div>
              </div>

              <div className="text-center mb-5">
                <h2 className="text-2xl font-black text-white mb-2">
                  {isApproved
                    ? 'Review Submitted & Approved'
                    : isFlagged
                    ? 'Review Flagged for Moderation'
                    : 'Review Submitted (Pending Review)'}
                </h2>
                <p className="text-sm text-slate-300">
                  {analysis?.summary || 'Saved to Supabase and analyzed for review quality.'}
                </p>
              </div>

              {analysis && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-5 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-200">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Shield className="w-4 h-4 text-indigo-400" />
                      AI Risk Assessment ({analysis.provider})
                    </span>
                    <span className="font-black text-white">{analysis.riskScore}/100</span>
                  </div>
                  {analysis.reasons.length > 0 && (
                    <ul className="list-disc list-inside text-amber-200 space-y-1">
                      {analysis.reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="bg-indigo-500/15 border border-indigo-400/30 rounded-2xl p-4 mb-6 text-center">
                <div className="flex items-center justify-center gap-3">
                  <Coins className="w-8 h-8 text-indigo-300" />
                  <div>
                    <p className="text-2xl font-black text-white">
                      {isApproved ? '+50 XP • +10 Credits' : 'Pending Moderation'}
                    </p>
                    <p className="text-xs text-indigo-200">
                      {isApproved
                        ? 'Reward granted after passing verification checks'
                        : 'XP & credits are awarded once an admin approves the submission'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onGoToDashboard}
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Go to Dashboard
                </button>
                <button
                  onClick={onAddAnother}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold border border-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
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

import { AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const GUIDELINES = [
  'Be honest and specific about your experience',
  'Include relevant details about location, service, and facilities',
  'Upload clear, recent photos to support your review',
  'Avoid offensive language or personal attacks',
];

export function ReviewGuidelinesCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="mt-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
    >
      <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-lg">
        <AlertCircle className="w-6 h-6 text-purple-400" />
        Review Guidelines
      </h3>
      <ul className="space-y-3 text-gray-300">
        {GUIDELINES.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <CheckCircle className="w-4 h-4 text-purple-400" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

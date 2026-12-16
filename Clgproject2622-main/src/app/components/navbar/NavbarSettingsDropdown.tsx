import { Award, Bell, CheckCircle, Compass, Settings, Shield, Sparkles, User, Volume2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { BadgeName } from '../../data/navbarData';

interface NavbarSettingsDropdownProps {
  isOpen: boolean;
  userName?: string;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onToggleNotifications: () => void;
  onToggleSound: () => void;
  onSelectBadge: (badge: BadgeName) => void;
  onGoToAccount: () => void;
}

export function NavbarSettingsDropdown({
  isOpen,
  userName,
  notificationsEnabled,
  soundEnabled,
  onClose,
  onToggleNotifications,
  onToggleSound,
  onSelectBadge,
  onGoToAccount,
}: NavbarSettingsDropdownProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 mt-3 w-80 bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-50"
        >
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-white" />
              <h3 className="font-bold text-white text-lg">Settings</h3>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 bg-white/5 border-b border-white/10">
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 flex-shrink-0">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                  <User className="w-7 h-7 text-indigo-300" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center border-2 border-slate-900">
                  <CheckCircle className="w-3.5 h-3.5 text-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-white text-base truncate">{userName || 'LOCALZ Member'}</h4>
                <p className="text-xs text-slate-400">Verified Contributor</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => onSelectBadge('Top Contributor')}
                    className="w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center"
                    title="Top Contributor"
                  >
                    <Award className="w-3.5 h-3.5 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectBadge('100% Verified')}
                    className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center"
                    title="100% Verified"
                  >
                    <Shield className="w-3.5 h-3.5 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectBadge('Rising Star')}
                    className="w-6 h-6 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center"
                    title="Rising Star"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectBadge('Explorer')}
                    className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center"
                    title="Explorer"
                  >
                    <Compass className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <button
              type="button"
              onClick={onToggleNotifications}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-400/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <Bell className={`w-5 h-5 ${notificationsEnabled ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div className="text-left">
                  <p className="font-semibold text-white text-sm">Push Notifications</p>
                  <p className="text-xs text-slate-400">Activity updates</p>
                </div>
              </div>
              <div className={`w-11 h-6 rounded-full p-1 transition-colors ${notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${notificationsEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-400/40 transition-all"
            >
              <div className="flex items-center gap-3">
                <Volume2 className={`w-5 h-5 ${soundEnabled ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div className="text-left">
                  <p className="font-semibold text-white text-sm">Sound Effects</p>
                  <p className="text-xs text-slate-400">Action audio cues</p>
                </div>
              </div>
              <div className={`w-11 h-6 rounded-full p-1 transition-colors ${soundEnabled ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${soundEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </button>
          </div>

          <div className="bg-slate-950/70 px-5 py-3 border-t border-white/10">
            <button
              type="button"
              onClick={onGoToAccount}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg transition-all"
            >
              <User className="w-4 h-4" />
              <span>Go to Account Settings</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Bell, History, LogIn, Menu, Navigation, Settings, Shield, Sparkles, User, X } from 'lucide-react';
import { motion } from 'motion/react';
import logoImage from 'figma:asset/631dfbc430742baae2d80970ce70de987ccbd36c.png';
import { useAuth } from '@/contexts/AuthContext';
import { fetchUserNotifications, markNotificationRead, type NotificationRecord } from '@/services/localzApi';
import { navItems, type BadgeName } from '../data/navbarData';
import { NavbarAlertsDropdown } from './navbar/NavbarAlertsDropdown';
import { NavbarHistoryDropdown } from './navbar/NavbarHistoryDropdown';
import { NavbarSettingsDropdown } from './navbar/NavbarSettingsDropdown';
import { NavbarBadgeModal } from './navbar/NavbarBadgeModal';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedBadge, setSelectedBadge] = useState<BadgeName | null>(null);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      return;
    }
    fetchUserNotifications(user.id)
      .then(setNotifications)
      .catch(() => setNotifications([]));
  }, [user?.id, location.pathname]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkNotificationRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    await markNotificationRead(id);
  };

  const isActive = (path: string) => location.pathname === path;

  const handleNearbyPlaces = () => {
    setIsRequestingLocation(true);
    const fallbackToBangalore = () => {
      setIsRequestingLocation(false);
      navigate('/nearby', {
        state: { latitude: 12.9716, longitude: 77.5946, isDefaultLocation: true },
      });
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsRequestingLocation(false);
          navigate('/nearby', {
            state: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            },
          });
        },
        () => fallbackToBangalore(),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      fallbackToBangalore();
    }
  };

  return (
    <>
      <nav className="bg-slate-950/85 backdrop-blur-xl shadow-lg border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/home" className="flex items-center space-x-3 group">
              <motion.div
                className="relative rounded-2xl overflow-hidden border border-white/15"
                whileHover={{ scale: 1.06, rotate: 2 }}
              >
                <img src={logoImage} alt="LOCALZ Logo" className="w-12 h-12 object-cover" />
              </motion.div>
              <div className="flex flex-col">
                <span className="font-black text-2xl bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
                  LOCALZ
                </span>
                <span className="text-[10px] text-indigo-300 font-semibold -mt-1 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  VERIFIED PLACES
                </span>
              </div>
            </Link>

            <div className="hidden lg:flex items-center space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                        : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                onClick={handleNearbyPlaces}
                disabled={isRequestingLocation}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 ${
                  isActive('/nearby')
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                }`}
              >
                <Navigation className={`w-4 h-4 ${isRequestingLocation ? 'animate-spin' : ''}`} />
                <span>{isRequestingLocation ? 'Locating...' : 'Nearby'}</span>
              </button>

              {user ? (
                <Link
                  to="/account"
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    isActive('/account')
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>{user.name || 'Account'}</span>
                </Link>
              ) : (
                <Link
                  to="/"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              )}

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    location.pathname.startsWith('/admin')
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/25'
                      : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin</span>
                </Link>
              )}

              <div className="relative">
                <button
                  onClick={() => {
                    setIsHistoryOpen(!isHistoryOpen);
                    setIsAlertsOpen(false);
                    setIsSettingsOpen(false);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-semibold text-sm bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-all"
                  title="History"
                >
                  <History className="w-4 h-4" />
                  <span>History</span>
                </button>
                <NavbarHistoryDropdown
                  isOpen={isHistoryOpen}
                  onClose={() => setIsHistoryOpen(false)}
                  onViewAll={() => {
                    setIsHistoryOpen(false);
                    navigate('/account');
                  }}
                />
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setIsAlertsOpen(!isAlertsOpen);
                    setIsHistoryOpen(false);
                    setIsSettingsOpen(false);
                  }}
                  className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-semibold text-sm bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-all"
                  title="Alerts"
                >
                  <Bell className="w-4 h-4" />
                  <span>Alerts</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-black bg-indigo-600 text-white rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <NavbarAlertsDropdown
                  isOpen={isAlertsOpen}
                  notifications={notifications}
                  onMarkRead={handleMarkNotificationRead}
                  onClose={() => setIsAlertsOpen(false)}
                  onViewAll={() => {
                    setIsAlertsOpen(false);
                    navigate('/dashboard');
                  }}
                />
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setIsSettingsOpen(!isSettingsOpen);
                    setIsAlertsOpen(false);
                    setIsHistoryOpen(false);
                  }}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25 hover:from-purple-500 hover:to-indigo-500 transition-all"
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <NavbarSettingsDropdown
                  isOpen={isSettingsOpen}
                  userName={user?.name}
                  notificationsEnabled={notificationsEnabled}
                  soundEnabled={soundEnabled}
                  onClose={() => setIsSettingsOpen(false)}
                  onToggleNotifications={() => setNotificationsEnabled(!notificationsEnabled)}
                  onToggleSound={() => setSoundEnabled(!soundEnabled)}
                  onSelectBadge={(badge) => {
                    setIsSettingsOpen(false);
                    setSelectedBadge(badge);
                  }}
                  onGoToAccount={() => {
                    setIsSettingsOpen(false);
                    navigate('/account');
                  }}
                />
              </div>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {isMobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-white/10 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                onClick={() => {
                  handleNearbyPlaces();
                  setIsMobileMenuOpen(false);
                }}
                disabled={isRequestingLocation}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium bg-white/5 text-slate-200 hover:bg-white/10 transition-all"
              >
                <Navigation className="w-5 h-5 text-indigo-400" />
                <span>{isRequestingLocation ? 'Finding Nearby...' : 'Find Nearby Places'}</span>
              </button>

              <Link
                to="/account"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
              >
                <User className="w-5 h-5" />
                <span>Account</span>
              </Link>
            </div>
          )}
        </div>
      </nav>

      <NavbarBadgeModal selectedBadge={selectedBadge} onClose={() => setSelectedBadge(null)} />
    </>
  );
}

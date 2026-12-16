import {
  Award,
  Building2,
  Clock,
  Compass,
  Dumbbell,
  Home,
  MapPin,
  PenSquare,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';

export const navItems = [
  { path: '/home', label: 'Home', icon: Home },
  { path: '/rewards-levels', label: 'Rewards', icon: Award },
  { path: '/add-review', label: 'Add Review', icon: PenSquare },
];

export const recentHistory = [
  {
    id: 1,
    type: 'verification',
    title: 'Sunrise Grand Hotel',
    location: 'Indiranagar, Bangalore',
    time: '2 hours ago',
    icon: Building2,
    gradient: 'from-blue-500 to-cyan-500',
    status: 'Completed',
  },
  {
    id: 2,
    type: 'verification',
    title: 'FitZone Premium Gym',
    location: 'Koramangala, Bangalore',
    time: '5 hours ago',
    icon: Dumbbell,
    gradient: 'from-emerald-500 to-teal-500',
    status: 'Completed',
  },
  {
    id: 3,
    type: 'activity',
    title: 'Added review',
    location: 'FitZone Premium Gym',
    time: '1 day ago',
    icon: Star,
    gradient: 'from-amber-500 to-orange-500',
    status: 'Activity',
  },
  {
    id: 4,
    type: 'activity',
    title: 'Searched nearby places',
    location: 'Koramangala Area',
    time: '1 day ago',
    icon: MapPin,
    gradient: 'from-purple-500 to-indigo-500',
    status: 'Activity',
  },
  {
    id: 5,
    type: 'activity',
    title: 'Checked dashboard',
    location: 'Dashboard',
    time: '2 days ago',
    icon: Clock,
    gradient: 'from-pink-500 to-rose-500',
    status: 'Activity',
  },
];

export const badgeInfo = {
  'Top Contributor': {
    icon: Award,
    gradient: 'from-yellow-400 to-orange-400',
    description: 'Completed 50+ verifications with 5-star ratings',
    earned: 'January 15, 2026',
    progress: '127 verifications completed',
  },
  '100% Verified': {
    icon: Shield,
    gradient: 'from-green-500 to-emerald-500',
    description: 'All verifications passed quality checks with perfect scores',
    earned: 'December 20, 2025',
    progress: '100% accuracy rate maintained',
  },
  'Rising Star': {
    icon: Sparkles,
    gradient: 'from-purple-500 to-indigo-500',
    description: 'Fastest growing verifier in Bangalore this month',
    earned: 'February 5, 2026',
    progress: 'Top 5% of all verifiers',
  },
  Explorer: {
    icon: Compass,
    gradient: 'from-blue-500 to-cyan-500',
    description: 'Verified places in 10+ different neighborhoods',
    earned: 'January 28, 2026',
    progress: '12 neighborhoods explored',
  },
};

export type BadgeName = keyof typeof badgeInfo;

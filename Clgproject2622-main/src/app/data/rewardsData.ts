import {
  Award,
  Coins,
  CreditCard,
  Crown,
  Gift,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
  Trophy,
  Wallet,
  Zap,
} from 'lucide-react';

export interface Level {
  id: number;
  name: string;
  icon: any;
  verifications: string;
  xpRange: string;
  rewards: string[];
  earning: string;
  gradient: string;
  borderGlow: string;
  bgGlow: string;
}

export interface RewardType {
  id: string;
  name: string;
  icon: any;
  description: string;
  gradient: string;
  count: number;
}

export interface Task {
  id: string;
  location: string;
  reward: number;
  urgency: number;
  time: string;
  difficulty: string;
  type: string;
  gradient: string;
}

export const levels: Level[] = [
  {
    id: 1,
    name: 'Bronze Local',
    icon: Award,
    verifications: '1-5 verifications',
    xpRange: '0 - 500 XP',
    rewards: ['Small cashback', 'App coins', 'Referral bonuses', 'Basic tasks'],
    earning: '₹500 - ₹2,000/month',
    gradient: 'from-amber-700 via-amber-600 to-amber-500',
    borderGlow: 'shadow-amber-500/50',
    bgGlow: 'bg-amber-500/10',
  },
  {
    id: 2,
    name: 'Silver Local',
    icon: Star,
    verifications: '5-10 verifications',
    xpRange: '500 - 1,500 XP',
    rewards: ['Gift coupons', 'Food delivery discounts', 'Bonus XP', 'Priority tasks'],
    earning: '₹2,000 - ₹5,000/month',
    gradient: 'from-gray-400 via-gray-300 to-gray-200',
    borderGlow: 'shadow-gray-400/50',
    bgGlow: 'bg-gray-400/10',
  },
  {
    id: 3,
    name: 'Gold Local',
    icon: Trophy,
    verifications: '10-30 verifications',
    xpRange: '1,500 - 5,000 XP',
    rewards: ['Gift cards', 'Travel coupons', 'Monthly bonuses', 'Premium tasks'],
    earning: '₹5,000 - ₹15,000/month',
    gradient: 'from-yellow-500 via-yellow-400 to-amber-300',
    borderGlow: 'shadow-yellow-400/50',
    bgGlow: 'bg-yellow-400/10',
  },
  {
    id: 4,
    name: 'Platinum Local',
    icon: Zap,
    verifications: '30-75 verifications',
    xpRange: '5,000 - 15,000 XP',
    rewards: ['Direct bank payouts', 'OTT subscriptions', 'Sponsored tasks', 'VIP status'],
    earning: '₹15,000 - ₹40,000/month',
    gradient: 'from-cyan-400 via-blue-400 to-indigo-400',
    borderGlow: 'shadow-blue-400/50',
    bgGlow: 'bg-blue-400/10',
  },
  {
    id: 5,
    name: 'Diamond Local',
    icon: Sparkles,
    verifications: '75-150 verifications',
    xpRange: '15,000 - 30,000 XP',
    rewards: ['Revenue sharing', 'Business verification contracts', 'Ambassador role', 'Elite access'],
    earning: '₹40,000 - ₹100,000/month',
    gradient: 'from-purple-400 via-pink-400 to-rose-400',
    borderGlow: 'shadow-purple-400/50',
    bgGlow: 'bg-purple-400/10',
  },
  {
    id: 6,
    name: 'Legend Verifier',
    icon: Crown,
    verifications: '150+ verifications',
    xpRange: '30,000+ XP',
    rewards: ['Professional paid jobs', 'Salary-style payouts', 'Government projects', 'Enterprise contracts'],
    earning: '₹100,000+/month',
    gradient: 'from-orange-500 via-red-500 to-pink-500',
    borderGlow: 'shadow-red-500/50',
    bgGlow: 'bg-red-500/10',
  },
];

export const rewardTypes: RewardType[] = [
  { id: '1', name: 'Cashback', icon: Wallet, description: 'Instant cashback rewards', gradient: 'from-green-500 to-emerald-500', count: 24 },
  { id: '2', name: 'Gift Cards', icon: Gift, description: 'Amazon, Flipkart & more', gradient: 'from-blue-500 to-cyan-500', count: 12 },
  { id: '3', name: 'Coupons', icon: Ticket, description: 'Food, travel, shopping', gradient: 'from-orange-500 to-amber-500', count: 18 },
  { id: '4', name: 'Coins', icon: Coins, description: 'Platform currency', gradient: 'from-yellow-500 to-amber-400', count: 1250 },
  { id: '5', name: 'Real Cash', icon: CreditCard, description: 'Bank transfer payouts', gradient: 'from-purple-500 to-pink-500', count: 8 },
  { id: '6', name: 'Premium Access', icon: Crown, description: 'VIP features unlocked', gradient: 'from-indigo-500 to-blue-500', count: 3 },
  { id: '7', name: 'Sponsored Tasks', icon: Zap, description: 'High-value assignments', gradient: 'from-red-500 to-orange-500', count: 5 },
  { id: '8', name: 'Revenue Sharing', icon: TrendingUp, description: 'Ongoing passive income', gradient: 'from-teal-500 to-cyan-500', count: 2 },
];

export const tasks: Task[] = [
  { id: '1', location: 'Hotel Prestige, Indiranagar', reward: 500, urgency: 2, time: '45 min', difficulty: 'Medium', type: 'Emergency', gradient: 'from-red-500 to-orange-500' },
  { id: '2', location: 'PG near Koramangala', reward: 300, urgency: 1, time: '30 min', difficulty: 'Easy', type: 'Standard', gradient: 'from-blue-500 to-cyan-500' },
  { id: '3', location: 'Restaurant - HSR Layout', reward: 800, urgency: 3, time: '60 min', difficulty: 'Hard', type: 'Elite Platinum', gradient: 'from-purple-500 to-pink-500' },
  { id: '4', location: 'Government School Verification', reward: 1200, urgency: 2, time: '90 min', difficulty: 'Expert', type: 'Government', gradient: 'from-green-500 to-emerald-500' },
];

export const leaderboard = [
  { rank: 1, name: 'Priya Sharma', earnings: 45200, xp: 12400, verifications: 156, avatar: '👩', badge: '🏆' },
  { rank: 2, name: 'Raj Kumar', earnings: 38900, xp: 10800, verifications: 142, avatar: '👨', badge: '🥈' },
  { rank: 3, name: 'Ananya Reddy', earnings: 34100, xp: 9200, verifications: 128, avatar: '👩', badge: '🥉' },
  { rank: 4, name: 'Vikram Singh', earnings: 29600, xp: 8100, verifications: 115, avatar: '👨', badge: '⭐' },
  { rank: 5, name: 'Neha Gupta', earnings: 25300, xp: 7400, verifications: 98, avatar: '👩', badge: '⭐' },
];

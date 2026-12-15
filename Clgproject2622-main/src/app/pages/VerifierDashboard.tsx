import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PermissionsManager } from '../components/PermissionsManager';
import { 
  Shield, MapPin, Camera, Clock, CheckCircle, XCircle, 
  AlertCircle, TrendingUp, Award, Zap, Star, ChevronRight,
  DollarSign, Target, Users, Activity
} from 'lucide-react';
import { motion } from 'motion/react';

interface VerificationTask {
  id: string;
  type: 'hotel' | 'gym' | 'neighborhood' | 'restaurant';
  placeName: string;
  address: string;
  distance: number;
  credits: number;
  deadline: string;
  status: 'available' | 'in-progress' | 'completed';
  requiredPhotos: number;
  checklist: string[];
}

export function VerifierDashboard() {
  const navigate = useNavigate();
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [activeTab, setActiveTab] = useState<'available' | 'in-progress' | 'completed'>('available');

  // Mock verifier stats
  const stats = {
    totalEarned: 2450,
    tasksCompleted: 28,
    successRate: 96,
    trustLevel: 'Gold',
    availableTasks: 12,
  };

  // Mock verification tasks
  const tasks: VerificationTask[] = [
    {
      id: '1',
      type: 'hotel',
      placeName: 'The Grand Bangalore Hotel',
      address: 'MG Road, Bangalore',
      distance: 1.2,
      credits: 150,
      deadline: '2 hours',
      status: 'available',
      requiredPhotos: 5,
      checklist: ['Exterior view', 'Reception area', 'Room sample', 'Amenities', 'Parking'],
    },
    {
      id: '2',
      type: 'gym',
      placeName: 'FitZone Gym Koramangala',
      address: 'Koramangala 5th Block',
      distance: 0.8,
      credits: 100,
      deadline: '4 hours',
      status: 'available',
      requiredPhotos: 4,
      checklist: ['Equipment area', 'Changing room', 'Entrance', 'Class schedule board'],
    },
    {
      id: '3',
      type: 'neighborhood',
      placeName: 'HSR Layout Sector 1',
      address: 'HSR Layout, Bangalore',
      distance: 3.5,
      credits: 200,
      deadline: '6 hours',
      status: 'available',
      requiredPhotos: 6,
      checklist: ['Street view', 'Parks', 'Markets', 'Transport access', 'Safety features', 'Infrastructure'],
    },
    {
      id: '4',
      type: 'restaurant',
      placeName: 'Spice Garden Restaurant',
      address: 'Indiranagar, Bangalore',
      distance: 2.1,
      credits: 120,
      deadline: '3 hours',
      status: 'in-progress',
      requiredPhotos: 4,
      checklist: ['Dining area', 'Menu board', 'Kitchen hygiene', 'Seating capacity'],
    },
  ];

  const typeEmojis = {
    hotel: '🏨',
    gym: '💪',
    neighborhood: '🏘️',
    restaurant: '🍽️',
  };

  const filteredTasks = tasks.filter(task => task.status === activeTab);

  const handleStartTask = (taskId: string) => {
    if (!permissionsGranted) {
      setShowPermissionsModal(true);
      return;
    }
    navigate(`/verifier/task/${taskId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Navbar />
      
      <div className="flex-1 py-8 px-4 sm:px-6 lg:px-8 relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Shield className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-black text-white">
                      Verifier Dashboard
                    </h1>
                    <p className="text-emerald-300 font-semibold">
                      Earn credits by completing verification tasks
                    </p>
                  </div>
                </div>
              </div>

              {/* Permission Status */}
              <button
                onClick={() => setShowPermissionsModal(true)}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all ${
                  permissionsGranted
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                }`}
              >
                {permissionsGranted ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Permissions Active
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5" />
                    Grant Permissions
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2 py-1 rounded-full">
                  Total
                </span>
              </div>
              <div className="text-3xl font-black text-white mb-1">₹{stats.totalEarned}</div>
              <div className="text-sm text-gray-300">Credits Earned</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-blue-400" />
                <span className="text-xs font-bold text-blue-300 bg-blue-500/20 px-2 py-1 rounded-full">
                  Done
                </span>
              </div>
              <div className="text-3xl font-black text-white mb-1">{stats.tasksCompleted}</div>
              <div className="text-sm text-gray-300">Tasks Completed</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-purple-400" />
                <span className="text-xs font-bold text-purple-300 bg-purple-500/20 px-2 py-1 rounded-full">
                  Rate
                </span>
              </div>
              <div className="text-3xl font-black text-white mb-1">{stats.successRate}%</div>
              <div className="text-sm text-gray-300">Success Rate</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <Award className="w-8 h-8 text-amber-400" />
                <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2 py-1 rounded-full">
                  Level
                </span>
              </div>
              <div className="text-3xl font-black text-white mb-1">{stats.trustLevel}</div>
              <div className="text-sm text-gray-300">Trust Level</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <Target className="w-8 h-8 text-blue-400" />
                <span className="text-xs font-bold text-blue-300 bg-blue-500/20 px-2 py-1 rounded-full">
                  New
                </span>
              </div>
              <div className="text-3xl font-black text-white mb-1">{stats.availableTasks}</div>
              <div className="text-sm text-gray-300">Available Tasks</div>
            </motion.div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-2">
            {['available', 'in-progress', 'completed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`flex-1 px-4 py-3 rounded-lg font-bold capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Tasks List */}
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center"
              >
                <Activity className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No {activeTab} tasks</h3>
                <p className="text-gray-400">
                  {activeTab === 'available' && 'New verification tasks will appear here'}
                  {activeTab === 'in-progress' && 'Start a task to see it here'}
                  {activeTab === 'completed' && 'Complete your first task to build your history'}
                </p>
              </motion.div>
            ) : (
              filteredTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:border-emerald-500/50 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Type Icon */}
                      <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-3xl shadow-lg flex-shrink-0">
                        {typeEmojis[task.type]}
                      </div>

                      {/* Task Info */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                          {task.placeName}
                        </h3>
                        <div className="flex flex-wrap gap-3 mb-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-300">
                            <MapPin className="w-4 h-4 text-emerald-400" />
                            {task.address} • {task.distance}km away
                          </div>
                          <div className="flex items-center gap-1.5 text-sm text-gray-300">
                            <Clock className="w-4 h-4 text-amber-400" />
                            Deadline: {task.deadline}
                          </div>
                        </div>

                        {/* Checklist Preview */}
                        <div className="flex flex-wrap gap-2">
                          {task.checklist.slice(0, 3).map((item, i) => (
                            <span
                              key={i}
                              className="text-xs bg-white/10 text-gray-300 px-2 py-1 rounded-full"
                            >
                              {item}
                            </span>
                          ))}
                          {task.checklist.length > 3 && (
                            <span className="text-xs bg-white/10 text-gray-300 px-2 py-1 rounded-full">
                              +{task.checklist.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Credits Badge */}
                    <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl px-4 py-3 text-center shadow-lg flex-shrink-0">
                      <div className="text-2xl font-black text-white">₹{task.credits}</div>
                      <div className="text-xs text-emerald-100 font-semibold">Credits</div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleStartTask(task.id)}
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group/btn"
                  >
                    {task.status === 'available' && (
                      <>
                        <Shield className="w-5 h-5" />
                        Start Verification
                        <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                      </>
                    )}
                    {task.status === 'in-progress' && (
                      <>
                        <Camera className="w-5 h-5" />
                        Continue Task
                        <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                      </>
                    )}
                    {task.status === 'completed' && (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        View Details
                      </>
                    )}
                  </button>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Permissions Manager */}
      {showPermissionsModal && (
        <PermissionsManager
          onComplete={(granted) => {
            setPermissionsGranted(granted);
            setShowPermissionsModal(false);
          }}
          autoShow={true}
        />
      )}
    </div>
  );
}

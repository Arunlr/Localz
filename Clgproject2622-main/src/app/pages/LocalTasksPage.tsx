import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { MapPin, DollarSign, Clock, Navigation } from 'lucide-react';

const mockTasks = [
  {
    id: 1,
    placeName: 'XYZ Hotel',
    placeType: 'Hotel',
    address: '456 Indiranagar, Bangalore',
    distance: '1.2 km',
    credits: 250,
    priority: 'standard',
    deadline: '6 hours',
  },
  {
    id: 2,
    placeName: 'Green Valley Apartments',
    placeType: 'Apartment/Flat',
    address: '789 HSR Layout, Bangalore',
    distance: '2.8 km',
    credits: 200,
    priority: 'standard',
    deadline: '12 hours',
  },
  {
    id: 3,
    placeName: 'Tech Institute',
    placeType: 'School/College',
    address: '321 Whitefield, Bangalore',
    distance: '4.5 km',
    credits: 300,
    priority: 'express',
    deadline: '3 hours',
  },
];

export function LocalTasksPage() {
  const navigate = useNavigate();

  const handleAcceptTask = (taskId: number) => {
    navigate(`/local/upload/${taskId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Available Tasks</h1>
            <p className="text-slate-300">Select a task near you and start earning</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="text-2xl font-bold text-white mb-1">₹12,450</div>
              <div className="text-sm text-slate-400">Total Earnings</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="text-2xl font-bold text-white mb-1">47</div>
              <div className="text-sm text-slate-400">Completed Tasks</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="text-2xl font-bold text-white mb-1">4.8</div>
              <div className="text-sm text-slate-400">Your Rating</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="text-2xl font-bold text-white mb-1">{mockTasks.length}</div>
              <div className="text-sm text-slate-400">Available Near You</div>
            </div>
          </div>

          <div className="space-y-4">
            {mockTasks.map(task => (
              <div key={task.id} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-indigo-400/40 transition-all">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg text-white">{task.placeName}</h3>
                      {task.priority === 'express' && (
                        <span className="bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-medium px-2.5 py-1 rounded-full">
                          Express
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 text-sm text-slate-300">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-indigo-400" />
                        {task.address}
                      </div>
                      <div className="flex items-center">
                        <Navigation className="w-4 h-4 mr-2 text-indigo-400" />
                        {task.distance} away
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-indigo-400" />
                        Complete within {task.deadline}
                      </div>
                    </div>

                    <div className="mt-3">
                      <span className="text-xs bg-white/10 text-slate-200 px-2.5 py-1 rounded-lg">
                        {task.placeType}
                      </span>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end gap-4 md:gap-2">
                    <div className="text-center md:text-right">
                      <div className="flex items-center justify-center md:justify-end text-2xl font-bold text-emerald-400 mb-1">
                        <DollarSign className="w-5 h-5" />
                        ₹{task.credits}
                      </div>
                      <div className="text-xs text-slate-400">Credits</div>
                    </div>

                    <button
                      onClick={() => handleAcceptTask(task.id)}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap shadow-lg shadow-indigo-500/25"
                    >
                      Accept Task
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-indigo-500/15 border border-indigo-400/30 rounded-2xl p-6">
            <h3 className="font-semibold text-indigo-200 mb-2">How to Complete a Task</h3>
            <ol className="text-sm text-indigo-100/80 space-y-1 list-decimal list-inside">
              <li>Accept a task and navigate to the location</li>
              <li>Take clear photos as per the checklist</li>
              <li>Fill in the verification form with your observations</li>
              <li>Submit and earn credits within 24 hours!</li>
            </ol>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

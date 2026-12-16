import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="bg-slate-950/90 backdrop-blur-xl border-t border-white/10 text-slate-300 mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-black text-lg bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-4">
              LOCALZ
            </h3>
            <p className="text-sm text-slate-400">
              Verify hotels, schools, and neighborhoods with trusted locals.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/home" className="hover:text-white transition-colors">How it Works</Link></li>
              <li><Link to="/nearby" className="hover:text-white transition-colors">Nearby Places</Link></li>
              <li><Link to="/rewards-levels" className="hover:text-white transition-colors">Trust &amp; Safety</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-4">For Locals</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/local/signup" className="hover:text-white font-bold text-indigo-400 transition-colors">Become a Verifier</Link></li>
              <li><Link to="/rewards" className="hover:text-white transition-colors">Earnings</Link></li>
              <li><Link to="/local/tasks" className="hover:text-white transition-colors">Verifier Tasks</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link to="/request" className="hover:text-white transition-colors">Request Verification</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">Account Settings</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 mt-8 pt-8 text-sm text-slate-400 text-center">
          <p>&copy; 2026 LOCALZ. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

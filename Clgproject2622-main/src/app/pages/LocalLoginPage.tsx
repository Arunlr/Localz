import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { MapPin, DollarSign, Clock, Shield, Mail, Smartphone, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function LocalLoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data, error: authError } = await signIn(email, password);

      if (authError) {
        setError(authError.message || 'Invalid email or password');
        setIsLoading(false);
        return;
      }

      if (data?.user) {
        navigate('/local/tasks');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    alert('Google Sign-In Coming Soon!\n\nPlease use email login or create an account at /local/signup.');
  };

  const handlePhoneLogin = () => {
    alert('Phone OTP Login Coming Soon!\n\nPlease use email login or create an account at /local/signup.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
      <Navbar />

      <div className="flex-1 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl font-black text-white mb-4">
                Become a Local Verifier
              </h1>
              <p className="text-xl text-slate-300 mb-8">
                Earn money by helping people verify locations in your city
              </p>

              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-400/30 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <DollarSign className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Flexible Earnings</h3>
                    <p className="text-slate-300">
                      Earn ₹150-300 per verification. Choose tasks that fit your schedule.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-blue-500/20 border border-blue-400/30 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <MapPin className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Work Near You</h3>
                    <p className="text-slate-300">
                      Get tasks within 2-5 km of your location. No long commutes needed.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-purple-500/20 border border-purple-400/30 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <Clock className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Quick Tasks</h3>
                    <p className="text-slate-300">
                      Most verifications take 30-60 minutes. Simple photo and checklist process.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-amber-500/20 border border-amber-400/30 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <Shield className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Trusted Platform</h3>
                    <p className="text-slate-300">
                      Secure payments, safety guidelines, and community support.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 lg:p-10">
              <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
              <p className="text-slate-300 mb-6">Sign in to start earning as a local verifier</p>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block font-medium text-slate-200 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm font-semibold text-slate-200">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => alert('Password reset functionality coming soon! Please contact support at support@localz.com')}
                      className="text-sm text-indigo-400 hover:text-indigo-300 hover:underline font-medium transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <input
                    type="password"
                    id="password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>

                {error && (
                  <div className="bg-red-500/15 border border-red-400/30 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-200 font-medium">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  <Mail className="w-5 h-5" />
                  {isLoading ? 'Signing In...' : 'Sign In with Email'}
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-slate-900 text-slate-400 font-medium rounded-full">Or continue with</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full bg-white/10 hover:bg-white/15 border border-white/15 text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-3"
                >
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={handlePhoneLogin}
                  disabled={isLoading}
                  className="w-full bg-white/10 hover:bg-white/15 border border-white/15 text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-3"
                >
                  <Smartphone className="w-5 h-5 text-emerald-400" />
                  Continue with Phone OTP
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 text-center">
                <p className="text-slate-300">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/local/signup')}
                    className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline transition-colors"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

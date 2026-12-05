import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Building2, LogIn, Lock, Mail, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('citizen');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Tab change without forcibly overriding what the user typed
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrorMessage('');
  };

  // Fast 1-click login helper
  const handleQuickLogin = async (roleName, demoEmail, demoPass) => {
    setActiveTab(roleName);
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage('');
    setSubmitting(true);

    try {
      const response = await login({ email: demoEmail, password: demoPass });
      toast.success(`Signed in as ${response.data.name}!`);
      if (response.data.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (response.data.role === 'staff') {
        navigate('/staff', { replace: true });
      } else {
        navigate('/citizen', { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Quick login failed.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const response = await login({ email, password });
      toast.success(`Welcome back, ${response.data.name}!`);

      // Determine destination safely based on user role
      const intendedDestination = location.state?.from?.pathname;
      const userRole = response.data.role;

      let canUseIntended = false;
      if (intendedDestination) {
        if (intendedDestination.startsWith('/admin') && userRole === 'admin') canUseIntended = true;
        else if (intendedDestination.startsWith('/staff') && userRole === 'staff') canUseIntended = true;
        else if (intendedDestination.startsWith('/citizen') && userRole === 'citizen') canUseIntended = true;
        else if (!intendedDestination.startsWith('/admin') && !intendedDestination.startsWith('/staff')) canUseIntended = true;
      }

      if (canUseIntended) {
        navigate(intendedDestination, { replace: true });
      } else {
        // Role-based dashboard landing
        if (userRole === 'admin') {
          navigate('/admin', { replace: true });
        } else if (userRole === 'staff') {
          navigate('/staff', { replace: true });
        } else {
          navigate('/citizen', { replace: true });
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center text-white shadow-md">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            CivicTracker
          </span>
        </Link>
        <h2 className="mt-6 text-center text-2xl font-extrabold text-slate-900">
          Sign In to Your Account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Select role portal or use one-click demo credentials below
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-2xl sm:px-10 border border-slate-200">
          {/* Role Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => handleTabChange('citizen')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'citizen'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('staff')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'staff'
                  ? 'bg-white text-secondary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Field Staff
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('admin')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'admin'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Admin
            </button>
          </div>

          {/* Quick Demo Hint & 1-Click Role Login */}
          <div className="mb-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                <span>Instant Demo Login</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Click to sign in instantly</span>
            </div>
            {activeTab === 'staff' ? (
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 font-medium block">
                  Click a single officer below for demo, or type your staff account credentials:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('staff', 'staff@civictracker.gov', 'Staff@123456')}
                    className="py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold text-[11px] border border-blue-200 transition-colors text-center"
                    title="Roads & Bridges Department"
                  >
                    👷 Ramesh (Roads)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('staff', 'suresh.staff@civictracker.gov', 'Staff@123456')}
                    className="py-1.5 px-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-[11px] border border-teal-200 transition-colors text-center"
                    title="Sanitation & Solid Waste"
                  >
                    🧹 Suresh (Waste)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('staff', 'vikram.staff@civictracker.gov', 'Staff@123456')}
                    className="py-1.5 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-[11px] border border-amber-200 transition-colors text-center"
                    title="Electricity Cell"
                  >
                    ⚡ Vikram (Electric)
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('citizen', 'citizen@civictracker.org', 'Citizen@123456')}
                  className="py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-[11px] border border-emerald-200 transition-colors text-center"
                >
                  ⚡ Citizen
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('staff', 'staff@civictracker.gov', 'Staff@123456')}
                  className="py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold text-[11px] border border-blue-200 transition-colors text-center"
                >
                  ⚡ Field Staff
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin', 'admin@civictracker.gov', 'Admin@123456')}
                  className="py-1.5 px-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-semibold text-[11px] border border-purple-200 transition-colors text-center"
                >
                  ⚡ Admin
                </button>
              </div>
            )}
          </div>

          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" defaultChecked className="rounded text-primary-600 focus:ring-primary-500" />
                Remember me
              </label>
              <span className="text-slate-400">Secure AES-256</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In as {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center text-xs text-slate-600">
            Need a citizen account?{' '}
            <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

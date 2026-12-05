import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user } = useAuth();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'staff') return '/staff';
    return '/citizen';
  };

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-4 py-16 text-center bg-slate-50">
      <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 shadow-sm">
        <ShieldAlert className="w-9 h-9" />
      </div>
      <span className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">
        403 - Access Denied
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
        Restricted Municipal Area
      </h1>
      <p className="mt-3 text-slate-600 max-w-md text-sm sm:text-base">
        You do not have the required permissions to access this portal or resource. You are currently signed in as <strong className="text-slate-800 capitalize">{user?.role || 'Guest'}</strong>.
      </p>

      <div className="mt-8 flex flex-wrap gap-4 justify-center">
        <Link
          to={getDashboardPath()}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-md transition-colors"
        >
          Go to My Dashboard
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm shadow-sm transition-colors"
        >
          <Home className="w-4 h-4" />
          Home Page
        </Link>
      </div>
    </div>
  );
}

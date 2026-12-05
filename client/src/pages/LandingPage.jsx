import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Search,
  Sparkles,
  Zap,
  Droplets,
  Trash2,
  Lightbulb,
  Layers,
  Activity,
  Award
} from 'lucide-react';

export default function LandingPage() {
  const [trackId, setTrackId] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackId.trim()) {
      navigate(`/track?id=${encodeURIComponent(trackId.trim())}`);
    }
  };

  const categories = [
    { title: 'Road Damage / Potholes', icon: AlertTriangle, color: 'text-amber-500 bg-amber-50', count: '1,240+ fixed' },
    { title: 'Garbage Collection', icon: Trash2, color: 'text-emerald-500 bg-emerald-50', count: '3,850+ cleared' },
    { title: 'Water Supply', icon: Droplets, color: 'text-blue-500 bg-blue-50', count: '980+ restored' },
    { title: 'Streetlight Issues', icon: Lightbulb, color: 'text-yellow-500 bg-yellow-50', count: '2,110+ lit' },
    { title: 'Drainage Problems', icon: Layers, color: 'text-cyan-500 bg-cyan-50', count: '740+ unblocked' },
    { title: 'Sewerage Problems', icon: Activity, color: 'text-purple-500 bg-purple-50', count: '620+ repaired' },
    { title: 'Public Property Damage', icon: Award, color: 'text-rose-500 bg-rose-50', count: '410+ renewed' },
    { title: 'Electricity Issues', icon: Zap, color: 'text-orange-500 bg-orange-50', count: '1,560+ solved' },
  ];

  const steps = [
    {
      step: '01',
      title: 'Snap & Geotag Issue',
      description: 'Take a clear photograph of the civic defect. Select the exact street location using our interactive OpenStreetMap widget.',
      icon: Camera,
    },
    {
      step: '02',
      title: 'Admin Verification',
      description: 'Municipal officials verify authenticity, eliminate duplicates, and route it to the responsible department within minutes.',
      icon: ShieldCheck,
    },
    {
      step: '03',
      title: 'Field Team Resolution',
      description: 'Department engineers accept the task, arrive on site, rectify the problem, and upload work completion proof.',
      icon: Clock,
    },
    {
      step: '04',
      title: 'Citizen Notification & Rating',
      description: 'You get an immediate email and dashboard notification. Review the completion photos and rate the resolution quality.',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-primary-500 selection:text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-primary-50/30 to-slate-50">
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100/80 border border-primary-200 text-primary-700 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
              <Sparkles className="w-4 h-4 text-primary-600" />
              <span>Smart Civic Governance Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Empowering Citizens,{' '}
              <span className="bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                Transforming Cities
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed font-normal">
              CivicTracker connects you directly with municipal departments. Report potholes, garbage, broken streetlights, or water issues with real-time tracking, maps, and photographic verification.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium shadow-lg shadow-primary-600/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
              >
                <Camera className="w-5 h-5" />
                Report an Issue Now
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-medium border border-slate-300 shadow-sm hover:shadow transition-all duration-200"
              >
                Municipal Staff / Admin Login
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>

            {/* Quick Track Input Bar */}
            <div className="mt-12 max-w-xl mx-auto bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200">
              <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Enter Complaint ID (e.g. CIV-82910)"
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-secondary-600 hover:bg-secondary-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Track Status
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Real-Time Impact Counters */}
      <section className="py-12 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center p-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-50 text-primary-600 mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900">12,450+</div>
              <div className="text-sm font-medium text-slate-500 mt-1">Issues Resolved</div>
            </div>

            <div className="text-center p-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-secondary-50 text-secondary-600 mb-3">
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900">&lt; 36 Hours</div>
              <div className="text-sm font-medium text-slate-500 mt-1">Avg. Response Time</div>
            </div>

            <div className="text-center p-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 mb-3">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900">45,000+</div>
              <div className="text-sm font-medium text-slate-500 mt-1">Active Citizens</div>
            </div>

            <div className="text-center p-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-amber-50 text-amber-600 mb-3">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900">96.8%</div>
              <div className="text-sm font-medium text-slate-500 mt-1">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary-600 mb-2">
              Civic Categories Covered
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Report Any Local Problem In Seconds
            </h3>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              From road safety to sanitation, our dedicated municipal teams are ready to resolve issues across all public infrastructure domains.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, index) => {
              const Icon = cat.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 group"
                >
                  <div className={`w-12 h-12 rounded-xl ${cat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mb-1">
                    {cat.title}
                  </h4>
                  <p className="text-xs font-semibold text-secondary-600">
                    {cat.count}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary-600 mb-2">
              Transparent 4-Step Lifecycle
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              How CivicTracker Works
            </h3>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Every complaint is stamped, geo-tracked, and audited through a transparent lifecycle from submission to resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={idx} className="relative flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-secondary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/20 mb-6">
                    <Icon className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-extrabold text-primary-600 tracking-widest uppercase mb-1">
                    Step {st.step}
                  </span>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">
                    {st.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {st.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Role Cards Callout */}
      <section className="py-16 bg-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h3 className="text-2xl font-bold text-slate-900">
              Tailored Portals for Every Civic Stakeholder
            </h3>
            <p className="text-slate-600 text-sm mt-2">
              Three distinct role-based experiences designed for speed, accountability, and seamless coordination.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Citizen Role */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold mb-3">
                  Role: Citizen
                </span>
                <h4 className="text-lg font-bold text-slate-900 mb-2">Citizen Dashboard</h4>
                <p className="text-sm text-slate-600 mb-4">
                  Report civic problems, upload photos, pin exact map coordinates, receive real-time notifications, and give feedback after task completion.
                </p>
              </div>
              <Link
                to="/register"
                className="inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700 gap-1.5"
              >
                Sign up as Citizen <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Department Staff Role */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-xs font-semibold mb-3">
                  Role: Department Staff
                </span>
                <h4 className="text-lg font-bold text-slate-900 mb-2">Field Staff Console</h4>
                <p className="text-sm text-slate-600 mb-4">
                  View assigned tasks, navigate to complaint GPS coordinates, update work progress, upload before/after photos, and mark tasks resolved.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-semibold text-secondary-600 hover:text-secondary-700 gap-1.5"
              >
                Staff Portal Access <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Admin Role */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold mb-3">
                  Role: Municipal Admin
                </span>
                <h4 className="text-lg font-bold text-slate-900 mb-2">Municipal Command Hub</h4>
                <p className="text-sm text-slate-600 mb-4">
                  Oversee all civic complaints across city wards, assign complaints to departments, manage staff, review interactive maps, and analyze resolution performance.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-semibold text-purple-600 hover:text-purple-700 gap-1.5"
              >
                Admin Command Center <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-gradient-to-r from-primary-700 via-primary-600 to-secondary-600 text-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to make your neighborhood better?
          </h2>
          <p className="mt-4 text-lg text-primary-100 max-w-2xl mx-auto">
            Join thousands of active citizens building cleaner, safer, and well-maintained communities today.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-primary-700 font-bold hover:bg-slate-100 shadow-lg hover:-translate-y-0.5 transition-all duration-150"
            >
              Get Started for Free
            </Link>
            <Link
              to="/how-it-works"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary-800/40 border border-white/20 text-white font-semibold hover:bg-primary-800/60 transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

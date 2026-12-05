import React from 'react';
import { Building2, Target, Eye, ShieldCheck, CheckCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-widest">About CivicTracker</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            Pioneering Smart, Citizen-Centric Municipal Governance
          </h1>
          <p className="mt-4 text-slate-600">
            Bridging the communication gap between citizens and local government authorities through state-of-the-art geo-tracking and real-time accountability.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Our Mission</h3>
            <p className="text-slate-600 leading-relaxed text-sm">
              To provide every citizen with an effortless, transparent, and direct channel to report civic grievances, track repair progress with visual proof, and hold municipal departments accountable.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-secondary-100 text-secondary-600 flex items-center justify-center mb-4">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Our Vision</h3>
            <p className="text-slate-600 leading-relaxed text-sm">
              To foster cleaner, safer, resilient, and well-maintained smart cities where citizen participation and data-driven administrative workflows create world-class urban living standards.
            </p>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-6 text-center">Core Pillars of CivicTracker</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>Geographic Precision</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Precise OpenStreetMap GPS coordinates eliminate ambiguity in locating potholes, leaks, and broken lights.
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>End-to-End Audit Trail</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every status transition is logged with timestamp, user identity, remarks, and visual evidence.
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>Data-Driven Oversight</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Departmental performance metrics, response timelines, and citizen feedback scores guide municipal investments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

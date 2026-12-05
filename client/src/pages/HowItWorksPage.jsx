import React from 'react';
import { Camera, MapPin, CheckCircle2, ShieldCheck, Clock, ThumbsUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HowItWorksPage() {
  const steps = [
    {
      step: 1,
      title: 'Report with Photo & GPS Coordinates',
      desc: 'Use your smartphone or computer to capture an issue. You can upload up to 5 high-resolution photographs, specify the civic category, and pin the exact street position on an interactive map.',
      icon: Camera,
      tag: 'Step 1 - Citizen'
    },
    {
      step: 2,
      title: 'Municipal Verification & Department Routing',
      desc: 'The central municipal administrative cell reviews incoming submissions, screens out duplicates, tags urgency/priority (Low, Medium, High, Urgent), and routes the issue to the designated department.',
      icon: ShieldCheck,
      tag: 'Step 2 - Admin'
    },
    {
      step: 3,
      title: 'Field Team Deployment & On-Site Action',
      desc: 'Assigned field engineers receive the work order on their staff dashboard with navigation details. They inspect the site, update status to IN_PROGRESS, complete repairs, and capture photographic proof.',
      icon: Clock,
      tag: 'Step 3 - Department Staff'
    },
    {
      step: 4,
      title: 'Resolution Approval & Citizen Feedback',
      desc: 'The complaint status moves to RESOLVED. The citizen is notified immediately via email and portal notification, can inspect the resolution photos, and provide 1 to 5-star feedback and remarks.',
      icon: ThumbsUp,
      tag: 'Step 4 - Resolution'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-widest">Process Flow</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            How CivicTracker Works
          </h1>
          <p className="mt-4 text-slate-600">
            A transparent, closed-loop workflow ensuring no civic grievance is lost, ignored, or left unresolved.
          </p>
        </div>

        <div className="space-y-8">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-secondary-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Icon className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-semibold text-secondary-600 tracking-wide uppercase">
                    {item.tag}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-600/30 transition-all"
          >
            Start Reporting Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

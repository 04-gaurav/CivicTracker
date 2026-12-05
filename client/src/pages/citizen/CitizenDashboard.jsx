import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FileText,
  Clock,
  CheckCircle,
  MapPin,
  AlertCircle,
  TrendingUp,
  User,
  Phone,
  Mail,
  Home,
  ArrowRight,
  Loader2
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import StatusBadge from '../../components/StatusBadge';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCitizenData = async () => {
      try {
        setLoading(true);
        const res = await complaintService.getMyComplaints();
        if (res.success) {
          setComplaints(res.data);
        }
      } catch (err) {
        console.error('Error fetching citizen complaints:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCitizenData();
  }, []);

  // Compute live stats
  const totalSubmitted = complaints.length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED'
  ).length;
  const resolvedCount = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Welcome Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-secondary-500 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-primary-500/20">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'C'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-2.5 py-0.5 rounded-full">
                  Citizen Portal
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-semibold">
                  <CheckCircle className="w-3 h-3" /> Verified Citizen
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Welcome back, {user?.name || 'Citizen'}!
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Report local civic defects, track live repair progress, and inspect municipal resolution evidence.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/citizen/report"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-primary-600/30 transition-all hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              Report New Issue
            </Link>
            <Link
              to="/citizen/my-complaints"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-colors"
            >
              <FileText className="w-4 h-4" />
              My Complaints
            </Link>
          </div>
        </div>

        {/* Overview Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Submitted</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalSubmitted}</h3>
              <p className="text-xs text-slate-400 mt-1">All time complaints</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">In Progress</p>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{inProgressCount}</h3>
              <p className="text-xs text-slate-400 mt-1">Field engineers deployed</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Resolved</p>
              <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{resolvedCount}</h3>
              <p className="text-xs text-slate-400 mt-1">Successfully completed</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Citizen Status</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Active</h3>
              <p className="text-xs text-slate-400 mt-1">{user?.address || 'Municipal Ward'}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Profile Card & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Details */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
              <User className="w-4 h-4 text-primary-600" />
              Citizen Profile Information
            </h3>
            <div className="space-y-3.5 text-sm">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Full Name</span>
                <span className="font-semibold text-slate-800">{user?.name}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Registered Email</span>
                <span className="text-slate-800 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {user?.email}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Phone</span>
                <span className="text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {user?.phone || 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Residential Ward / Address</span>
                <span className="text-slate-800 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-slate-400" /> {user?.address || 'General Jurisdiction'}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Complaints */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Complaints</h3>
                <p className="text-xs text-slate-400">Live feed of your reported civic issues</p>
              </div>
              <Link
                to="/citizen/my-complaints"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View All ({complaints.length}) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Loading your grievances...</p>
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-xl">
                <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800 mb-1">No Complaints Submitted Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
                  Have you noticed a pothole, broken streetlight, or garbage pile? Report it now to alert your municipal ward office.
                </p>
                <Link
                  to="/citizen/report"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold rounded-xl shadow transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  Submit Your First Complaint
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {complaints.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded border border-primary-100">
                          {item.complaintId}
                        </span>
                        <StatusBadge status={item.status} />
                        <span className="text-xs text-slate-400">• {item.category}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {item.location?.address}
                      </p>
                    </div>

                    <Link
                      to={`/complaints/${item.complaintId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-center"
                    >
                      Track <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

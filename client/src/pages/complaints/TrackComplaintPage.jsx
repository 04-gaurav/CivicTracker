import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Building2,
  Calendar,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import StatusBadge from '../../components/StatusBadge';
import ComplaintMapView from '../../components/map/ComplaintMapView';
import { toast } from 'react-toastify';

export default function TrackComplaintPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [inputQuery, setInputQuery] = useState(initialId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const performSearch = async (idToSearch) => {
    if (!idToSearch.trim()) return;

    try {
      setLoading(true);
      setSearched(true);
      const res = await complaintService.trackComplaint(idToSearch.trim());
      if (res.success) {
        setComplaint(res.data);
      }
    } catch (err) {
      setComplaint(null);
      toast.error('No complaint found with this Tracking ID.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      performSearch(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputQuery.trim()) {
      setSearchParams({ id: inputQuery.trim() });
      performSearch(inputQuery.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Public Civic Ledger
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-2">
            Track Grievance Resolution
          </h1>
          <p className="mt-2 text-slate-600 text-sm">
            Enter your 9-digit Complaint ID (e.g. CIV-284910) to view real-time municipal inspection progress.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSubmit} className="mt-8 flex gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter Complaint ID (e.g. CIV-284910)"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
            >
              Track
            </button>
          </form>
        </div>

        {/* Content State */}
        {loading ? (
          <div className="py-16 text-center">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">Checking municipal database...</p>
          </div>
        ) : complaint ? (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6 animate-in fade-in duration-200">
            {/* Top row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-lg border border-primary-100">
                    {complaint.complaintId}
                  </span>
                  <StatusBadge status={complaint.status} size="lg" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-2">
                  {complaint.title}
                </h2>
              </div>

              <Link
                to={`/complaints/${complaint.complaintId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-primary-50 text-slate-700 hover:text-primary-700 text-xs font-semibold rounded-xl transition-colors"
              >
                Full Details Page <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Info Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5">Category</span>
                <span className="font-bold text-slate-800">{complaint.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5">Assigned Department</span>
                <span className="font-bold text-slate-800">
                  {complaint.department?.name || 'Pending Assignment'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5">Location</span>
                <span className="font-bold text-slate-800 truncate block">
                  {complaint.location?.address}
                </span>
              </div>
            </div>

            {/* Embedded Map if coordinates available */}
            {complaint.location?.latitude && complaint.location?.longitude && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary-600" />
                  Defect Location Pin
                </h3>
                <ComplaintMapView
                  latitude={complaint.location.latitude}
                  longitude={complaint.location.longitude}
                  title={complaint.title}
                  address={complaint.location.address}
                  complaintId={complaint.complaintId}
                  category={complaint.category}
                />
              </div>
            )}

            {/* Audit Trail Stepper */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Live Resolution Timeline
              </h3>
              <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {complaint.history?.map((step, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-primary-600 ring-4 ring-white" />
                    <div className="text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{step.newStatus}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(step.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-0.5">{step.remarks}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : searched ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">No Record Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Please verify the tracking ID on your complaint receipt (e.g. CIV-284910).
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 shadow-sm text-xs text-slate-500">
            💡 Tip: Try tracking demo complaint ID <strong>CIV-284910</strong> or <strong>CIV-918230</strong>.
          </div>
        )}
      </div>
    </div>
  );
}

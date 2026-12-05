import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Building2,
  User,
  Phone,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Share2,
  HardHat,
  Camera
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import StatusBadge from '../../components/StatusBadge';
import ComplaintMapView from '../../components/map/ComplaintMapView';
import { toast } from 'react-toastify';

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await complaintService.getComplaintById(id);
        if (res.success) {
          setComplaint(res.data);
        }
      } catch (err) {
        toast.error('Failed to load complaint details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Complaint link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-500">Loading complaint timeline...</p>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50 text-center px-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" />
        <h2 className="text-xl font-bold text-slate-900">Complaint Not Found</h2>
        <p className="text-xs text-slate-500 max-w-sm mt-1 mb-6">
          The requested tracking reference does not exist or may have been removed.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 bg-primary-600 text-white text-xs font-semibold rounded-xl hover:bg-primary-700"
        >
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation & Share */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-primary-600" />
            Share Tracking Link
          </button>
        </div>

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-primary-700 bg-primary-50 px-3 py-1 rounded-lg border border-primary-100">
                {complaint.complaintId}
              </span>
              <StatusBadge status={complaint.status} size="lg" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {complaint.category}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {complaint.title}
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              Lodged on {new Date(complaint.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
        </div>

        {/* Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Complaint Details & Evidence */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Grievance Description
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {complaint.description}
              </p>
            </div>

            {/* Photo Evidence Gallery */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-primary-600" />
                  Submitted Photographic Evidence ({complaint.images.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {complaint.images.map((img, idx) => (
                    <a
                      key={idx}
                      href={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl overflow-hidden border border-slate-200 aspect-video hover:opacity-90 transition-opacity block group relative"
                    >
                      <img
                        src={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                        alt={`Evidence ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Proof (If Resolved) */}
            {complaint.status === 'RESOLVED' && (
              <div className="bg-emerald-50/50 p-6 sm:p-8 rounded-2xl border border-emerald-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-base border-b border-emerald-200 pb-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Resolution Proof & Field Completion Report
                </div>
                {complaint.resolutionRemarks && (
                  <p className="text-sm text-emerald-900">
                    <strong>Field Remarks:</strong> {complaint.resolutionRemarks}
                  </p>
                )}
                {complaint.resolutionImages && complaint.resolutionImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {complaint.resolutionImages.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.startsWith('http') ? img : `http://localhost:5000${img}`}
                        alt="Resolution Proof"
                        className="rounded-xl border border-emerald-200 aspect-video object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Location & Jurisdiction */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-600" />
                Location & Municipal Jurisdiction
              </h3>
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <strong>Address:</strong> {complaint.location?.address}
                </p>
                {complaint.location?.landmark && (
                  <p>
                    <strong>Landmark:</strong> {complaint.location?.landmark}
                  </p>
                )}
                {complaint.location?.latitude && complaint.location?.longitude && (
                  <p className="text-xs text-slate-500 font-mono">
                    Coordinates: {complaint.location.latitude}, {complaint.location.longitude}
                  </p>
                )}
              </div>

              {/* Embedded GIS Map View */}
              {complaint.location?.latitude && complaint.location?.longitude && (
                <div className="pt-2">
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
            </div>
          </div>

          {/* Right Column: Timeline & Assignment */}
          <div className="space-y-6">
            {/* Department Assignment Box */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
                Assigned Municipal Unit
              </h3>

              {complaint.department ? (
                <div>
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                    <Building2 className="w-4 h-4 text-primary-600" />
                    <span>{complaint.department.name}</span>
                  </div>
                  {complaint.assignedTo ? (
                    <div className="mt-2 text-xs text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <HardHat className="w-3.5 h-3.5 text-secondary-600" />
                        <span>Field Officer: {complaint.assignedTo.name}</span>
                      </div>
                      {complaint.assignedTo.phone && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{complaint.assignedTo.phone}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-600 mt-1 italic">
                      Awaiting field officer assignment by department supervisor.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Not yet assigned to a department. Municipal admin review pending.
                </p>
              )}
            </div>

            {/* Complete Audit Stepper Timeline */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>Lifecycle Audit Trail</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
              </h3>

              {complaint.history && complaint.history.length > 0 ? (
                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {complaint.history.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Step Dot */}
                      <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-primary-600 ring-4 ring-white" />

                      <div className="text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 uppercase">
                            {step.newStatus}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(step.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="text-slate-600 text-[11px] leading-relaxed">
                          {step.remarks}
                        </p>

                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <span>Updated by: {step.updatedBy?.name || 'System'}</span>
                          <span className="capitalize">({step.updatedBy?.role || 'Admin'})</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">
                  No status transitions recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  HardHat,
  CheckCircle2,
  Clock,
  MapPin,
  AlertTriangle,
  ClipboardList,
  Camera,
  Layers,
  ArrowRight,
  Loader2,
  X,
  Upload,
  Calendar,
  Building2,
  Activity
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import StatusBadge from '../../components/StatusBadge';
import { toast } from 'react-toastify';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all'); // 'my' | 'all'

  // Status update modal
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [targetStatus, setTargetStatus] = useState('IN_PROGRESS');
  const [remarks, setRemarks] = useState('');
  const [resolutionFiles, setResolutionFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchStaffTasks = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints();
      if (res.success) {
        setComplaints(res.data);
      }
    } catch (err) {
      toast.error('Failed to load assigned work orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffTasks();
  }, []);

  // Filter complaints based on active tab
  const myAssignedComplaints = complaints.filter(
    (c) => (c.assignedTo?._id || c.assignedTo)?.toString() === user?._id?.toString()
  );

  const displayedComplaints = filterTab === 'my' ? myAssignedComplaints : complaints;

  const assignedCount = displayedComplaints.filter((c) => c.status === 'ASSIGNED').length;
  const inProgressCount = displayedComplaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const completedCount = displayedComplaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  const handleOpenUpdateModal = (task) => {
    setSelectedTask(task);
    setTargetStatus('IN_PROGRESS');
    setRemarks('');
    setResolutionFiles([]);
    setPreviews([]);
    setIsUpdateModalOpen(true);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setResolutionFiles(files);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!remarks.trim()) {
      toast.error('Please enter progress or resolution remarks.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('status', targetStatus);
      formData.append('remarks', remarks.trim());

      resolutionFiles.forEach((file) => {
        formData.append('resolutionImages', file);
      });

      await complaintService.updateStatus(selectedTask._id, formData);
      toast.success(`Task status updated to ${targetStatus}!`);
      setIsUpdateModalOpen(false);
      fetchStaffTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Staff Welcome Banner */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-secondary-600 to-teal-500 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-secondary-500/20">
              <HardHat className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-secondary-700 bg-secondary-100 px-2.5 py-0.5 rounded-full">
                  Department Field Officer
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {user?.department?.name || 'Department Engineering Unit'} • {user?.email}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {user?.name || 'Field Officer'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Inspect assigned grievances, arrive on site, update progress, and upload resolution proof.
              </p>
            </div>
          </div>
        </div>

        {/* Staff Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Assigned Tasks</p>
              <h3 className="text-2xl font-extrabold text-purple-600 mt-1">{assignedCount}</h3>
              <p className="text-xs text-slate-400 mt-1">Awaiting inspection</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ClipboardList className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">In Progress</p>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{inProgressCount}</h3>
              <p className="text-xs text-slate-400 mt-1">Active site operations</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Completed Tasks</p>
              <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{completedCount}</h3>
              <p className="text-xs text-slate-400 mt-1">Resolved & closed</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Assigned Complaints Feed */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-6 gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Work Orders</h3>
              <p className="text-xs text-slate-500">Live feed of civic issues dispatched to your department unit</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  filterTab === 'all'
                    ? 'bg-secondary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Department Pool ({complaints.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTab('my')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  filterTab === 'my'
                    ? 'bg-secondary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Assigned Specifically to Me ({myAssignedComplaints.length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="w-10 h-10 text-secondary-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-500">Retrieving department work orders...</p>
            </div>
          ) : displayedComplaints.length === 0 ? (
            <div className="text-center py-12 px-4 border-2 border-dashed border-slate-200 rounded-xl">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800 mb-1">
                {filterTab === 'my' ? 'No Work Orders Specifically Assigned to You' : 'No Active Tasks in Department Queue'}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {filterTab === 'my'
                  ? 'Switch to the "Department Pool" tab to view available department tasks and claim them.'
                  : 'Any work orders routed to your department by the Municipal Administrator will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedComplaints.map((item) => {
                const isAssignedToMe = (item.assignedTo?._id || item.assignedTo)?.toString() === user?._id?.toString();
                return (
                  <div
                    key={item._id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded border border-primary-100">
                          {item.complaintId}
                        </span>
                        <StatusBadge status={item.status} />
                        <span className="text-xs font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          {item.priority} Priority
                        </span>
                        <span className="text-xs text-slate-400">• {item.category}</span>
                        {isAssignedToMe ? (
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            ✓ Assigned to You
                          </span>
                        ) : item.assignedTo?.name ? (
                          <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            Assigned to: {item.assignedTo.name}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            Unassigned (Open to Claim)
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-bold text-slate-900">{item.title}</h4>

                      <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-primary-600" />
                          {item.location?.address}
                        </span>
                        {item.citizen && (
                          <span>Citizen: {item.citizen.name} ({item.citizen.phone})</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {['ASSIGNED', 'IN_PROGRESS', 'UNDER_REVIEW', 'PENDING'].includes(item.status) && (
                        <button
                          onClick={() => handleOpenUpdateModal(item)}
                          className="px-4 py-2 bg-secondary-600 hover:bg-secondary-700 text-white font-semibold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                        >
                          <Activity className="w-3.5 h-3.5" />
                          {isAssignedToMe ? 'Update Progress' : 'Claim & Update'}
                        </button>
                      )}

                      <Link
                        to={`/complaints/${item.complaintId}`}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors inline-flex items-center gap-1"
                      >
                        Details <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ---------------- FIELD PROGRESS UPDATE MODAL ---------------- */}
        {isUpdateModalOpen && selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsUpdateModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <HardHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Update Field Work Progress
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedTask.complaintId} • {selectedTask.title}
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Target Status *
                  </label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="IN_PROGRESS">IN_PROGRESS (Record or update work progress)</option>
                    <option value="RESOLVED">RESOLVED (Defect fully rectified)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Progress Remarks *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder={
                      targetStatus === 'RESOLVED'
                        ? 'Describe how the issue was fixed (e.g. Asphalting completed, new LED streetlight installed)...'
                        : 'Describe current on-site actions (e.g. Earthmover deployed, pipeline isolated)...'
                    }
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>

                {/* Optional/Recommended Completion Photos */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {targetStatus === 'RESOLVED'
                      ? 'Upload Work Completion Photos (Recommended)'
                      : 'Attach On-Site Photographs (Optional)'}
                  </label>
                  <div className="border border-dashed border-slate-300 p-4 rounded-xl text-center cursor-pointer relative bg-slate-50 hover:bg-slate-100 transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 font-medium">
                      Select before/after work photographs
                    </p>
                  </div>

                  {previews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {previews.map((src, idx) => (
                        <img
                          key={idx}
                          src={src}
                          alt="Proof"
                          className="w-full aspect-video object-cover rounded-lg border border-slate-200"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsUpdateModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-secondary-600 hover:bg-secondary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Confirm & Save Progress
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  Users,
  Building2,
  Calendar,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  X,
  UserCheck,
  UserPlus,
  Clock,
  Eye,
  Activity
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import departmentService from '../../services/departmentService';
import StatusBadge from '../../components/StatusBadge';
import { ALL_CIVIC_CATEGORIES } from './DepartmentsPage';
import { toast } from 'react-toastify';

const ALL_STATUSES = [
  'PENDING',
  'UNDER_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
];

const STATUS_LABELS = {
  PENDING: 'PENDING (Awaiting Review)',
  UNDER_REVIEW: 'UNDER_REVIEW (Verify authenticity)',
  ASSIGNED: 'ASSIGNED (Sent to department)',
  IN_PROGRESS: 'IN_PROGRESS (Field team deployed)',
  RESOLVED: 'RESOLVED (Defect rectified)',
  CLOSED: 'CLOSED (Completed & audited)',
  REJECTED: 'REJECTED (Invalid / Out of scope)',
};

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [allStaff, setAllStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Assignment Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [assignDeptId, setAssignDeptId] = useState('');
  const [assignStaffId, setAssignStaffId] = useState('');
  const [assignRemarks, setAssignRemarks] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Status Change / Reject Modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('IN_PROGRESS');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [compRes, deptRes, staffRes] = await Promise.all([
        complaintService.getComplaints(),
        departmentService.getDepartments(),
        departmentService.getAllStaff(),
      ]);

      if (compRes.success) setComplaints(compRes.data);
      if (deptRes.success) setDepartments(deptRes.data);
      if (staffRes.success) setAllStaff(staffRes.data);
    } catch (err) {
      toast.error('Failed to load complaints records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter complaints
  const filtered = complaints.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.complaintId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.citizen?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location?.address?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ? true : c.status === statusFilter;

    const matchesCategory =
      categoryFilter === 'ALL' ? true : c.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Open Assignment Dialog
  const handleOpenAssignModal = (complaint) => {
    setSelectedComplaint(complaint);
    setAssignDeptId(complaint.department?._id || '');
    setAssignStaffId(complaint.assignedTo?._id || '');
    setAssignRemarks('');
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignDeptId) {
      toast.error('Please choose a municipal department.');
      return;
    }

    try {
      setAssigning(true);
      await complaintService.assignComplaint(selectedComplaint._id, {
        departmentId: assignDeptId,
        staffId: assignStaffId || null,
        remarks: assignRemarks,
      });

      toast.success(`Complaint ${selectedComplaint.complaintId} assigned successfully.`);
      setIsAssignModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed.');
    } finally {
      setAssigning(false);
    }
  };

  // Open Status Dialog
  const handleOpenStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    const defaultNext =
      complaint.status === 'PENDING'
        ? 'UNDER_REVIEW'
        : complaint.status === 'UNDER_REVIEW'
          ? 'ASSIGNED'
          : complaint.status === 'ASSIGNED'
            ? 'IN_PROGRESS'
            : complaint.status === 'IN_PROGRESS'
              ? 'RESOLVED'
              : complaint.status === 'RESOLVED'
                ? 'CLOSED'
                : 'UNDER_REVIEW';
    setTargetStatus(defaultNext);
    setStatusRemarks('');
    setIsStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();

    try {
      setUpdatingStatus(true);
      const formData = new FormData();
      formData.append('status', targetStatus);
      formData.append('remarks', statusRemarks);

      await complaintService.updateStatus(selectedComplaint._id, formData);
      toast.success(`Complaint moved to ${targetStatus}.`);
      setIsStatusModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status transition failed.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Filter officers for selected department in assignment modal
  const departmentOfficers = allStaff.filter((st) => {
    if (!assignDeptId) return true;
    return st.department?._id?.toString() === assignDeptId.toString();
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Command Hub
          </Link>
          <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Municipal Triage
          </span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                All Civic Complaints
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Centralized triage desk: verify complaints, route to departments, and monitor work orders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/map"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs rounded-xl transition-colors shadow-sm"
            >
              <MapPin className="w-4 h-4" />
              GIS Map View
            </Link>
          </div>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, title, citizen name, category, or street address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="ALL">All Categories</option>
              {ALL_CIVIC_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Complaints Table */}
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">Loading municipal complaints records...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Complaints Match Filters</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Try adjusting your search terms or category/status filters.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-4">Complaint ID & Title</th>
                    <th className="px-6 py-4">Citizen</th>
                    <th className="px-6 py-4">Status & Priority</th>
                    <th className="px-6 py-4">Department / Staff</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Title & ID */}
                      <td className="px-6 py-4 max-w-xs">
                        <div className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 inline-block px-2 py-0.5 rounded border border-primary-100 mb-1">
                          {item.complaintId}
                        </div>
                        <div className="font-bold text-slate-900 truncate">{item.title}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span className="truncate">{item.location?.address}</span>
                        </div>
                      </td>

                      {/* Citizen */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{item.citizen?.name || 'Citizen'}</div>
                        <div className="text-[11px] text-slate-500">{item.citizen?.phone || item.citizen?.email}</div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 space-y-1">
                        <div>
                          <StatusBadge status={item.status} />
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase">
                          {item.priority} Priority • {item.category}
                        </div>
                      </td>

                      {/* Department / Staff */}
                      <td className="px-6 py-4">
                        {item.department ? (
                          <div>
                            <div className="font-bold text-slate-800 flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-primary-600" />
                              {item.department.name}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.assignedTo ? (
                                <span>Officer: {item.assignedTo.name}</span>
                              ) : (
                                <span className="text-amber-600 italic">No field officer assigned</span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenAssignModal(item)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                        >
                          Assign
                        </button>

                        <button
                          onClick={() => handleOpenStatusModal(item)}
                          disabled={(STATUS_TRANSITIONS[item.status] || []).length === 0}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          Status
                        </button>

                        <Link
                          to={`/complaints/${item.complaintId}`}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors inline-block"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------------- ASSIGNMENT MODAL ---------------- */}
        {isAssignModalOpen && selectedComplaint && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Route & Assign Complaint
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedComplaint.complaintId} • {selectedComplaint.title}
                  </p>
                </div>
              </div>

              <form onSubmit={handleAssignSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Municipal Department *
                  </label>
                  <select
                    required
                    value={assignDeptId}
                    onChange={(e) => {
                      setAssignDeptId(e.target.value);
                      setAssignStaffId('');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="">-- Choose responsible department --</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.staffCount || 0} officers)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Specific Field Officer *
                  </label>
                  <select
                    required
                    value={assignStaffId}
                    onChange={(e) => setAssignStaffId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="">-- Choose an officer in this department --</option>
                    {departmentOfficers.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.name} ({st.phone || st.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Administrative Remarks / Instructions
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. High priority road hazard. Inspect defect within 24 hours."
                    value={assignRemarks}
                    onChange={(e) => setAssignRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={assigning}
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {assigning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Confirm Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------- STATUS UPDATE MODAL ---------------- */}
        {isStatusModalOpen && selectedComplaint && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
              <button
                onClick={() => setIsStatusModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Update Complaint Status
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Current: {selectedComplaint.status}
                  </p>
                </div>
              </div>

              <form onSubmit={handleStatusSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target State Machine Status *
                  </label>
                  <select
                    required
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    {ALL_STATUSES.map((status) => (
                      <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Audit Remarks *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide detailed justification or reasons for this status change..."
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsStatusModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {updatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Update Status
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

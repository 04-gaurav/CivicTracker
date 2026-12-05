import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  Users,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  MapPin,
  Settings,
  ArrowRight,
  FileText,
  Activity,
  Layers,
  Search,
  Filter,
  X,
  UserCheck,
  Loader2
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

export default function AdminDashboard() {
  const { user } = useAuth();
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

  // Status Change Modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('UNDER_REVIEW');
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
      console.error('Failed to load admin stats:', err);
      toast.error('Failed to load dashboard records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pendingCount = complaints.filter((c) => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length;
  const assignedCount = complaints.filter((c) => c.status === 'ASSIGNED').length;
  const inProgressCount = complaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const resolvedCount = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
  const rejectedCount = complaints.filter((c) => c.status === 'REJECTED').length;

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
      toast.success(`Complaint status moved to ${targetStatus}.`);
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
        {/* Admin Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-purple-500/20">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  Central Municipal Console
                </span>
                <span className="text-xs text-slate-500 font-medium">Full Administrative Privileges</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {user?.name || 'Municipal Administrator'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Monitor complaints citywide, assign tasks to departments, manage staff, and inspect analytics.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/map"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-sm rounded-xl transition-colors shadow-sm"
            >
              <MapPin className="w-4 h-4" />
              GIS Map View
            </Link>
            <Link
              to="/admin/departments"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-sm rounded-xl transition-colors shadow-sm"
            >
              <Building2 className="w-4 h-4" />
              Manage Departments
            </Link>
          </div>
        </div>

        {/* 5-Key Live Status Cards (Clickable to Filter) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'ALL'
                ? 'bg-purple-600 text-white border-purple-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'ALL' ? 'text-purple-100' : 'text-slate-500'}`}>
              All Complaints
            </p>
            <h3 className="text-2xl font-extrabold mt-1">{complaints.length}</h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'ALL' ? 'text-purple-200' : 'text-slate-400'}`}>
              Total citywide
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('PENDING')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'PENDING'
                ? 'bg-amber-600 text-white border-amber-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'PENDING' ? 'text-amber-100' : 'text-slate-500'}`}>
              Pending Review
            </p>
            <h3 className={`text-2xl font-extrabold mt-1 ${statusFilter === 'PENDING' ? 'text-white' : 'text-amber-600'}`}>
              {pendingCount}
            </h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'PENDING' ? 'text-amber-200' : 'text-slate-400'}`}>
              Awaiting triage
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('ASSIGNED')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'ASSIGNED'
                ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'ASSIGNED' ? 'text-blue-100' : 'text-slate-500'}`}>
              Assigned
            </p>
            <h3 className={`text-2xl font-extrabold mt-1 ${statusFilter === 'ASSIGNED' ? 'text-white' : 'text-blue-600'}`}>
              {assignedCount}
            </h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'ASSIGNED' ? 'text-blue-200' : 'text-slate-400'}`}>
              Dispatched to depts
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('IN_PROGRESS')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'IN_PROGRESS'
                ? 'bg-teal-600 text-white border-teal-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'IN_PROGRESS' ? 'text-teal-100' : 'text-slate-500'}`}>
              In Progress
            </p>
            <h3 className={`text-2xl font-extrabold mt-1 ${statusFilter === 'IN_PROGRESS' ? 'text-white' : 'text-teal-600'}`}>
              {inProgressCount}
            </h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'IN_PROGRESS' ? 'text-teal-200' : 'text-slate-400'}`}>
              On-site operations
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('RESOLVED')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'RESOLVED'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'RESOLVED' ? 'text-emerald-100' : 'text-slate-500'}`}>
              Resolved
            </p>
            <h3 className={`text-2xl font-extrabold mt-1 ${statusFilter === 'RESOLVED' ? 'text-white' : 'text-emerald-600'}`}>
              {resolvedCount}
            </h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'RESOLVED' ? 'text-emerald-200' : 'text-slate-400'}`}>
              Work completed
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('REJECTED')}
            className={`rounded-2xl p-4 border text-left transition-all ${
              statusFilter === 'REJECTED'
                ? 'bg-rose-600 text-white border-rose-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-900 border-slate-200 hover:shadow-sm'
            }`}
          >
            <p className={`text-[11px] font-bold uppercase ${statusFilter === 'REJECTED' ? 'text-rose-100' : 'text-slate-500'}`}>
              Rejected
            </p>
            <h3 className={`text-2xl font-extrabold mt-1 ${statusFilter === 'REJECTED' ? 'text-white' : 'text-rose-600'}`}>
              {rejectedCount}
            </h3>
            <p className={`text-[10px] mt-1 ${statusFilter === 'REJECTED' ? 'text-rose-200' : 'text-slate-400'}`}>
              Invalid / spam
            </p>
          </button>
        </div>

        {/* ---------------- COMPLAINTS MANAGEMENT SECTION ---------------- */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-100 mb-6 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-600" />
                <h2 className="text-xl font-bold text-slate-900">
                  Complaints Management Desk
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Review grievances, route to municipal departments, assign field officers, and update statuses.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-100">
                {filtered.length} of {complaints.length} Shown
              </span>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3 mb-6">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by ID, title, citizen, category, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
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
                <option value="CLOSED">Closed</option>
                <option value="REJECTED">Rejected</option>
              </select>

              {(searchQuery || statusFilter !== 'ALL' || categoryFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setCategoryFilter('ALL');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Complaints Table */}
          {loading ? (
            <div className="py-20 text-center">
              <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-500">Loading municipal complaints records...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Complaints Match Selection</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Try selecting "All Complaints" or resetting the search filters.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="px-5 py-3.5">Complaint ID & Title</th>
                      <th className="px-5 py-3.5">Citizen</th>
                      <th className="px-5 py-3.5">Status & Category</th>
                      <th className="px-5 py-3.5">Department / Staff</th>
                      <th className="px-5 py-3.5 text-right">Administrative Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Title & ID */}
                        <td className="px-5 py-4 max-w-xs">
                          <div className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 inline-block px-2 py-0.5 rounded border border-primary-100 mb-1">
                            {item.complaintId}
                          </div>
                          <div className="font-bold text-slate-900 truncate">{item.title}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{item.location?.address}</span>
                          </div>
                        </td>

                        {/* Citizen */}
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{item.citizen?.name || 'Citizen'}</div>
                          <div className="text-[11px] text-slate-500">{item.citizen?.phone || item.citizen?.email}</div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 space-y-1">
                          <div>
                            <StatusBadge status={item.status} />
                          </div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase">
                            {item.priority} • {item.category}
                          </div>
                        </td>

                        {/* Department / Staff */}
                        <td className="px-5 py-4">
                          {item.department ? (
                            <div>
                              <div className="font-bold text-slate-800 flex items-center gap-1">
                                <Building2 className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                                {item.department.name}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {item.assignedTo?.name ? (
                                  <span className="text-emerald-700 font-medium">
                                    Officer: {item.assignedTo.name}
                                  </span>
                                ) : (
                                  <span className="text-amber-600 italic">No specific officer assigned</span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                              Unrouted
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenAssignModal(item)}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] rounded-lg transition-colors inline-flex items-center gap-1"
                              title="Route to department and assign staff officer"
                            >
                              <UserCheck className="w-3 h-3" />
                              Assign
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenStatusModal(item)}
                              className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] rounded-lg transition-colors inline-flex items-center gap-1"
                              title="Update complaint status"
                            >
                              <Activity className="w-3 h-3" />
                              Status
                            </button>

                            <Link
                              to={`/complaints/${item.complaintId}`}
                              className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-[11px] rounded-lg transition-colors inline-flex items-center"
                              title="View full audit trail"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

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
                  <UserCheck className="w-5 h-5" />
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
                    Select Target Municipal Department *
                  </label>
                  <select
                    required
                    value={assignDeptId}
                    onChange={(e) => {
                      setAssignDeptId(e.target.value);
                      setAssignStaffId('');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="">-- Choose Department --</option>
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name} ({dept.staffCount || dept.staffMembers?.length || 0} officers)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Specific Field Staff Officer (Optional)
                  </label>
                  <select
                    value={assignStaffId}
                    onChange={(e) => setAssignStaffId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="">-- Department Pool (Unassigned) --</option>
                    {departmentOfficers.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.name} ({st.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dispatch Instructions / Remarks
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide specific directions or priority instructions for the field unit..."
                    value={assignRemarks}
                    onChange={(e) => setAssignRemarks(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-primary-500 focus:outline-none"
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
                    className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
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
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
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
                    className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {updatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Confirm Status Change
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

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Plus,
  Search,
  Filter,
  Users,
  Layers,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  X,
  UserCheck,
  UserPlus,
  Phone,
  Mail,
  ArrowLeft
} from 'lucide-react';
import departmentService from '../../services/departmentService';
import { toast } from 'react-toastify';

export const ALL_CIVIC_CATEGORIES = [
  'Road Damage / Potholes',
  'Garbage Collection',
  'Water Supply',
  'Streetlight Issues',
  'Drainage Problems',
  'Sewerage Problems',
  'Public Property Damage',
  'Electricity Issues',
  'Other Civic Issues',
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [allStaff, setAllStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryHandled: [],
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Staff Management Modal State
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [selectedDeptForStaff, setSelectedDeptForStaff] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [staffSubmitting, setStaffSubmitting] = useState(false);

  // Load Data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [deptRes, staffRes] = await Promise.all([
        departmentService.getDepartments(),
        departmentService.getAllStaff(),
      ]);
      if (deptRes.success) setDepartments(deptRes.data);
      if (staffRes.success) setAllStaff(staffRes.data);
    } catch (err) {
      toast.error('Failed to load municipal departments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter departments based on search and status
  const filteredDepartments = departments.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.categoryHandled.some((cat) => cat.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'active'
        ? d.isActive
        : !d.isActive;

    return matchesSearch && matchesStatus;
  });

  // Calculate Overview Stats
  const totalDepartments = departments.length;
  const activeDepartments = departments.filter((d) => d.isActive).length;
  const totalAssignedStaff = departments.reduce((acc, d) => acc + (d.staffCount || 0), 0);
  const coveredCategories = Array.from(
    new Set(departments.flatMap((d) => d.categoryHandled || []))
  ).length;

  // Form Handlers
  const handleOpenCreateModal = () => {
    setEditingDept(null);
    setFormData({ name: '', description: '', categoryHandled: [] });
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description,
      categoryHandled: dept.categoryHandled || [],
    });
    setIsFormModalOpen(true);
  };

  const handleCategoryToggle = (category) => {
    setFormData((prev) => {
      const exists = prev.categoryHandled.includes(category);
      if (exists) {
        return {
          ...prev,
          categoryHandled: prev.categoryHandled.filter((c) => c !== category),
        };
      } else {
        return {
          ...prev,
          categoryHandled: [...prev.categoryHandled, category],
        };
      }
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Department name is required');
      return;
    }

    try {
      setFormSubmitting(true);
      if (editingDept) {
        const res = await departmentService.updateDepartment(editingDept._id, formData);
        toast.success(`Updated '${res.data.name}' successfully.`);
      } else {
        const res = await departmentService.createDepartment(formData);
        toast.success(`Department '${res.data.name}' created successfully.`);
      }
      setIsFormModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleActive = async (dept) => {
    const action = dept.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} ${dept.name}?`)) return;

    try {
      await departmentService.updateDepartment(dept._id, { isActive: !dept.isActive });
      toast.success(`Department ${dept.isActive ? 'deactivated' : 'activated'}.`);
      fetchData();
    } catch (err) {
      toast.error('Failed to change status.');
    }
  };

  // Staff Modal Handlers
  const handleOpenStaffModal = (dept) => {
    setSelectedDeptForStaff(dept);
    setSelectedStaffId('');
    setIsStaffModalOpen(true);
  };

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) {
      toast.error('Please select an officer from the list');
      return;
    }

    try {
      setStaffSubmitting(true);
      await departmentService.assignStaff(selectedDeptForStaff._id, selectedStaffId);
      toast.success('Officer assigned to department.');
      setSelectedStaffId('');
      // Refresh modal dept data & full list
      const updated = await departmentService.getDepartmentById(selectedDeptForStaff._id);
      setSelectedDeptForStaff(updated.data);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign officer.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleRemoveStaff = async (staffId) => {
    if (!window.confirm('Remove this officer from this department?')) return;

    try {
      await departmentService.removeStaff(selectedDeptForStaff._id, staffId);
      toast.success('Officer removed from department.');
      const updated = await departmentService.getDepartmentById(selectedDeptForStaff._id);
      setSelectedDeptForStaff(updated.data);
      fetchData();
    } catch (err) {
      toast.error('Failed to remove officer.');
    }
  };

  // Filter available staff officers not yet assigned to the selected department
  const availableOfficersForDept = allStaff.filter((st) => {
    if (!selectedDeptForStaff) return true;
    const currentMemberIds = selectedDeptForStaff.staffMembers.map((m) =>
      typeof m === 'string' ? m : m._id
    );
    return !currentMemberIds.includes(st._id);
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
            Back to Admin Command Hub
          </Link>
          <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Municipal Operations
          </span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Manage Departments
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Configure municipal operational units, define handled civic categories, and deploy field staff.
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-primary-600/30 transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            Add New Department
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Units</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalDepartments}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Configured departments</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active Units</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{activeDepartments}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Receiving complaints</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Field Staff</p>
            <h3 className="text-2xl font-extrabold text-blue-600 mt-1">{totalAssignedStaff}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Officers deployed</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Categories Covered</p>
            <h3 className="text-2xl font-extrabold text-purple-600 mt-1">{coveredCategories}/9</h3>
            <p className="text-[11px] text-slate-400 mt-1">Civic domains mapped</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by department name, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>

        {/* Department Grid */}
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">Loading municipal departments...</p>
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Departments Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
              {searchQuery
                ? 'No departments match your search keywords. Try adjusting your query.'
                : 'No departments have been initialized yet.'}
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-xs font-semibold rounded-xl hover:bg-primary-700"
            >
              <Plus className="w-4 h-4" /> Create Department
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDepartments.map((dept) => (
              <div
                key={dept._id}
                className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between p-6 shadow-sm hover:shadow-md ${
                  dept.isActive ? 'border-slate-200' : 'border-slate-200 bg-slate-50/60 opacity-80'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {dept.name}
                      </h3>
                    </div>
                    {dept.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase shrink-0">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase shrink-0">
                        <XCircle className="w-3 h-3" /> Inactive
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {dept.description || 'No description provided.'}
                  </p>

                  {/* Handled Categories */}
                  <div className="mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                      Handled Categories:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dept.categoryHandled && dept.categoryHandled.length > 0 ? (
                        dept.categoryHandled.map((cat, idx) => (
                          <span
                            key={idx}
                            className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                          >
                            {cat}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-amber-600 font-medium italic">
                          No categories mapped yet
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer & Actions */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <Users className="w-4 h-4 text-primary-600" />
                      <span>{dept.staffCount || 0} Field Officer(s)</span>
                    </div>

                    <button
                      onClick={() => handleOpenStaffModal(dept)}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      Manage Staff
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleOpenEditModal(dept)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Details
                    </button>

                    <button
                      onClick={() => handleToggleActive(dept)}
                      title={dept.isActive ? 'Deactivate Department' : 'Activate Department'}
                      className={`p-2 rounded-xl text-xs font-semibold transition-colors ${
                        dept.isActive
                          ? 'text-rose-600 hover:bg-rose-50'
                          : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {dept.isActive ? <Trash2 className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---------------- CREATE / EDIT MODAL ---------------- */}
        {isFormModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {editingDept ? 'Edit Municipal Department' : 'Create New Department'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Define operational scope and handled complaint categories
                  </p>
                </div>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Health & Vector Control Cell"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description & Mandate
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detailed responsibilities, jurisdiction, and maintenance scope..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Civic Categories Handled:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-48 overflow-y-auto">
                    {ALL_CIVIC_CATEGORIES.map((cat) => {
                      const selected = formData.categoryHandled.includes(cat);
                      return (
                        <label
                          key={cat}
                          onClick={() => handleCategoryToggle(cat)}
                          className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer select-none transition-colors ${
                            selected
                              ? 'bg-purple-100 text-purple-900 font-semibold'
                              : 'bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            readOnly
                            className="rounded text-purple-600 focus:ring-purple-500 pointer-events-none"
                          />
                          <span className="truncate">{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsFormModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 disabled:opacity-60"
                  >
                    {formSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingDept ? 'Save Changes' : 'Create Department'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------- MANAGE STAFF MODAL ---------------- */}
        {isStaffModalOpen && selectedDeptForStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsStaffModalOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Field Staff Roster
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedDeptForStaff.name} ({selectedDeptForStaff.staffMembers.length} active officers)
                  </p>
                </div>
              </div>

              {/* Add New Staff Dropdown */}
              <form onSubmit={handleAssignStaff} className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deploy Available Officer to this Department
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">-- Select an unassigned or transferable officer --</option>
                    {availableOfficersForDept.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.name} ({st.email}) {st.department ? `[Currently: ${st.department.name}]` : '[Unassigned]'}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    disabled={staffSubmitting || !selectedStaffId}
                    className="px-4 py-2 bg-secondary-600 hover:bg-secondary-700 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 disabled:opacity-60 shrink-0"
                  >
                    {staffSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                    Deploy
                  </button>
                </div>
              </form>

              {/* Current Roster List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Currently Assigned Field Engineers
                </h4>

                {selectedDeptForStaff.staffMembers.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    No field officers currently deployed to this department.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedDeptForStaff.staffMembers.map((member) => (
                      <div
                        key={member._id}
                        className="p-3.5 bg-white flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-secondary-600 to-teal-500 text-white text-xs font-bold flex items-center justify-center">
                            {member.name ? member.name.charAt(0).toUpperCase() : 'S'}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{member.name}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2">
                              <span>{member.email}</span>
                              {member.phone && <span>• {member.phone}</span>}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveStaff(member._id)}
                          className="text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  Close Roster
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

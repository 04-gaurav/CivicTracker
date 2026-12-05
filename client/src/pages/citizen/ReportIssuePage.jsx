import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Camera,
  MapPin,
  AlertTriangle,
  Upload,
  X,
  Loader2,
  Navigation,
  ArrowLeft,
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { ALL_CIVIC_CATEGORIES } from '../admin/DepartmentsPage';
import complaintService from '../../services/complaintService';
import MapLocationPicker from '../../components/map/MapLocationPicker';
import { toast } from 'react-toastify';

export default function ReportIssuePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: ALL_CIVIC_CATEGORIES[0],
    priority: 'MEDIUM',
    address: '',
    landmark: '',
    latitude: 28.6139,
    longitude: 77.2090,
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // File selection & preview generator
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (selectedFiles.length + files.length > 5) {
      toast.error('You can upload a maximum of 5 images per complaint.');
      return;
    }

    const newFiles = [...selectedFiles, ...files];
    setSelectedFiles(newFiles);

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const handleRemoveImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Callback from MapLocationPicker
  const handleMapLocationChange = ({ latitude, longitude, address, landmark }) => {
    setFormData((prev) => ({
      ...prev,
      latitude,
      longitude,
      address: address || prev.address,
      landmark: landmark || prev.landmark,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim() || !formData.address.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }

    try {
      setSubmitting(true);

      const submissionData = new FormData();
      submissionData.append('title', formData.title.trim());
      submissionData.append('description', formData.description.trim());
      submissionData.append('category', formData.category);
      submissionData.append('priority', formData.priority);

      const locationObj = {
        address: formData.address.trim(),
        landmark: formData.landmark.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
      };
      submissionData.append('location', JSON.stringify(locationObj));
      submissionData.append('address', formData.address.trim());
      submissionData.append('landmark', formData.landmark.trim());
      submissionData.append('latitude', formData.latitude);
      submissionData.append('longitude', formData.longitude);
      submissionData.append('location[address]', formData.address.trim());
      submissionData.append('location[landmark]', formData.landmark.trim());

      // Append image files
      selectedFiles.forEach((file) => {
        submissionData.append('images', file);
      });

      const response = await complaintService.createComplaint(submissionData);
      toast.success(`Complaint ${response.data.complaintId} lodged successfully!`);
      navigate('/citizen/my-complaints');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/citizen"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Citizen Dashboard
          </Link>
          <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Issue Reporting
          </span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-secondary-500 text-white flex items-center justify-center shadow-md shadow-primary-500/20">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Report a Civic Grievance
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pinpoint the defect on our interactive OpenStreetMap and attach photos for municipal triage.
              </p>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Complaint Details */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              1. Issue Classification & Details
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Broken water pipeline leaking on crossroad"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Civic Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {ALL_CIVIC_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Urgency / Priority Level
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="LOW">Low (Cosmetic / Routine)</option>
                  <option value="MEDIUM">Medium (General public defect)</option>
                  <option value="HIGH">High (Traffic block / Safety concern)</option>
                  <option value="URGENT">Urgent (Immediate hazard / Risk to life)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Describe how severe the problem is, how long it has been occurring, and any immediate hazards..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Section 2: Interactive OpenStreetMap Location Picker (Phase 5 Live) */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-600" />
              2. Interactive Map Location Picker
            </h3>

            {/* Embedded Leaflet Map */}
            <MapLocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onLocationChange={handleMapLocationChange}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street Address / Area * (Auto-filled by map)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5th Main Road, Sector 4, Ward 14"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Prominent Landmark
                </label>
                <input
                  type="text"
                  placeholder="e.g. Opposite City Hospital Gate"
                  value={formData.landmark}
                  onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Photographic Evidence */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary-600" />
              3. Upload Photo Evidence (Up to 5 images)
            </h3>

            <div className="border-2 border-dashed border-slate-300 hover:border-primary-500 rounded-2xl p-6 text-center cursor-pointer transition-colors relative">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                disabled={selectedFiles.length >= 5}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-not-allowed"
              />
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">
                Click to browse or drag and drop photos here
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                PNG, JPG, JPEG up to 5MB each (Max 5 photos)
              </p>
            </div>

            {/* Thumbnail Previews */}
            {previews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                {previews.map((src, index) => (
                  <div key={index} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-900/70 text-white hover:bg-rose-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submission Bar */}
          <div className="flex items-center justify-end gap-4 pt-2">
            <Link
              to="/citizen"
              className="px-6 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold shadow-lg shadow-primary-600/30 transition-all hover:-translate-y-0.5 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Lodging Complaint...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Submit Grievance
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

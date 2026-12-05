import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import {
  MapPin,
  Filter,
  Layers,
  ArrowLeft,
  Loader2,
  Building2,
  Calendar,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import complaintService from '../../services/complaintService';
import { ALL_CIVIC_CATEGORIES } from './DepartmentsPage';
import { toast } from 'react-toastify';

export default function AdminMapViewPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  // Category Color Palette
  const getCategoryColor = (category) => {
    switch (category) {
      case 'Road Damage / Potholes':
        return '#ea580c'; // Orange-600
      case 'Garbage Collection':
        return '#059669'; // Emerald-600
      case 'Water Supply':
        return '#2563eb'; // Blue-600
      case 'Streetlight Issues':
        return '#ca8a04'; // Yellow-600
      case 'Drainage Problems':
      case 'Sewerage Problems':
        return '#7c3aed'; // Purple-600
      case 'Electricity Issues':
        return '#dc2626'; // Red-600
      default:
        return '#0d9488'; // Teal-600
    }
  };

  const createPinIcon = (category, status) => {
    const color = getCategoryColor(category);
    const isResolved = status === 'RESOLVED' || status === 'CLOSED';

    return L.divIcon({
      className: 'admin-marker-pin',
      html: `
        <div style="
          width: 32px;
          height: 32px;
          background: ${color};
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 2.5px solid #ffffff;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: ${isResolved ? '0.7' : '1'};
        ">
          <div style="
            width: 8px;
            height: 8px;
            background: #ffffff;
            border-radius: 50%;
            transform: rotate(45deg);
          "></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
  };

  // Fetch Complaints
  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints();
      if (res.success) {
        setComplaints(res.data);
      }
    } catch (err) {
      toast.error('Failed to load map complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [28.6139, 77.2090], // Default Municipal City Center
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers when complaints or filters change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    const filtered = complaints.filter((c) => {
      const matchCat = categoryFilter === 'ALL' ? true : c.category === categoryFilter;
      const matchStat = statusFilter === 'ALL' ? true : c.status === statusFilter;
      const hasCoords = c.location && c.location.latitude && c.location.longitude;
      return matchCat && matchStat && hasCoords;
    });

    const bounds = [];

    filtered.forEach((c) => {
      const lat = Number(c.location.latitude);
      const lon = Number(c.location.longitude);
      bounds.push([lat, lon]);

      const marker = L.marker([lat, lon], {
        icon: createPinIcon(c.category, c.status),
      });

      const popupContent = `
        <div style="font-family: inherit; font-size: 12px; width: 220px; line-height: 1.4;">
          <div style="font-size: 10px; font-weight: bold; color: #2563eb; margin-bottom: 2px;">
            ${c.complaintId} • ${c.category}
          </div>
          <div style="font-weight: bold; color: #0f172a; font-size: 13px; margin-bottom: 4px;">
            ${c.title}
          </div>
          <div style="color: #64748b; font-size: 11px; margin-bottom: 6px;">
            📍 ${c.location.address}
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 6px; border-top: 1px solid #e2e8f0;">
            <span style="font-weight: bold; font-size: 10px; text-transform: uppercase; color: #475569;">
              ${c.status}
            </span>
            <a href="/complaints/${c.complaintId}" style="color: #2563eb; font-weight: bold; text-decoration: none; font-size: 11px;">
              View Details →
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersLayerRef.current.addLayer(marker);
    });

    if (bounds.length > 0 && mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [complaints, categoryFilter, statusFilter]);

  const displayedCount = complaints.filter((c) => {
    const matchCat = categoryFilter === 'ALL' ? true : c.category === categoryFilter;
    const matchStat = statusFilter === 'ALL' ? true : c.status === statusFilter;
    return matchCat && matchStat;
  }).length;

  return (
    <div className="min-h-screen bg-slate-50 py-6 flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col">
        {/* Breadcrumb & Navigation */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Command Hub
          </Link>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Citywide GIS Engine
          </span>
        </div>

        {/* Top Controls Card */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Interactive Municipal GIS Map
              </h1>
              <p className="text-xs text-slate-500">
                Visualizing {displayedCount} defect locations tagged across municipal wards
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>

            <button
              onClick={loadComplaints}
              title="Refresh Map"
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div className="relative w-full flex-1 min-h-[550px] rounded-2xl overflow-hidden border border-slate-200 shadow-md">
          <div ref={mapContainerRef} className="w-full h-full z-10" />

          {/* Floating Category Legend */}
          <div className="absolute bottom-4 left-4 z-20 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-lg border border-slate-200 text-xs space-y-2 hidden sm:block max-w-xs">
            <span className="font-bold text-slate-900 block pb-1 border-b border-slate-100 uppercase tracking-wider text-[10px]">
              Civic Category Legend
            </span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-slate-700">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block" />
                Roads / Potholes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                Garbage Dumps
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                Water Supply
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-600 inline-block" />
                Streetlights
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" />
                Drainage / Sewer
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                Electricity Hazard
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

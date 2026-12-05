import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, Navigation } from 'lucide-react';

export default function ComplaintMapView({
  latitude,
  longitude,
  title,
  address,
  complaintId,
  category,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const lat = Number(latitude) || 28.6139;
  const lon = Number(longitude) || 77.2090;

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lon],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false, // Don't hijack page scroll
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Custom Icon
    const pinIcon = L.divIcon({
      className: 'custom-pin',
      html: `
        <div style="
          width: 36px;
          height: 36px;
          background: #dc2626;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: 10px;
            height: 10px;
            background: #ffffff;
            border-radius: 50%;
            transform: rotate(45deg);
          "></div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    const marker = L.marker([lat, lon], { icon: pinIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family: inherit; font-size: 12px; line-height: 1.4;">
        <strong style="color: #2563eb;">${complaintId || 'Civic Defect'}</strong><br/>
        <b>${title || ''}</b><br/>
        <span style="color: #64748b;">${address || ''}</span>
      </div>
    `).openPopup();

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [lat, lon]);

  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;

  return (
    <div className="space-y-3">
      <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-10" />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono">
          GPS: {lat.toFixed(5)}, {lon.toFixed(5)}
        </span>
        <a
          href={navUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Open in GPS Navigation</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>
      </div>
    </div>
  );
}

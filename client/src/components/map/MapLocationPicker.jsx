import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, Loader2 } from 'lucide-react';

export default function MapLocationPicker({
  latitude = 28.6139,
  longitude = 77.2090,
  onLocationChange,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  // Custom SVG Pin Icon
  const createCustomIcon = () => {
    return L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, #2563eb, #0d9488);
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: 12px;
            height: 12px;
            background: #ffffff;
            border-radius: 50%;
            transform: rotate(45deg);
          "></div>
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -38],
    });
  };

  // Reverse Geocode using OpenStreetMap Nominatim
  const reverseGeocode = async (lat, lon) => {
    try {
      setGeocoding(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
      );
      if (response.ok) {
        const data = await response.json();
        const address = data.display_name || `Area near ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
        const landmark = data.address?.neighbourhood || data.address?.suburb || data.address?.road || '';
        if (onLocationChange) {
          onLocationChange({
            latitude: Number(lat.toFixed(6)),
            longitude: Number(lon.toFixed(6)),
            address,
            landmark,
          });
        }
      } else {
        if (onLocationChange) {
          onLocationChange({
            latitude: Number(lat.toFixed(6)),
            longitude: Number(lon.toFixed(6)),
            address: `Municipal Sector Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
            landmark: '',
          });
        }
      }
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
      if (onLocationChange) {
        onLocationChange({
          latitude: Number(lat.toFixed(6)),
          longitude: Number(lon.toFixed(6)),
          address: `Municipal Sector Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
          landmark: '',
        });
      }
    } finally {
      setGeocoding(false);
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // Prevent re-initialization

    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 14,
      zoomControl: true,
    });

    // Add OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Add Draggable Marker
    const marker = L.marker([latitude, longitude], {
      icon: createCustomIcon(),
      draggable: true,
    }).addTo(map);

    marker.bindPopup('<b>Defect Location</b><br>Drag to fine-tune exact spot.').openPopup();

    // Trigger initial reverse geocode so address is pre-filled on load
    reverseGeocode(latitude, longitude);

    // Marker drag event
    marker.on('dragend', (e) => {
      const { lat, lng } = e.target.getLatLng();
      reverseGeocode(lat, lng);
    });

    // Map click event: Move marker to clicked spot
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      reverseGeocode(lat, lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Sync external coordinate changes if marker exists
  useEffect(() => {
    if (markerRef.current && mapInstanceRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (
        Math.abs(currentPos.lat - latitude) > 0.0001 ||
        Math.abs(currentPos.lng - longitude) > 0.0001
      ) {
        markerRef.current.setLatLng([latitude, longitude]);
        mapInstanceRef.current.panTo([latitude, longitude]);
      }
    }
  }, [latitude, longitude]);

  // Handle Current Location Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) return;

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([lat, lon], 16);
          markerRef.current.setLatLng([lat, lon]);
          reverseGeocode(lat, lon);
        }
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        console.warn('Geolocation failed:', err.message);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-primary-600" />
          Click on map or drag pin to select exact civic location
        </span>
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors disabled:opacity-60"
        >
          {locating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )}
          <span>Locate Me</span>
        </button>
      </div>

      {/* Map Container */}
      <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-slate-300 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {geocoding && (
          <div className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow-md border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-600" />
            <span>Resolving street address...</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>Latitude: {latitude.toFixed(6)}</span>
        <span>Longitude: {longitude.toFixed(6)}</span>
      </div>
    </div>
  );
}

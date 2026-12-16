import React, { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { formatINR, resolveImageUrl } from '../services/api';
import { formatDistance } from '../services/geocodingService';

const CHENNAI_CENTER = [13.0827, 80.2707];

function formatCompactINR(rent) {
  if (!rent) return '₹—';
  if (rent >= 100000) return `₹${(rent / 100000).toFixed(1)}L`;
  if (rent >= 1000) return `₹${Math.round(rent / 1000)}k`;
  return `₹${rent}`;
}

function createPricePinIcon(rent, isHighlighted = false) {
  return L.divIcon({
    className: 'rentora-price-marker',
    html: `<div style="
      background:${isHighlighted ? '#059669' : '#0B192C'};
      color:#fff;
      font-weight:700;
      font-size:12px;
      padding:5px 10px;
      border-radius:9999px;
      border:2px solid #ffffff;
      box-shadow:0 6px 14px rgba(11,25,44,0.28);
      white-space:nowrap;
      transform:translate(-50%,-50%);
    ">${formatCompactINR(rent)}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createHomePinIcon() {
  return L.divIcon({
    className: 'rentora-home-marker',
    html: `<div style="
      width:36px;height:36px;
      background:#059669;
      border:3px solid #ffffff;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 8px 18px rgba(5,150,105,0.38);
      display:flex;align-items:center;justify-content:center;
    ">
      <div style="width:10px;height:10px;background:#ffffff;border-radius:9999px;transform:rotate(45deg);"></div>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -34],
  });
}

function createLandmarkPinIcon(category) {
  const colorMap = {
    'Transit / Metro': '#2563eb',
    'Bus Stop': '#0284c7',
    Healthcare: '#dc2626',
    Education: '#7c3aed',
    Shopping: '#d97706',
    Park: '#16a34a',
  };
  const bg = colorMap[category] || '#475569';
  return L.divIcon({
    className: 'rentora-landmark-marker',
    html: `<div style="
      width:14px;height:14px;
      background:${bg};
      border:2px solid #ffffff;
      border-radius:9999px;
      box-shadow:0 2px 6px rgba(0,0,0,0.25);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

function FitBoundsHelper({ points, center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (points && points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    } else if (points && points.length === 1) {
      map.setView(points[0], zoom || 15);
    } else if (center) {
      map.setView(center, zoom || 12);
    }
  }, [map, points, center, zoom]);

  return null;
}

function MapClickPicker({ onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function PropertyMap({
  mode = 'browse', // 'browse' | 'detail' | 'picker'
  properties = [],
  property = null,
  landmarks = [],
  selectedPosition = null,
  onSelectLocation = null,
  heightClass = 'h-[420px]',
}) {
  const navigate = useNavigate();

  const homeIcon = useMemo(() => createHomePinIcon(), []);

  const validProperties = useMemo(
    () =>
      properties.filter(
        (p) =>
          typeof p.latitude === 'number' &&
          typeof p.longitude === 'number' &&
          !(p.latitude === 0 && p.longitude === 0)
      ),
    [properties]
  );

  const mapPoints = useMemo(() => {
    if (mode === 'detail' && property?.latitude && property?.longitude) {
      return [[property.latitude, property.longitude]];
    }
    if (mode === 'picker' && selectedPosition?.lat && selectedPosition?.lng) {
      return [[selectedPosition.lat, selectedPosition.lng]];
    }
    if (mode === 'browse' && validProperties.length > 0) {
      return validProperties.map((p) => [p.latitude, p.longitude]);
    }
    return [];
  }, [mode, property, selectedPosition, validProperties]);

  const initialCenter =
    mapPoints.length > 0 ? mapPoints[0] : CHENNAI_CENTER;

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-navy-200 shadow-card relative`}>
      <MapContainer
        center={initialCenter}
        zoom={mode === 'detail' ? 15 : 12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBoundsHelper
          points={mapPoints}
          center={initialCenter}
          zoom={mode === 'detail' ? 15 : mode === 'picker' ? 14 : 12}
        />

        {mode === 'picker' && <MapClickPicker onSelectLocation={onSelectLocation} />}

        {mode === 'picker' &&
          selectedPosition &&
          Number.isFinite(selectedPosition.lat) &&
          Number.isFinite(selectedPosition.lng) && (
            <Marker
              position={[selectedPosition.lat, selectedPosition.lng]}
              icon={homeIcon}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const pos = e.target.getLatLng();
                  onSelectLocation?.(pos.lat, pos.lng);
                },
              }}
            >
              <Popup>
                <div className="p-3 text-xs font-medium text-navy-800">
                  Selected property location
                  <br />
                  <span className="text-navy-500">
                    {selectedPosition.lat.toFixed(5)}, {selectedPosition.lng.toFixed(5)}
                  </span>
                </div>
              </Popup>
            </Marker>
          )}

        {mode === 'detail' && property && (
          <>
            <Marker position={[property.latitude, property.longitude]} icon={homeIcon}>
              <Popup>
                <div className="p-3">
                  <p className="text-xs font-bold text-navy-900">{property.title}</p>
                  <p className="text-xs text-navy-600 mt-0.5">{property.location}</p>
                  <p className="text-xs font-extrabold text-emerald-600 mt-1">
                    {formatINR(property.rent)}/mo
                  </p>
                </div>
              </Popup>
            </Marker>

            {landmarks.map((lm) => (
              <Marker
                key={lm.id}
                position={[lm.lat, lm.lng]}
                icon={createLandmarkPinIcon(lm.category)}
              >
                <Popup>
                  <div className="p-2.5 text-xs">
                    <span className="inline-block rounded bg-navy-100 px-1.5 py-0.5 text-[10px] font-bold text-navy-700 mb-1">
                      {lm.category}
                    </span>
                    <p className="font-bold text-navy-900">{lm.name}</p>
                    <p className="text-navy-500 mt-0.5">
                      {formatDistance(lm.distanceMeters)} away
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </>
        )}

        {mode === 'browse' &&
          validProperties.map((prop) => {
            const img =
              prop.images && prop.images.length > 0
                ? resolveImageUrl(prop.images[0])
                : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80';
            return (
              <Marker
                key={prop.id}
                position={[prop.latitude, prop.longitude]}
                icon={createPricePinIcon(prop.rent)}
              >
                <Popup>
                  <div className="w-[240px] overflow-hidden bg-white">
                    <img
                      src={img}
                      alt={prop.title}
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-3">
                      <p className="text-sm font-extrabold text-navy-900">
                        {formatINR(prop.rent)}
                        <span className="text-xs font-normal text-navy-500">/mo</span>
                      </p>
                      <p className="text-xs font-bold text-navy-800 line-clamp-1 mt-0.5">
                        {prop.title}
                      </p>
                      <p className="text-[11px] text-navy-500 mt-0.5">
                        {prop.bhk} BHK · {prop.location}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/properties/${prop.id}`)}
                        className="mt-2.5 w-full rounded-lg bg-navy-900 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
                      >
                        View Property
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}

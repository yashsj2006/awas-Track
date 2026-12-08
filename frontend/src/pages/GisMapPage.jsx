import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Polygon, Popup } from 'react-leaflet';
import { MapPin, Filter, ArrowRight, Info } from 'lucide-react';
import { GateBadge } from '../components/StatusBadge';

function getMarkerCategory(project) {
  const gate = project.gateEvaluation;
  const hasFailed = gate?.blockingServices?.some((b) => b.status === 'Failed');
  if (hasFailed) return { label: 'Critical Readiness Failure', color: '#DC2626', key: 'critical' };
  if (gate?.gatingStatus === 'ELIGIBLE FOR AUTHORISED REVIEW') {
    return { label: 'Ready for Review', color: '#059669', key: 'ready' };
  }
  if (project.constructionProgress < 80) {
    return { label: 'Under Development', color: '#2563EB', key: 'development' };
  }
  return { label: 'Inspection Pending', color: '#D97706', key: 'pending' };
}

export default function GisMapPage({ projects }) {
  const navigate = useNavigate();
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const zones = ['All', ...new Set(projects.map((p) => p.zone))];

  const filtered = projects.filter((p) => {
    const cat = getMarkerCategory(p);
    if (zoneFilter !== 'All' && p.zone !== zoneFilter) return false;
    if (statusFilter !== 'All' && cat.key !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-royal-600" />
            GIS-Based Redevelopment & Readiness Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Interactive OpenStreetMap view. Note: Locations and parcel polygons are illustrative sample coordinates until verified ULB GIS shapefiles are integrated.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Filter className="w-3.5 h-3.5" />
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
            >
              {zones.map((z) => (
                <option key={z} value={z}>
                  Zone: {z}
                </option>
              ))}
            </select>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
          >
            <option value="All">All Readiness States</option>
            <option value="critical">Red: Critical Failure</option>
            <option value="pending">Orange: Inspection Pending</option>
            <option value="ready">Green: Ready for Review</option>
            <option value="development">Blue: Under Development</option>
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-3 shadow-sm flex flex-wrap items-center gap-5 text-xs">
        <span className="font-semibold text-slate-700">Marker Legend:</span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Critical Failure (Gate Blocked)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-600 inline-block" /> Inspection Pending
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" /> Eligible for Authorised Review
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Under Development
        </span>
      </div>

      {/* Map */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-[480px] w-full">
          <MapContainer center={[18.526, 73.84]} zoom={12} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtered.map((p) => {
              const cat = getMarkerCategory(p);
              return (
                <React.Fragment key={p.projectCode}>
                  {p.location?.boundaryCoords?.length > 0 && (
                    <Polygon
                      positions={p.location.boundaryCoords}
                      pathOptions={{ color: cat.color, fillOpacity: 0.18, weight: 2 }}
                    />
                  )}
                  <CircleMarker
                    center={[p.location.lat, p.location.lng]}
                    radius={12}
                    pathOptions={{ color: cat.color, fillColor: cat.color, fillOpacity: 0.75 }}
                  >
                    <Popup>
                      <div className="min-w-[230px] space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                        </div>
                        <p className="text-slate-500">{p.location.address}</p>
                        <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2 rounded">
                          <div>
                            <span className="text-slate-400 block">Households</span>
                            <span className="font-semibold">{p.householdsCount}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Construction</span>
                            <span className="font-semibold">{p.constructionProgress}%</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">SRI Score</span>
                            <span className="font-semibold">{p.gateEvaluation?.overallSriScore}%</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Status</span>
                            <span className="font-semibold" style={{ color: cat.color }}>
                              {cat.label}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => navigate(`/official/projects/${p.projectCode}`)}
                          className="w-full py-1.5 px-3 rounded bg-[#0F2547] text-white font-semibold flex items-center justify-center gap-1"
                        >
                          Open Project & SRI <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              );
            })}
          </MapContainer>
        </div>
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-600">
          <Info className="w-4 h-4 text-royal-600 shrink-0" />
          <span>
            Illustrative sample locations shown for demonstration. Click any marker or boundary polygon to inspect project-level infrastructure readiness.
          </span>
        </div>
      </div>

      {/* Project Cards Below Map */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div
            key={p.projectCode}
            onClick={() => navigate(`/official/projects/${p.projectCode}`)}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-royal-500 cursor-pointer transition-colors space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{p.name}</h4>
                <p className="text-xs text-slate-500">
                  {p.ulb} · {p.zone}
                </p>
              </div>
              <GateBadge status={p.gateEvaluation?.gatingStatus} />
            </div>
            <p className="text-xs text-slate-600">{p.location.address}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

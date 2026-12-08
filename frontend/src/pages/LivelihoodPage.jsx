import React, { useState, useEffect } from 'react';
import { Calculator, Info } from 'lucide-react';
import api from '../api/client';

export default function LivelihoodPage({ projects }) {
  const [selectedCode, setSelectedCode] = useState(projects[0]?.projectCode || '');
  const [metrics, setMetrics] = useState({
    avgDistanceToEmploymentKm: 2.8,
    publicTransportScore: 76,
    educationAccessScore: 82,
    healthcareAccessScore: 78,
    essentialServicesScore: 68,
  });
  const [result, setResult] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedCode && projects.length > 0) {
      setSelectedCode(projects[0].projectCode);
    }
  }, [projects, selectedCode]);

  useEffect(() => {
    const p = projects.find((pr) => pr.projectCode === selectedCode);
    if (p?.livelihoodMetrics) {
      setMetrics(p.livelihoodMetrics);
    }
  }, [selectedCode, projects]);

  useEffect(() => {
    let active = true;
    setCalculating(true);
    setError('');
    api
      .post('/governance/livelihood/calculate', metrics)
      .then((res) => {
        if (active) setResult(res.data);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.error || 'Unable to calculate suitability right now.');
        }
      })
      .finally(() => {
        if (active) setCalculating(false);
      });
    return () => {
      active = false;
    };
  }, [metrics]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-royal-600" />
            Livelihood-Aware Suitability Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Evaluates pre-relocation socio-economic disruption risk across employment distance, transit, education, healthcare, and essential services.
          </p>
        </div>

        <select
          value={selectedCode}
          onChange={(e) => setSelectedCode(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold bg-white"
        >
          {projects.map((p) => (
            <option key={p.projectCode} value={p.projectCode}>
              {p.name} ({p.projectCode})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Adjust Site Parameters (Interactive Simulation)</h3>
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Average Distance to Employment Hubs (km)</span>
                <span>{metrics.avgDistanceToEmploymentKm} km</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="12"
                step="0.5"
                value={metrics.avgDistanceToEmploymentKm}
                onChange={(e) =>
                  setMetrics({ ...metrics, avgDistanceToEmploymentKm: parseFloat(e.target.value) })
                }
                className="w-full accent-royal-600"
              />
            </div>

            {[
              { key: 'publicTransportScore', label: 'Public Transport Connectivity (0–100)' },
              { key: 'educationAccessScore', label: 'Access to Schools & Anganwadi (0–100)' },
              { key: 'healthcareAccessScore', label: 'Healthcare Accessibility (0–100)' },
              { key: 'essentialServicesScore', label: 'Essential Service Availability (0–100)' },
            ].map((item) => (
              <div key={item.key}>
                <div className="flex justify-between font-semibold mb-1">
                  <span>{item.label}</span>
                  <span>{metrics[item.key]} / 100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={metrics[item.key]}
                  onChange={(e) =>
                    setMetrics({ ...metrics, [item.key]: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-royal-600"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Transparent Suitability Assessment</h3>
          {calculating && <p role="status" className="text-xs text-slate-500">Recalculating assessment...</p>}
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          {result && (
            <>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Composite Suitability Index</p>
                  <p className="text-3xl font-bold text-[#0F2547] mt-0.5">
                    {result.overallScore} / 100
                  </p>
                  <p className="text-xs font-semibold text-royal-600 mt-1">{result.rating}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    result.disruptionRisk === 'Low'
                      ? 'bg-emerald-100 text-emerald-700'
                      : result.disruptionRisk === 'Moderate'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {result.disruptionRisk} Disruption Risk
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-bold text-slate-800">Planning Advisories:</p>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  {result.advisories.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{result.disclaimer}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

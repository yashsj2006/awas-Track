import React from 'react';
import { IndianRupee, CheckCircle2, Clock, Layers, ShieldCheck } from 'lucide-react';

export default function FeasibilityPage() {
  const implemented = [
    'Pre-Occupancy Service Gating Engine (rule-based lock on critical utilities)',
    '12-Service Readiness Index (SRI) with critical vs. supporting distinction',
    '7-Stage Redevelopment-to-Resettlement Lifecycle tracking',
    '6-Role JWT + bcrypt Role-Based Access Control (RBAC)',
    'Interactive Leaflet + OpenStreetMap GIS monitoring with sample boundaries',
    'Human-in-the-Loop AI Audit (transparent rule-based fallback, 0–100 risk score)',
    'Livelihood-Aware Suitability Calculator with interactive sensitivity sliders',
    'Timestamped Audit Trail, Inspection Scheduling & In-App Alert Centre',
  ];

  const proposed = [
    'ULB validation & formal adoption of the 12-Service Readiness Index framework',
    'Integration with PMAY-U 2.0, DigiLocker KYC, and State Housing Board MIS APIs',
    'Verified municipal GIS cadastral shapefiles & geotagged mobile inspector photo upload',
    'SMS / WhatsApp citizen grievance & relocation readiness notifications',
    'Multi-ULB cloud SaaS deployment & cost validation (~₹2.5 lakh per ULB project)',
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-royal-600" />
          Deployment Feasibility, Cost Model & Scope Transparency
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Structured for modular Urban Local Body (ULB) rollout at an estimated ₹2.5 lakh per ULB project (subject to municipal cost validation).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Proposed Cost Model</p>
          <p className="text-2xl font-bold text-[#0F2547] mt-1">~₹2.5 Lakhs</p>
          <p className="text-xs text-slate-600 mt-1">
            Per ULB project deployment (subject to cost validation), covering cloud SaaS, role onboarding, and configurable SRI indicators.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Architecture</p>
          <p className="text-2xl font-bold text-[#0F2547] mt-1">Modular Multi-ULB</p>
          <p className="text-xs text-slate-600 mt-1">
            React + Node/Express + MongoDB REST APIs designed for multi-project, multi-city isolation and future e-Gov API bridges.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Statutory Boundary</p>
          <p className="text-2xl font-bold text-[#0F2547] mt-1">Human Authority</p>
          <p className="text-xs text-slate-600 mt-1">
            AwasTrack enforces technical pre-occupancy gating; legal resettlement authorisation always remains with the Municipal Commissioner.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Implemented in This Proof of Concept
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {implemented.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-royal-600" />
            Proposed for Pilot & State-Wide Scale-Up
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {proposed.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

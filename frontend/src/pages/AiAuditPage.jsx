import React from 'react';
import { Bot, AlertTriangle, CheckCircle2, ShieldAlert, Info } from 'lucide-react';
import { GateBadge } from '../components/StatusBadge';

export default function AiAuditPage({ aiFindings }) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-royal-600" />
            Human-in-the-Loop AI Audit & Anomaly Detection
          </h2>
          <span className="px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-semibold text-royal-600">
            Transparent Rule-Based Fallback Active
          </span>
        </div>
        <p className="text-xs text-slate-600">
          No external LLM API is configured in this demo environment; AwasTrack uses a deterministic, explainable rule-based audit engine to surface missing documents, duplicate beneficiary flags, and readiness anomalies.
        </p>
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            <strong>Governance Safeguard:</strong> AI/rule indicators are advisory only and never independently approve or reject a family&apos;s resettlement.
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {aiFindings.map((f) => {
          const barColor =
            f.riskLevel === 'High'
              ? 'bg-red-600'
              : f.riskLevel === 'Moderate'
              ? 'bg-amber-500'
              : 'bg-emerald-600';
          return (
            <div
              key={f.projectCode}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{f.projectName}</h3>
                    <GateBadge status={f.gatingStatus} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {f.projectCode} · Engine: {f.engineMode}
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                  <div>
                    <p className="text-[11px] text-slate-500 font-medium">Explainable Risk Score</p>
                    <p className="text-xl font-bold text-slate-900">{f.riskScore} / 100</p>
                  </div>
                  <div className="w-24 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full ${barColor}`} style={{ width: `${f.riskScore}%` }} />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      f.riskLevel === 'High'
                        ? 'bg-red-100 text-red-700'
                        : f.riskLevel === 'Moderate'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {f.riskLevel} Risk
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Contributing Factors
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {f.reasons.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-royal-600" />
                    Supporting Evidence
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {f.evidence.map((e, idx) => (
                      <li key={idx}>{e}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <p className="font-bold text-slate-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Suggested Human Actions
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {f.suggestedActions.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

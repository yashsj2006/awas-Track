import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  Hammer,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { GateBadge } from '../components/StatusBadge';

export default function OverviewDashboard({ projects, overview, alerts, auditLogs }) {
  const navigate = useNavigate();

  const kpis = overview?.kpis || {
    totalProjects: projects.length,
    totalHouseholds: projects.reduce((s, p) => s + p.householdsCount, 0),
    underConstruction: projects.filter((p) => p.constructionProgress < 100).length,
    awaitingInspection: projects.filter((p) => p.services.some((sv) => sv.status === 'Pending')).length,
    readyForReview: projects.filter(
      (p) => p.gateEvaluation?.gatingStatus === 'ELIGIBLE FOR AUTHORISED REVIEW'
    ).length,
    criticalFailures: projects.reduce(
      (s, p) =>
        s + (p.gateEvaluation?.blockingServices?.filter((b) => b.status === 'Failed').length || 0),
      0
    ),
  };

  const progressChartData = projects.map((p) => ({
    name: p.name.replace(' Rehabilitation', '').replace(' Cluster', '').replace(' Renewal', ''),
    Construction: p.constructionProgress,
    'SRI Readiness': p.gateEvaluation?.overallSriScore || 0,
  }));

  const statusCounts = {
    Verified: 0,
    Pending: 0,
    Failed: 0,
  };
  projects.forEach((p) => {
    p.services.forEach((s) => {
      if (statusCounts[s.status] !== undefined) statusCounts[s.status] += 1;
    });
  });

  const pieData = [
    { name: 'Verified', value: statusCounts.Verified, color: '#059669' },
    { name: 'Pending', value: statusCounts.Pending, color: '#D97706' },
    { name: 'Failed', value: statusCounts.Failed, color: '#DC2626' },
  ];

  const kpiCards = [
    {
      label: 'Total Redevelopment Projects',
      value: kpis.totalProjects,
      icon: Building2,
      color: 'text-royal-600 bg-blue-50',
    },
    {
      label: 'Beneficiary Households',
      value: kpis.totalHouseholds,
      icon: Users,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Under Construction',
      value: kpis.underConstruction,
      icon: Hammer,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Awaiting Inspection',
      value: kpis.awaitingInspection,
      icon: Clock,
      color: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Eligible for Review',
      value: kpis.readyForReview,
      icon: ShieldCheck,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Critical Service Failures',
      value: kpis.criticalFailures,
      icon: AlertTriangle,
      color: 'text-red-700 bg-red-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              ULB Resettlement Assurance Overview
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-50 text-royal-600 rounded border border-blue-200">
              Sample ULB Data
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            AwasTrack ensures housing redevelopment is not considered complete merely because construction finishes.
            Critical services must pass Pre-Occupancy Gating before resettlement review.
          </p>
        </div>
        <button
          onClick={() => navigate('/official/projects/PRJ-SNC-001')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F2547] hover:bg-[#163566] text-white text-sm font-semibold shrink-0 transition-colors"
        >
          <span>Inspect Shivaji Nagar Gate</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className={`p-2 rounded-lg ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Projects Summary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Active Redevelopment Projects & Pre-Occupancy Gate Status
            </h3>
            <p className="text-xs text-slate-500">
              Click any project to inspect its 7-stage lifecycle, 12-Service Readiness Index, and gating lock.
            </p>
          </div>
          <button
            onClick={() => navigate('/official/projects')}
            className="text-xs font-semibold text-royal-600 hover:underline"
          >
            View All Projects
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Project</th>
                <th className="py-3 px-4">Households</th>
                <th className="py-3 px-4">Construction</th>
                <th className="py-3 px-4">Critical Services</th>
                <th className="py-3 px-4">Overall SRI</th>
                <th className="py-3 px-4">Pre-Occupancy Gate</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {projects.map((p) => {
                const gate = p.gateEvaluation || {};
                return (
                  <tr
                    key={p.projectCode}
                    onClick={() => navigate(`/official/projects/${p.projectCode}`)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.projectCode} · {p.zone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{p.householdsCount}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-royal-600 rounded-full"
                            style={{ width: `${p.constructionProgress}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {p.constructionProgress}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                      {gate.criticalVerifiedCount}/{gate.criticalTotalCount} Verified
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                      {gate.overallSriScore}%
                    </td>
                    <td className="py-3.5 px-4">
                      <GateBadge status={gate.gatingStatus} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="text-xs font-semibold text-royal-600">Open SRI →</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">
            Construction Completion vs. Service Readiness Index (%)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Highlights the gap between physical building completion and verified utility readiness.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressChartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Construction" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="SRI Readiness" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">
            12-Service Readiness Distribution (All Projects)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Aggregated across 36 total service indicator checks (12 per project).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alerts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Critical Governance Alerts</h3>
            <button
              onClick={() => navigate('/official/alerts')}
              className="text-xs font-semibold text-royal-600 hover:underline"
            >
              Open Alert Centre
            </button>
          </div>
          <div className="space-y-2.5">
            {alerts.slice(0, 4).map((al) => (
              <div
                key={al._id || al.title}
                className={`p-3 rounded-lg border text-xs ${
                  al.severity === 'critical'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : al.severity === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <p className="font-semibold">{al.title}</p>
                <p className="mt-0.5 opacity-90">{al.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-royal-600" />
              Recent Audit Trail Activity
            </h3>
            <button
              onClick={() => navigate('/official/inspections')}
              className="text-xs font-semibold text-royal-600 hover:underline"
            >
              Full Audit Log
            </button>
          </div>
          <div className="space-y-3">
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log._id || `${log.timestamp}-${log.action}`}
                className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-none"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {log.projectName || log.entityId} · {log.action}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{log.details}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    By {log.actorName} ({log.actorRole})
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

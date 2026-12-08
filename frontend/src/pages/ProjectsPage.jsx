import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  History,
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import { GateBadge, ServiceStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function ProjectsPage({ projects, onRefresh }) {
  const { projectCode } = useParams();
  const navigate = useNavigate();
  const { canModifyServices, user } = useAuth();

  const activeProject =
    projects.find((p) => p.projectCode === projectCode) || projects[0] || null;

  const [activeTab, setActiveTab] = useState('sri'); // 'sri' | 'lifecycle'
  const [updatingKey, setUpdatingKey] = useState(null);
  const [expandedService, setExpandedService] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [statusInput, setStatusInput] = useState('Verified');
  const [notesInput, setNotesInput] = useState('');
  const [naJustification, setNaJustification] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  if (!activeProject) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        Loading redevelopment projects...
      </div>
    );
  }

  const gate = activeProject.gateEvaluation || {};

  const openEditModal = (service) => {
    setEditModal(service);
    setStatusInput(service.status);
    setNotesInput(service.evidenceNotes || '');
    setNaJustification(service.notApplicableJustification || '');
  };

  const handleQuickUpdate = async (serviceKey, newStatus, customNotes) => {
    setUpdatingKey(serviceKey);
    setFeedbackMsg(null);
    try {
      await api.patch(`/projects/${activeProject.projectCode}/services/${serviceKey}`, {
        status: newStatus,
        evidenceNotes:
          customNotes ||
          (newStatus === 'Verified'
            ? `Field re-inspection passed and verified by ${user?.name}.`
            : 'Updated via AwasTrack SRI Control.'),
        notApplicableJustification: newStatus === 'Not applicable' ? naJustification : '',
      });
      setEditModal(null);
      if (onRefresh) await onRefresh();
      setFeedbackMsg({
        type: 'success',
        text: `Updated indicator and re-evaluated Pre-Occupancy Gate for ${activeProject.name}.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.error || 'Failed to update service indicator.',
      });
    } finally {
      setUpdatingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Project Selector Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map((p) => {
          const isSelected = p.projectCode === activeProject.projectCode;
          return (
            <button
              key={p.projectCode}
              onClick={() => navigate(`/official/projects/${p.projectCode}`)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-white border-royal-600 ring-2 ring-royal-600/20 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-400">{p.projectCode}</p>
                  <h3 className="font-bold text-slate-900 text-sm mt-0.5">{p.name}</h3>
                </div>
                <GateBadge status={p.gateEvaluation?.gatingStatus} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                <span>{p.householdsCount} Households</span>
                <span>Construction: {p.constructionProgress}%</span>
                <span>SRI: {p.gateEvaluation?.overallSriScore}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Pre-Occupancy Service Gating Engine Hero Card */}
      <div
        className={`rounded-xl border-2 p-5 sm:p-6 shadow-sm ${
          gate.isBlocked
            ? 'bg-red-50/60 border-red-300'
            : 'bg-emerald-50/60 border-emerald-300'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Pre-Occupancy Service Gating Engine
              </span>
              <GateBadge status={gate.gatingStatus} size="lg" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {activeProject.name} — {activeProject.householdsCount} Households
            </h2>
            <p className="text-xs text-slate-600">
              {activeProject.ulb} · {activeProject.zone} · {activeProject.ward} · Developer:{' '}
              {activeProject.developerName}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-white/90 p-3.5 rounded-xl border border-slate-200 shrink-0">
            <div className="text-center px-2">
              <p className="text-[11px] text-slate-500">Construction</p>
              <p className="text-lg font-bold text-slate-900">{activeProject.constructionProgress}%</p>
            </div>
            <div className="text-center px-2 border-x border-slate-200">
              <p className="text-[11px] text-slate-500">Critical Passed</p>
              <p className="text-lg font-bold text-slate-900">
                {gate.criticalVerifiedCount}/{gate.criticalTotalCount}
              </p>
            </div>
            <div className="text-center px-2">
              <p className="text-[11px] text-slate-500">Overall SRI</p>
              <p className="text-lg font-bold text-slate-900">{gate.overallSriScore}%</p>
            </div>
          </div>
        </div>

        {/* Blocking Reasons or Eligible Notice */}
        {gate.isBlocked ? (
          <div className="mt-4 bg-white rounded-xl border border-red-200 p-4 space-y-3">
            <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                Resettlement Readiness BLOCKED — {gate.blockingServices?.length} Mandatory Critical
                Service(s) Not Verified
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Rule Engine: An average SRI score ({gate.overallSriScore}%) or high construction
              completion ({activeProject.constructionProgress}%) cannot override a failed or pending
              critical utility.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {gate.blockingServices?.map((b) => (
                <div
                  key={b.key}
                  className="p-3 rounded-lg bg-red-50/70 border border-red-200 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      #{b.number} {b.name}
                    </span>
                    <ServiceStatusBadge status={b.status} />
                  </div>
                  <p className="text-slate-600">
                    <span className="font-semibold">Responsible Dept:</span>{' '}
                    {b.responsibleDepartment}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Pending Action:</span>{' '}
                    {b.correctiveActionRequired}
                  </p>
                  {canModifyServices && (
                    <button
                      disabled={updatingKey === b.key}
                      onClick={() =>
                        handleQuickUpdate(
                          b.key,
                          'Verified',
                          `Re-inspection completed and ${b.name} verified by ${user?.name}.`
                        )
                      }
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {updatingKey === b.key ? 'Verifying...' : 'Mark Re-Inspected & Verified'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 bg-white rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>All 5 Mandatory Critical Services Verified — Gate Cleared for Review</span>
              </div>
              <p className="text-xs text-slate-600">
                {gate.statutoryNotice}
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 shrink-0">
              Awaiting Statutory ULB Sign-Off
            </span>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-600">
          <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500" />
          <span>{gate.statutoryNotice}</span>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('sri')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'sri'
              ? 'border-royal-600 text-royal-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          12-Service Readiness Index (SRI)
        </button>
        <button
          onClick={() => setActiveTab('lifecycle')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'lifecycle'
              ? 'border-royal-600 text-royal-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          7-Stage Redevelopment Lifecycle
        </button>
      </div>

      {/* TAB 1: 12-Service Readiness Index */}
      {activeTab === 'sri' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                12-Service Readiness Index (SRI) Matrix
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <Info className="w-3.5 h-3.5 text-royal-600" />
                Proposed 12-indicator framework requiring ULB validation (not an officially approved government standard).
              </p>
            </div>
            {!canModifyServices && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                <Lock className="w-3.5 h-3.5" /> Read-only for {user?.roleLabel}
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {activeProject.services.map((srv) => {
              const isExpanded = expandedService === srv.key;
              return (
                <div key={srv.key} className="p-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {srv.number}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">{srv.name}</span>
                          {srv.isCritical ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#0F2547] text-white">
                              Critical Gate
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                              Supporting
                            </span>
                          )}
                          <ServiceStatusBadge status={srv.status} />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Dept: {srv.responsibleDepartment} · Inspector: {srv.inspectorName || 'Unassigned'}
                          {srv.verificationDate &&
                            ` · Verified: ${new Date(srv.verificationDate).toLocaleDateString()}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      {canModifyServices && (
                        <button
                          onClick={() => openEditModal(srv)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                        >
                          Update Status
                        </button>
                      )}
                      <button
                        onClick={() => setExpandedService(isExpanded ? null : srv.key)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
                        title="View Evidence & Re-verification History"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 ml-10 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2.5">
                      <div>
                        <span className="font-semibold text-slate-700">Evidence & Inspection Notes: </span>
                        <span className="text-slate-600">{srv.evidenceNotes || 'No notes logged yet.'}</span>
                      </div>
                      {srv.notApplicableJustification && (
                        <div>
                          <span className="font-semibold text-slate-700">N/A Justification: </span>
                          <span className="text-slate-600">{srv.notApplicableJustification}</span>
                        </div>
                      )}
                      {srv.documents?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-700">Supporting Documents:</span>
                          {srv.documents.map((d) => (
                            <span
                              key={d.ref}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700"
                            >
                              <FileText className="w-3 h-3 text-royal-600" />
                              {d.title} ({d.ref})
                            </span>
                          ))}
                        </div>
                      )}
                      {srv.reverificationHistory?.length > 0 && (
                        <div className="pt-2 border-t border-slate-200">
                          <p className="font-semibold text-slate-700 flex items-center gap-1 mb-1">
                            <History className="w-3.5 h-3.5" /> Re-verification History
                          </p>
                          <div className="space-y-1">
                            {srv.reverificationHistory.map((h, i) => (
                              <p key={i} className="text-[11px] text-slate-600">
                                {new Date(h.date).toLocaleString()} — {h.previousStatus} →{' '}
                                <span className="font-semibold">{h.newStatus}</span> by {h.actor} (
                                {h.actorRole}): {h.note}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 7-Stage Redevelopment Lifecycle */}
      {activeTab === 'lifecycle' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Seven-Stage Redevelopment-to-Resettlement Lifecycle
            </h3>
            <p className="text-xs text-slate-500">
              Timestamped progression and departmental ownership from identification to resettlement readiness.
            </p>
          </div>
          <div className="space-y-3">
            {activeProject.lifecycleStages?.map((st) => (
              <div
                key={st.stageNumber}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#0F2547] text-white text-xs font-bold flex items-center justify-center">
                      {st.stageNumber}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{st.name}</h4>
                      <p className="text-xs text-slate-500">
                        Responsible: {st.responsibleDepartment}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-700">{st.progress}%</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        st.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : st.status === 'Blocked'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : st.status === 'In Progress'
                          ? 'bg-blue-50 text-royal-600 border border-blue-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {st.status}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      st.status === 'Blocked' ? 'bg-red-500' : 'bg-royal-600'
                    }`}
                    style={{ width: `${st.progress}%` }}
                  />
                </div>
                {st.history?.length > 0 && (
                  <div className="text-[11px] text-slate-600 pt-1">
                    Latest: {st.history[0].action} — {st.history[0].note} (
                    {new Date(st.history[0].timestamp).toLocaleDateString()})
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Update SRI Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Update SRI Indicator #{editModal.number}: {editModal.name}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Verification Status</label>
                <select
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Not applicable">Not applicable (requires justification)</option>
                </select>
              </div>
              {statusInput === 'Not applicable' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Authorised Justification *
                  </label>
                  <input
                    type="text"
                    value={naJustification}
                    onChange={(e) => setNaJustification(e.target.value)}
                    placeholder="Provide ULB-authorised reason..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Inspection Notes & Evidence Summary
                </label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEditModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                disabled={updatingKey === editModal.key}
                onClick={() => handleQuickUpdate(editModal.key, statusInput, notesInput)}
                className="px-4 py-2 rounded-lg bg-[#0F2547] hover:bg-[#163566] text-white text-xs font-semibold disabled:opacity-50"
              >
                {updatingKey === editModal.key ? 'Saving...' : 'Save & Re-Evaluate Gate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

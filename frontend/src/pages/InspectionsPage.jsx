import React, { useState } from 'react';
import { ClipboardCheck, Plus, History, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function InspectionsPage({ projects, inspections, auditLogs, onRefresh }) {
  const { canModifyServices } = useAuth();
  const [showSchedule, setShowSchedule] = useState(false);
  const [form, setForm] = useState({
    projectCode: projects[0]?.projectCode || 'PRJ-SNC-001',
    serviceKey: 'sewerage',
    department: 'Sewerage & Drainage Dept',
    scheduledDate: new Date().toISOString().slice(0, 10),
    findings: '',
    correctiveAction: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const selectedProject = projects.find((project) => project.projectCode === form.projectCode);
  const availableServices = selectedProject?.services || [];

  const updateProject = (projectCode) => {
    const project = projects.find((item) => item.projectCode === projectCode);
    const service = project?.services?.[0];
    setForm({
      ...form,
      projectCode,
      serviceKey: service?.key || '',
      department: service?.responsibleDepartment || '',
    });
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.post('/governance/inspections', {
        ...form,
      });
      setShowSchedule(false);
      if (onRefresh) await onRefresh();
      setFeedback({ type: 'success', text: 'Inspection scheduled successfully.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.error || 'Unable to schedule inspection. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-royal-600" />
            Inspection Management & Immutable Audit Trail
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Schedule field inspections, track departmental corrective actions, and inspect every timestamped status transition.
          </p>
        </div>

        {canModifyServices && (
          <button
            onClick={() => setShowSchedule(!showSchedule)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2547] hover:bg-[#163566] text-white text-xs font-semibold shrink-0"
          >
            <Plus className="w-4 h-4" /> Schedule Inspection
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-3 rounded-lg border text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showSchedule && (
        <form
          onSubmit={handleSchedule}
          className="bg-white rounded-xl border border-royal-500/40 p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900">Schedule New Field Inspection</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div>
              <label htmlFor="inspection-project" className="block font-semibold text-slate-700 mb-1">Project</label>
              <select
                id="inspection-project"
                value={form.projectCode}
                required
                onChange={(e) => updateProject(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
              >
                {projects.map((p) => (
                  <option key={p.projectCode} value={p.projectCode}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inspection-service" className="block font-semibold text-slate-700 mb-1">SRI Service</label>
              <select
                id="inspection-service"
                value={form.serviceKey}
                required
                onChange={(e) => {
                  const service = availableServices.find((item) => item.key === e.target.value);
                  setForm({
                    ...form,
                    serviceKey: e.target.value,
                    department: service?.responsibleDepartment || form.department,
                  });
                }}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
              >
                {availableServices.map((s) => (
                  <option key={s.key} value={s.key}>
                    #{s.number} {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inspection-department" className="block font-semibold text-slate-700 mb-1">Department</label>
              <input
                id="inspection-department"
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2"
              />
            </div>
            <div>
              <label htmlFor="inspection-date" className="block font-semibold text-slate-700 mb-1">Scheduled Date</label>
              <input
                id="inspection-date"
                type="date"
                required
                value={form.scheduledDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSchedule(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-lg bg-royal-600 text-white text-xs font-semibold"
            >
              {submitting ? 'Scheduling...' : 'Confirm Schedule'}
            </button>
          </div>
        </form>
      )}

      {/* Inspections Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <h3 className="text-sm font-bold text-slate-900">Scheduled & Completed Inspections</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Inspection ID</th>
                <th className="py-3 px-4">Project & Service</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Scheduled</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5">Findings / Corrective Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {inspections.map((ins) => (
                <tr key={ins.inspectionCode} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-mono font-semibold text-slate-700">
                    {ins.inspectionCode}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{ins.projectName}</p>
                    <p className="text-slate-500">{ins.serviceName}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{ins.department}</td>
                  <td className="py-3 px-4 text-slate-600">{ins.scheduledDate}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        ins.status === 'Passed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : ins.status === 'Failed'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {ins.status}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-slate-600 max-w-xs">
                    <p>{ins.findings || 'Awaiting site visit'}</p>
                    {ins.correctiveAction && ins.correctiveAction !== 'None' && (
                      <p className="text-[11px] text-amber-800 mt-0.5 font-medium">
                        Action: {ins.correctiveAction}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
              {inspections.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-10 px-5 text-center text-slate-500">
                    No inspections have been scheduled yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Trail */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center gap-2">
          <History className="w-4 h-4 text-royal-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Timestamped Governance Audit Trail
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {auditLogs.map((log, idx) => (
            <div
              key={log._id || idx}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {log.projectName || log.entityId}
                  </span>
                  {log.previousValue && log.newValue && (
                    <span className="text-royal-600 font-semibold">
                      {log.previousValue} → {log.newValue}
                    </span>
                  )}
                </div>
                <p className="text-slate-600">{log.details}</p>
                <p className="text-[11px] text-slate-400">
                  Actor: {log.actorName} ({log.actorRole}) · {log.actorEmail}
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

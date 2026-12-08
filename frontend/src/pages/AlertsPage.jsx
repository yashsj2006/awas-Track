import React, { useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import api from '../api/client';

export default function AlertsPage({ alerts, onRefresh }) {
  const [markingId, setMarkingId] = useState('');
  const [updatingConcern, setUpdatingConcern] = useState('');
  const [error, setError] = useState('');

  const nextConcernStatus = {
    Received: 'Assigned',
    Assigned: 'In progress',
    'In progress': 'Resolved',
  };

  const handleMarkRead = async (id) => {
    setMarkingId(id);
    setError('');
    try {
      await api.patch(`/governance/alerts/${id}/read`);
      if (onRefresh) await onRefresh();
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to acknowledge this alert.');
    } finally {
      setMarkingId('');
    }
  };

  const handleAdvanceConcern = async (concern) => {
    const status = nextConcernStatus[concern.concernStatus];
    if (!status) return;
    setUpdatingConcern(concern.concernCode);
    setError('');
    try {
      await api.patch(`/governance/concerns/${concern.concernCode}/status`, { status });
      if (onRefresh) await onRefresh();
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to update this resident concern.');
    } finally {
      setUpdatingConcern('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-royal-600" />
          Governance Alert Centre
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          In-app notifications for failed critical services, pending departmental actions, missing documentation, and Pre-Occupancy Gate transitions.
        </p>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{error}</div>}

      <div className="space-y-3">
        {alerts.map((al) => (
          <div
            key={al._id || al.title}
            className={`rounded-xl border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              al.read ? 'bg-white border-slate-200 opacity-75' : 'bg-white border-l-4 border-l-royal-600 border-slate-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  al.severity === 'critical'
                    ? 'bg-red-50 text-red-600'
                    : al.severity === 'warning'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {al.severity === 'critical' ? (
                  <ShieldAlert className="w-4 h-4" />
                ) : al.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{al.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600">
                    {al.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{al.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {al.projectName} · {new Date(al.createdAt).toLocaleString()}
                </p>
                {al.concernCode && (
                  <p className="text-[11px] font-semibold text-slate-600 mt-1">
                    Tracking {al.concernCode} · {al.concernStatus}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              {al.concernCode && nextConcernStatus[al.concernStatus] && (
                <button
                  disabled={updatingConcern === al.concernCode}
                  onClick={() => handleAdvanceConcern(al)}
                  className="px-3 py-1.5 rounded-lg bg-[#183A38] text-white text-xs font-semibold hover:bg-[#24504D] disabled:opacity-50"
                >
                  {updatingConcern === al.concernCode
                    ? 'Updating...'
                    : `Mark ${nextConcernStatus[al.concernStatus]}`}
                </button>
              )}
              {!al.read && al._id && (
                <button
                  disabled={markingId === al._id}
                  onClick={() => handleMarkRead(al._id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  {markingId === al._id ? 'Saving...' : 'Acknowledge'}
                </button>
              )}
            </div>
          </div>
        ))}
        {alerts.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No alerts to display.
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { ShieldAlert, ShieldCheck, CheckCircle2, Clock, XCircle, MinusCircle } from 'lucide-react';

export function GateBadge({ status, size = 'sm' }) {
  const isEligible = status === 'ELIGIBLE FOR AUTHORISED REVIEW';
  const padding = size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  if (isEligible) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${padding}`}
      >
        <ShieldCheck className="w-4 h-4 shrink-0" />
        ELIGIBLE FOR AUTHORISED REVIEW
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold bg-red-50 text-red-700 border border-red-200 ${padding}`}
    >
      <ShieldAlert className="w-4 h-4 shrink-0" />
      BLOCKED
    </span>
  );
}

export function ServiceStatusBadge({ status }) {
  switch (status) {
    case 'Verified':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Verified
        </span>
      );
    case 'Failed':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
          <XCircle className="w-3.5 h-3.5" />
          Failed
        </span>
      );
    case 'Not applicable':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300">
          <MinusCircle className="w-3.5 h-3.5" />
          Not applicable
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3.5 h-3.5" />
          Pending
        </span>
      );
  }
}

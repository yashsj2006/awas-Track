import React, { useState } from 'react';
import { Users, Search, Shield, Eye, X } from 'lucide-react';

export default function BeneficiariesPage({ beneficiaries }) {
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const projectNames = ['All', ...new Set(beneficiaries.map((b) => b.projectName))];

  const filtered = beneficiaries.filter((b) => {
    const q = search.toLowerCase();
    const matchesSearch =
      b.householdRef.toLowerCase().includes(q) ||
      b.beneficiaryName.toLowerCase().includes(q) ||
      b.livelihoodCategory.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (projectFilter !== 'All' && b.projectName !== projectFilter) return false;
    if (statusFilter !== 'All' && b.verificationStatus !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-royal-600" />
            Beneficiary Directory & Household Assurance
          </h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            Fictional demonstration records only. Privacy-conscious ID masking applied by default.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, name, livelihood..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600"
            />
          </div>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
          >
            {projectNames.map((name) => (
              <option key={name} value={name}>
                {name === 'All' ? 'All Projects' : name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
          >
            <option value="All">All Verification States</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Household Ref</th>
                <th className="py-3 px-4">Beneficiary (Sample)</th>
                <th className="py-3 px-4">Project Allocation</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Relocation Status</th>
                <th className="py-3 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((b) => (
                <tr key={b.householdRef} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-mono text-xs font-semibold text-slate-700">
                    {b.householdRef}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{b.beneficiaryName}</p>
                    <p className="text-[11px] text-slate-400">Masked ID: {b.maskedId}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">{b.projectName}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        b.verificationStatus === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : b.verificationStatus === 'Flagged'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {b.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-slate-700">
                    Stage {b.rehabilitationStage} / 7
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">{b.relocationStatus}</td>
                  <td className="py-3 px-5 text-right">
                    <button
                      onClick={() => setSelected(b)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500">{selected.householdRef}</p>
                <h3 className="text-lg font-bold text-slate-900">{selected.beneficiaryName}</h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block">Masked ID</span>
                <span className="font-semibold text-slate-800">{selected.maskedId}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Family Size</span>
                <span className="font-semibold text-slate-800">{selected.familySize} members</span>
              </div>
              <div>
                <span className="text-slate-400 block">Project</span>
                <span className="font-semibold text-slate-800">{selected.projectName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Relocation Status</span>
                <span className="font-semibold text-slate-800">{selected.relocationStatus}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Livelihood Profile</span>
                <span className="font-semibold text-slate-800">{selected.livelihoodCategory}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Accessibility Requirements</span>
                <span className="font-semibold text-slate-800">{selected.accessibilityNeeds}</span>
              </div>
              {selected.missingDocuments?.length > 0 && (
                <div className="col-span-2 text-red-700">
                  <span className="font-semibold">Missing Documents: </span>
                  {selected.missingDocuments.join(', ')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

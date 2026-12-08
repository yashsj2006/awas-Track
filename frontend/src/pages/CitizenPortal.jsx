import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Home,
  Droplets,
  Zap,
  Waves,
  Route,
  Flame,
  MessageSquarePlus,
  ArrowRight,
  CalendarDays,
  CircleCheck,
  CircleDashed,
  ClipboardList,
  Landmark,
} from 'lucide-react';
import api from '../api/client';

const CRITICAL_ICONS = {
  drinking_water: Droplets,
  electricity: Zap,
  sewerage: Waves,
  road_access: Route,
  fire_access: Flame,
};

function simpleStatusText(status) {
  if (status === 'Verified') return { label: 'Ready & Checked', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 };
  if (status === 'Failed') return { label: 'Needs Repair', cls: 'bg-red-50 text-red-700 border-red-200', Icon: XCircle };
  return { label: 'Waiting Check', cls: 'bg-amber-50 text-amber-700 border-amber-200', Icon: Clock };
}

const PUBLIC_STAGE_NAMES = {
  1: 'Household survey',
  2: 'Family details checked',
  3: 'Housing plan approved',
  4: 'Home construction',
  5: 'Essential services checked',
  6: 'Final safety inspection',
  7: 'Move-in decision',
};

function formatDate(value) {
  if (!value) return 'Date not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date not available'
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CitizenPortal() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [hhInput, setHhInput] = useState('');
  const [hhResult, setHhResult] = useState(null);
  const [hhError, setHhError] = useState('');
  const [hhLoading, setHhLoading] = useState(false);
  const [concernForm, setConcernForm] = useState({ issueType: 'Water / Drainage', description: '' });
  const [concernSuccess, setConcernSuccess] = useState('');
  const [concernError, setConcernError] = useState('');
  const [concernLoading, setConcernLoading] = useState(false);
  const [trackingInput, setTrackingInput] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    api
      .get('/citizen/projects')
      .then((res) => {
        const list = res.data.projects || [];
        setProjects(list);
        if (list.length > 0) setSelectedCode(list[0].projectCode);
      })
      .catch((error) => {
        setProjectsError(error.response?.data?.error || 'Unable to load public project readiness.');
      })
      .finally(() => setProjectsLoading(false));
  }, []);

  const activeProject = projects.find((p) => p.projectCode === selectedCode) || projects[0];
  const stages = activeProject?.lifecycleStages || [];
  const currentStage =
    stages.find((stage) => stage.status === 'Blocked' && stage.stageNumber < 7) ||
    stages.find((stage) => stage.status === 'In Progress') ||
    stages.find((stage) => stage.status === 'Pending') ||
    stages[stages.length - 1];
  const latestUpdate = [...stages]
    .filter((stage) => stage.updatedAt)
    .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))[0];

  const handleHouseholdLookup = async (refToSearch) => {
    const query = (refToSearch ?? hhInput).trim();
    if (!query) {
      setHhError('Enter a household reference number to search.');
      return;
    }
    setHhInput(query);
    setHhError('');
    setHhResult(null);
    setHhLoading(true);
    try {
      const res = await api.get(`/citizen/household/${encodeURIComponent(query)}`);
      setHhResult(res.data);
    } catch (err) {
      setHhError(err.response?.data?.error || 'Could not find household reference.');
    } finally {
      setHhLoading(false);
    }
  };

  const handleConcernSubmit = async (e) => {
    e.preventDefault();
    setConcernSuccess('');
    setConcernError('');
    if (!concernForm.description.trim()) {
      setConcernError('Describe your concern before sending.');
      return;
    }
    setConcernLoading(true);
    try {
      const res = await api.post('/citizen/concern', {
        projectCode: activeProject?.projectCode,
        projectName: activeProject?.name,
        issueType: concernForm.issueType,
        description: concernForm.description,
      });
      setConcernSuccess(res.data.message);
      setTrackingInput(res.data.concern.trackingCode);
      setTrackingResult(res.data.concern);
      setTrackingError('');
      setConcernForm({ ...concernForm, description: '' });
    } catch (error) {
      setConcernError(error.response?.data?.error || 'Unable to send your concern. Please try again.');
    } finally {
      setConcernLoading(false);
    }
  };

  const handleTrackConcern = async (e) => {
    e.preventDefault();
    const code = trackingInput.trim().toUpperCase();
    if (!code) {
      setTrackingError('Enter the tracking code you received when you sent your report.');
      return;
    }
    setTrackingLoading(true);
    setTrackingError('');
    try {
      const res = await api.get(`/citizen/concerns/${encodeURIComponent(code)}`);
      setTrackingResult(res.data.concern);
      setTrackingInput(res.data.concern.trackingCode);
    } catch (error) {
      setTrackingResult(null);
      setTrackingError(error.response?.data?.error || 'Unable to find that concern. Check the code and try again.');
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      <header className="bg-[#183A38] text-white px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#C56A43] flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">AwasTrack</h1>
              <p className="text-xs text-emerald-100 mt-1">Housing project updates for residents</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 py-2 text-xs font-medium text-emerald-100 hover:text-white hover:underline underline-offset-4 transition-colors"
          >
            <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
            Staff sign in
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#A45031]">Public project updates</p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">Housing project status</h2>
              <p className="text-sm text-slate-600 mt-1">See what is complete, what is happening now, and what must happen next.</p>
            </div>
            <span className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              Demonstration data
            </span>
          </div>

          {projectsLoading && <p role="status" className="text-sm text-slate-500">Loading project updates...</p>}
          {projectsError && <p role="alert" className="text-sm text-red-700">{projectsError}</p>}
          {!projectsLoading && !projectsError && projects.length === 0 && (
            <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">No project updates are available right now.</p>
          )}

          {projects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {projects.map((project) => {
                const selected = project.projectCode === activeProject?.projectCode;
                return (
                  <button
                    key={project.projectCode}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedCode(project.projectCode)}
                    className={`text-left px-4 py-3 rounded-lg border transition-colors ${
                      selected ? 'bg-[#183A38] border-[#183A38] text-white' : 'bg-white border-slate-200 text-slate-800 hover:border-[#C56A43]'
                    }`}
                  >
                    <span className="block text-sm font-bold">{project.name}</span>
                    <span className={`block text-xs mt-1 ${selected ? 'text-emerald-100' : 'text-slate-500'}`}>{project.ward}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {activeProject && (
          <>
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr]">
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                      activeProject.isBlocked
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {activeProject.isBlocked ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      {activeProject.isBlocked ? 'Move-in is on hold' : 'Ready for official review'}
                    </span>
                    <span className="text-xs text-slate-500">{activeProject.ward}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mt-3">{activeProject.name}</h3>
                  <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                    {activeProject.isBlocked
                      ? 'Some essential services still need repairs or a final check. Families will not be asked to move until all required checks pass and an official move-in order is issued.'
                      : 'Essential services have passed their latest checks. Families must still wait for the official move-in order from the local authority.'}
                  </p>
                  <div className="mt-6">
                    <div className="flex justify-between gap-3 text-xs font-semibold text-slate-700">
                      <span>Home construction</span>
                      <span>{activeProject.constructionProgress}% complete</span>
                    </div>
                    <div
                      className="h-2.5 mt-2 bg-slate-100 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-label="Home construction progress"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow={activeProject.constructionProgress}
                    >
                      <div className="h-full bg-[#C56A43] rounded-full" style={{ width: `${activeProject.constructionProgress}%` }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500">Families in this project</p>
                      <p className="text-lg font-bold text-slate-900 mt-0.5">{activeProject.householdsCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Target completion</p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{formatDate(activeProject.targetCompletionDate)}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#183A38] text-white p-5 sm:p-7 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-xs uppercase font-bold text-emerald-100">Happening now</p>
                    <p className="text-xl font-bold mt-2">{PUBLIC_STAGE_NAMES[currentStage?.stageNumber] || 'Project update'}</p>
                    <p className="text-sm text-emerald-50 mt-2">
                      {currentStage?.publicUpdate || 'The project team has not posted a detailed update yet.'}
                    </p>
                  </div>
                  <div className="border-t border-white/20 pt-4 flex items-center gap-2 text-xs text-emerald-100">
                    <CalendarDays className="w-4 h-4 shrink-0" />
                    <span>Last project update: {formatDate(latestUpdate?.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6">
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#A45031]" />
                  <h3 className="text-base font-bold text-slate-900">Project steps</h3>
                </div>
                <ol className="mt-5 space-y-0">
                  {stages.map((stage, index) => {
                    const complete = stage.status === 'Completed';
                    const current = stage.stageNumber === currentStage?.stageNumber;
                    const StageIcon = complete ? CircleCheck : current ? CircleDashed : Clock;
                    return (
                      <li key={stage.stageNumber} className="relative flex gap-3 pb-5 last:pb-0">
                        {index < stages.length - 1 && <span className="absolute left-[9px] top-6 bottom-0 w-px bg-slate-200" />}
                        <StageIcon className={`w-5 h-5 shrink-0 relative z-10 ${complete ? 'text-emerald-600' : current ? 'text-[#A45031]' : 'text-slate-300'}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-800">{PUBLIC_STAGE_NAMES[stage.stageNumber] || stage.name}</p>
                            <span className="text-[11px] font-semibold text-slate-500">{complete ? 'Done' : current ? 'In progress' : stage.status === 'Blocked' ? 'Waiting' : 'Next'}</span>
                          </div>
                          <div className="h-1.5 mt-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${stage.status === 'Blocked' ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${stage.progress}%` }} />
                          </div>
                          {stage.publicUpdate && <p className="text-xs text-slate-500 mt-1.5">{stage.publicUpdate}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Essential services</h3>
                    <p className="text-xs text-slate-500 mt-1">These checks must pass before move-in can be considered.</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600">{activeProject.criticalVerifiedCount} of {activeProject.criticalTotalCount} ready</span>
                </div>
                <div className="mt-4 divide-y divide-slate-100">
                  {(activeProject.services || []).filter((service) => service.isCritical).map((service) => {
                    const status = simpleStatusText(service.status);
                    const ServiceIcon = CRITICAL_ICONS[service.key] || CheckCircle2;
                    const StatusIcon = status.Icon;
                    return (
                      <div key={service.key} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <ServiceIcon className="w-4 h-4 mt-0.5 shrink-0 text-[#A45031]" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800">{service.name}</p>
                              <p className="text-xs text-slate-600 mt-1">{service.publicUpdate}</p>
                              {service.verificationDate && <p className="text-[11px] text-slate-400 mt-1">Checked {formatDate(service.verificationDate)}</p>}
                            </div>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border shrink-0 ${status.cls}`}>
                            <StatusIcon className="w-3 h-3" />{status.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Check your household status</h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter the reference number on your project documents. No sign-in is needed.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleHouseholdLookup();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={hhInput}
                onChange={(e) => setHhInput(e.target.value)}
                aria-label="Household reference number"
                placeholder="Household reference (for example HH-SNC-001)"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600"
              />
            </div>
            <button
              type="submit"
              disabled={hhLoading}
              className="px-5 py-2.5 rounded-lg bg-[#183A38] hover:bg-[#24504D] text-white text-sm font-semibold shrink-0 disabled:opacity-60"
            >
              {hhLoading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Sample references:</span>
            {['HH-SNC-001', 'HH-SNC-002', 'HH-GWR-001', 'HH-LVR-001'].map((ref) => (
              <button
                key={ref}
                type="button"
                disabled={hhLoading}
                onClick={() => handleHouseholdLookup(ref)}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 font-mono text-slate-700 font-semibold"
              >
                {ref}
              </button>
            ))}
          </div>

          {hhError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {hhError}
            </div>
          )}

          {hhResult && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">Household {hhResult.household.householdRef}</p>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{hhResult.household.beneficiaryName}</h3>
                  <p className="text-xs text-slate-500 mt-1">Masked ID: {hhResult.household.maskedId}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full border text-xs font-bold ${
                  hhResult.projectGate?.isBlocked
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  {hhResult.projectGate?.isBlocked ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  {hhResult.projectGate?.isBlocked ? 'Project move-in is on hold' : 'Project ready for official review'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Assigned housing site</span>
                  <span className="font-semibold text-slate-800">{hhResult.household.projectName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Family documents</span>
                  <span className="font-semibold text-slate-800">{hhResult.household.verificationStatus}</span>
                  {hhResult.household.missingDocuments?.length > 0 && (
                    <span className="block text-xs text-red-700 mt-1">Still needed: {hhResult.household.missingDocuments.join(', ')}</span>
                  )}
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Family move-in status</span>
                  <span className="font-semibold text-slate-800">{hhResult.household.relocationStatus}</span>
                  <span className="block text-xs text-slate-500 mt-1">Household step {hhResult.household.rehabilitationStage} of 7</span>
                </div>
              </div>
              {hhResult.projectGate?.isBlocked && (
                <p className="text-xs text-slate-600 mt-4">
                  Your household status is separate from the site safety checks. Move-in dates can only be confirmed after the project clears its checks and the local authority issues an order.
                </p>
              )}
              <button
                type="button"
                onClick={() => setSelectedCode(hhResult.household.projectCode)}
                className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold text-[#A45031] hover:underline underline-offset-2"
              >
                View this site&apos;s updates <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-[#A45031]" />
              Send a concern
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Report a service problem at your housing site. Your message will be sent to the municipal team.
            </p>
          </div>

          <form onSubmit={handleConcernSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
            <div className="sm:col-span-4">
              <select
                value={concernForm.issueType}
                onChange={(e) => setConcernForm({ ...concernForm, issueType: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white text-sm"
              >
                <option>Water / Drainage</option>
                <option>Electricity / Street Light</option>
                <option>Road / Fire Access</option>
                <option>Document / Accessibility Help</option>
                <option>Other / Not listed</option>
              </select>
            </div>
            <div className="sm:col-span-6">
              <input
                type="text"
                required
                value={concernForm.description}
                onChange={(e) => setConcernForm({ ...concernForm, description: e.target.value })}
                placeholder="Describe the issue in simple words..."
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={concernLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-royal-600 hover:bg-royal-500 text-white font-semibold text-sm disabled:opacity-60"
              >
                {concernLoading ? 'Sending...' : 'Send'}
              </button>
            </div>
          </form>

          {concernSuccess && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              <p>{concernSuccess}</p>
              <p className="mt-2">Your tracking code: <strong className="font-mono text-sm">{trackingResult?.trackingCode}</strong></p>
            </div>
          )}
          {concernError && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {concernError}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Track a concern</h3>
              <p className="text-xs text-slate-500 mt-1">Use the AW- code from your confirmation to see the latest response.</p>
            </div>
            <form onSubmit={handleTrackConcern} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                aria-label="Concern tracking code"
                value={trackingInput}
                onChange={(event) => setTrackingInput(event.target.value)}
                placeholder="For example AW-12AB34CD56EF"
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="px-4 py-2 rounded-lg bg-[#183A38] hover:bg-[#24504D] text-white text-sm font-semibold disabled:opacity-60"
              >
                {trackingLoading ? 'Checking...' : 'Check progress'}
              </button>
            </form>
            {trackingError && <p role="alert" className="text-xs text-red-700">{trackingError}</p>}
            {trackingResult && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">{trackingResult.projectName} · {trackingResult.issueType}</p>
                    <p className="text-sm font-bold text-slate-900 mt-1">Report {trackingResult.trackingCode}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800">
                    {trackingResult.status}
                  </span>
                </div>
                <ol className="mt-4 space-y-3">
                  {trackingResult.updates.map((update, index) => (
                    <li key={`${update.status}-${update.updatedAt}`} className="flex gap-2.5 text-xs">
                      <span className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${index === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-[#DCE9E5] text-[#183A38]'}`}>
                        <CheckCircle2 className="w-3 h-3" />
                      </span>
                      <span>
                        <strong className="text-slate-800">{update.status}</strong>
                        <span className="block text-slate-600 mt-0.5">{update.message}</span>
                        <span className="block text-slate-400 mt-0.5">{formatDate(update.updatedAt)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

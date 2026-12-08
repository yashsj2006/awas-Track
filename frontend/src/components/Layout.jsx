import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Building2,
  Users,
  Bot,
  Calculator,
  ClipboardCheck,
  Bell,
  FileText,
  LogOut,
  ShieldCheck,
  RotateCcw,
  Menu,
  X,
  IndianRupee,
} from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import api from '../api/client';

const NAV_ITEMS = [
  { to: '/official', label: 'Overview Dashboard', icon: LayoutDashboard },
  { to: '/official/projects', label: 'Projects & Pre-Occupancy Gate', icon: Building2 },
  { to: '/official/gis-map', label: 'GIS Project Monitoring', icon: MapPin },
  { to: '/official/beneficiaries', label: 'Beneficiary Directory', icon: Users },
  { to: '/official/ai-audit', label: 'Human-in-Loop AI Audit', icon: Bot },
  { to: '/official/livelihood', label: 'Livelihood Suitability', icon: Calculator },
  { to: '/official/inspections', label: 'Inspections & Audit Trail', icon: ClipboardCheck },
  { to: '/official/alerts', label: 'Alert Centre', icon: Bell },
  { to: '/official/feasibility', label: 'Feasibility & Roadmap', icon: IndianRupee },
];

export default function Layout({ children, unreadAlerts = 0, onRefresh }) {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');

  const handleRoleSwitch = async (email) => {
    if (!import.meta.env.DEV || !import.meta.env.VITE_DEMO_PASSWORD) return;
    const result = await login(email, import.meta.env.VITE_DEMO_PASSWORD);
    if (!result.ok) {
      setActionFeedback(result.error);
      return;
    }
    setActionFeedback('');
    if (onRefresh) await onRefresh();
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await api.post('/projects/demo/reset');
      if (onRefresh) await onRefresh();
      setActionFeedback('Demonstration data has been reset.');
    } catch (error) {
      setActionFeedback(error.response?.data?.error || 'Unable to reset demonstration data.');
    } finally {
      setResetting(false);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#182B36] text-slate-100">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#C56A43] flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">AwasTrack</h1>
            <p className="text-[11px] text-blue-200 mt-1">Resettlement Assurance</p>
          </div>
        </div>
          <p className="text-[11px] text-slate-300 mt-3 leading-snug border-l-2 border-[#D99168] pl-2">
          "From Housing Completion to Human-Ready Rehabilitation."
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white border-l-2 border-[#E69B63] shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.to === '/alerts' && unreadAlerts > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                  {unreadAlerts}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 bg-black/15">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            Signed In Role
          </p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">{user?.name}</p>
          <p className="text-xs text-blue-200 truncate">{user?.roleLabel}</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-slate-100 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">
            <SidebarContent />
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                DEMO ENVIRONMENT · SAMPLE DATA
              </span>
              <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                ULB: {user?.ulb || 'Pune Metropolitan ULB (Demo)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
            >
              Citizen View
            </button>
            {DEMO_ACCOUNTS.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600">
              <span>Demo Role:</span>
              <select
                value={user?.email || ''}
                onChange={(e) => handleRoleSwitch(e.target.value)}
                className="border border-slate-300 rounded-md px-2 py-1 text-xs font-medium bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-600"
              >
                {DEMO_ACCOUNTS.map((acc) => (
                  <option key={acc.email} value={acc.email}>
                    {acc.shortRole} ({acc.name.split(' ')[0]})
                  </option>
                ))}
              </select>
            </div>
            )}

            {['super_admin', 'commissioner', 'department_officer', 'field_inspector'].includes(
              user?.role
            ) && (
              <button
                onClick={handleResetDemo}
                disabled={resetting}
                title="Reset sample projects back to initial state for live presentation"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>
            )}

            <button
              onClick={() => navigate('/official/alerts')}
              className="relative p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="Alert Centre"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadAlerts}
                </span>
              )}
            </button>
          </div>
        </header>

        {actionFeedback && (
          <div role="status" className="mx-4 mt-3 sm:mx-6 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
            {actionFeedback}
            <button onClick={() => setActionFeedback('')} className="ml-3 font-semibold underline underline-offset-2">
              Dismiss
            </button>
          </div>
        )}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>

        <footer className="bg-white border-t border-slate-200 px-6 py-3 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            AwasTrack | Seva Innovation Challenge 2026 — Urban Development Category (Proof of Concept)
          </span>
          <span>
            Statutory Notice: Final resettlement authorisation remains solely with the legally authorised ULB authority.
          </span>
        </footer>
      </div>
    </div>
  );
}

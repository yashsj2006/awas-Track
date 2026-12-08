import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, UserCheck, AlertCircle, Home } from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(
    import.meta.env.DEV ? 'commissioner@ulb.gov.in' : ''
  );
  const [password, setPassword] = useState(
    import.meta.env.DEV ? import.meta.env.VITE_DEMO_PASSWORD || '' : ''
  );
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const emailDomain = email.trim().toLowerCase().split('@').pop();
    if (!emailDomain?.endsWith('.gov.in') && !emailDomain?.endsWith('.nic.in')) {
      setError('Use an authorised government work email ending in .gov.in or .nic.in.');
      return;
    }
    const res = await login(email, password);
    if (res.ok) {
      navigate('/official');
    } else {
      setError(res.error);
    }
  };

  const quickLogin = async (demoEmail) => {
    if (!import.meta.env.DEV || !import.meta.env.VITE_DEMO_PASSWORD) return;
    setEmail(demoEmail);
    setPassword(import.meta.env.VITE_DEMO_PASSWORD);
    setError('');
    const res = await login(demoEmail, import.meta.env.VITE_DEMO_PASSWORD);
    if (res.ok) {
      navigate('/official');
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F2547] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Brand & Value Proposition */}
        <div className="lg:col-span-6 text-white space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-200">
            SEVA INNOVATION CHALLENGE 2026 — URBAN DEVELOPMENT
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-royal-600 flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">AwasTrack</h1>
              <p className="text-sm text-blue-200">
                End-to-End Redevelopment-to-Resettlement Assurance Platform
              </p>
            </div>
          </div>

          <p className="text-lg font-medium text-slate-100 border-l-4 border-royal-500 pl-4">
            "From Housing Completion to Human-Ready Rehabilitation."
          </p>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 text-sm text-slate-200">
            <p className="font-semibold text-white">Core Innovation: Pre-Occupancy Service Gating</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Housing redevelopment is never treated as complete merely because structural construction finishes.
              AwasTrack enforces verification of critical utilities (water, electricity, sewerage, road access, and fire safety)
              before a project becomes eligible for authorised resettlement review.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Citizen &amp; Family Readiness Check (No Login Required)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-6 bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">Governance Portal Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">
            Staff access is for authorised government personnel only. Use an official .gov.in or .nic.in work email.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Government Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0F2547] hover:bg-[#163566] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <span>{loading ? 'Signing in...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {import.meta.env.DEV && DEMO_ACCOUNTS.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-royal-600" />
              Local Demo Roles
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => quickLogin(acc.email)}
                  className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-royal-500 hover:bg-blue-50/40 transition-colors"
                >
                  <p className="text-xs font-semibold text-slate-900">{acc.shortRole}</p>
                  <p className="text-[11px] text-slate-500 truncate">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import OverviewDashboard from './pages/OverviewDashboard';
import ProjectsPage from './pages/ProjectsPage';
import GisMapPage from './pages/GisMapPage';
import BeneficiariesPage from './pages/BeneficiariesPage';
import AiAuditPage from './pages/AiAuditPage';
import LivelihoodPage from './pages/LivelihoodPage';
import InspectionsPage from './pages/InspectionsPage';
import AlertsPage from './pages/AlertsPage';
import FeasibilityPage from './pages/FeasibilityPage';
import CitizenPortal from './pages/CitizenPortal';
import api from './api/client';

function ProtectedWorkspace() {
  const { user, loading, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [overview, setOverview] = useState(null);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [aiFindings, setAiFindings] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [dataError, setDataError] = useState('');

  const fetchAll = useCallback(async () => {
    if (!user) return;
    const results = await Promise.allSettled([
      api.get('/projects'),
      api.get('/governance/overview'),
      api.get('/governance/beneficiaries'),
      api.get('/governance/ai-audit'),
      api.get('/governance/inspections'),
      api.get('/governance/audit-logs'),
      api.get('/governance/alerts'),
    ]);
    if (
      results.some(
        (result) => result.status === 'rejected' && result.reason.response?.status === 401
      )
    ) {
      logout();
      return;
    }

    const [pRes, oRes, bRes, aiRes, iRes, logRes, alRes] = results;
    if (pRes.status === 'fulfilled') setProjects(pRes.value.data.projects || []);
    if (oRes.status === 'fulfilled') setOverview(oRes.value.data);
    if (bRes.status === 'fulfilled') setBeneficiaries(bRes.value.data.beneficiaries || []);
    if (aiRes.status === 'fulfilled') setAiFindings(aiRes.value.data.findings || []);
    if (iRes.status === 'fulfilled') setInspections(iRes.value.data.inspections || []);
    if (logRes.status === 'fulfilled') setAuditLogs(logRes.value.data.logs || []);
    if (alRes.status === 'fulfilled') setAlerts(alRes.value.data.alerts || []);

    const failedRequests = results.filter((result) => result.status === 'rejected').length;
    setDataError(
      failedRequests
        ? `${failedRequests} dashboard data source${failedRequests === 1 ? '' : 's'} could not be loaded. Retry to refresh.`
        : ''
    );
  }, [user, logout]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-600">Checking your session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const unreadAlerts = alerts.filter((a) => !a.read).length;

  return (
    <Layout unreadAlerts={unreadAlerts} onRefresh={fetchAll}>
      {dataError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          <span>{dataError}</span>
          <button onClick={fetchAll} className="font-bold underline underline-offset-2">
            Retry
          </button>
        </div>
      )}
      <Routes>
        <Route
          path=""
          element={
            <OverviewDashboard
              projects={projects}
              overview={overview}
              alerts={alerts}
              auditLogs={auditLogs}
            />
          }
        />
        <Route
          path="projects"
          element={<ProjectsPage projects={projects} onRefresh={fetchAll} />}
        />
        <Route
          path="projects/:projectCode"
          element={<ProjectsPage projects={projects} onRefresh={fetchAll} />}
        />
        <Route path="gis-map" element={<GisMapPage projects={projects} />} />
        <Route
          path="beneficiaries"
          element={<BeneficiariesPage beneficiaries={beneficiaries} />}
        />
        <Route path="ai-audit" element={<AiAuditPage aiFindings={aiFindings} />} />
        <Route path="livelihood" element={<LivelihoodPage projects={projects} />} />
        <Route
          path="inspections"
          element={
            <InspectionsPage
              projects={projects}
              inspections={inspections}
              auditLogs={auditLogs}
              onRefresh={fetchAll}
            />
          }
        />
        <Route
          path="alerts"
          element={<AlertsPage alerts={alerts} onRefresh={fetchAll} />}
        />
        <Route path="feasibility" element={<FeasibilityPage />} />
        <Route path="*" element={<Navigate to="/official" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CitizenPortal />} />
          <Route path="/citizen" element={<CitizenPortal />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/official/*" element={<ProtectedWorkspace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

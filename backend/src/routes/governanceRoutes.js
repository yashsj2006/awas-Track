import express from 'express';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import {
  getAllProjects,
  getProjectByCode,
  getAllBeneficiaries,
  getAllInspections,
  createInspection,
  getAllAuditLogs,
  getAllAlerts,
  markAlertRead,
  getCitizenConcern,
  updateCitizenConcern,
} from '../services/dataStore.js';
import { runRuleBasedAudit } from '../services/aiAuditService.js';
import { calculateLivelihoodSuitability } from '../services/livelihoodService.js';

const router = express.Router();

// Overview Dashboard Aggregations
router.get('/overview', authenticate, async (req, res) => {
  try {
    const [projects, beneficiaries, inspections, alerts] = await Promise.all([
      getAllProjects(),
      getAllBeneficiaries(),
      getAllInspections(),
      getAllAlerts(),
    ]);

    const totalProjects = projects.length;
    const totalHouseholds = projects.reduce((sum, p) => sum + (p.householdsCount || 0), 0);
    const underConstruction = projects.filter((p) => p.constructionProgress < 100).length;
    const awaitingInspection = projects.filter((p) =>
      p.services.some((s) => s.status === 'Pending')
    ).length;
    const readyForReview = projects.filter(
      (p) => p.gateEvaluation?.gatingStatus === 'ELIGIBLE FOR AUTHORISED REVIEW'
    ).length;
    const criticalFailures = projects.reduce(
      (sum, p) =>
        sum +
        (p.gateEvaluation?.blockingServices?.filter((b) => b.status === 'Failed').length || 0),
      0
    );

    res.json({
      kpis: {
        totalProjects,
        totalHouseholds,
        underConstruction,
        awaitingInspection,
        readyForReview,
        criticalFailures,
      },
      unreadAlerts: alerts.filter((a) => !a.read).length,
      beneficiariesCount: beneficiaries.length,
      inspectionsCount: inspections.length,
      isDemoData: true,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load overview metrics', details: err.message });
  }
});

// Beneficiaries directory
router.get('/beneficiaries', authenticate, async (req, res) => {
  try {
    const beneficiaries = await getAllBeneficiaries();
    res.json({ beneficiaries, isDemoData: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load beneficiaries', details: err.message });
  }
});

// Human-in-the-loop AI Audit (rule-based fallback)
router.get('/ai-audit', authenticate, async (req, res) => {
  try {
    const [projects, beneficiaries, inspections] = await Promise.all([
      getAllProjects(),
      getAllBeneficiaries(),
      getAllInspections(),
    ]);
    const findings = runRuleBasedAudit(projects, beneficiaries, inspections);
    res.json({ findings, engine: 'Rule-Based Fallback', isDemoData: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to run audit analysis', details: err.message });
  }
});

// Livelihood suitability calculator
router.post('/livelihood/calculate', authenticate, (req, res) => {
  const result = calculateLivelihoodSuitability(req.body || {});
  res.json(result);
});

// Inspections
router.get('/inspections', authenticate, async (req, res) => {
  try {
    const inspections = await getAllInspections();
    res.json({ inspections, isDemoData: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load inspections', details: err.message });
  }
});

router.post(
  '/inspections',
  authenticate,
  authorizeRoles('super_admin', 'commissioner', 'department_officer', 'field_inspector'),
  async (req, res) => {
    try {
      const { projectCode, serviceKey, department, scheduledDate } = req.body || {};
      const parsedScheduleDate =
        typeof scheduledDate === 'string'
          ? new Date(`${scheduledDate}T00:00:00.000Z`)
          : null;
      const hasValidScheduleDate =
        parsedScheduleDate &&
        !Number.isNaN(parsedScheduleDate.getTime()) &&
        parsedScheduleDate.toISOString().slice(0, 10) === scheduledDate;
      if (
        typeof projectCode !== 'string' ||
        !projectCode.trim() ||
        typeof serviceKey !== 'string' ||
        !serviceKey.trim() ||
        typeof department !== 'string' ||
        !department.trim() ||
        typeof scheduledDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) ||
        !hasValidScheduleDate
      ) {
        return res.status(400).json({ error: 'Project, service, department, and a valid date are required.' });
      }

      if (scheduledDate < new Date().toISOString().slice(0, 10)) {
        return res.status(400).json({ error: 'Inspection date cannot be in the past.' });
      }

      const project = await getProjectByCode(projectCode.trim());
      if (!project) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      const service = project.services.find((item) => item.key === serviceKey.trim());
      if (!service) {
        return res.status(400).json({ error: 'Selected service does not belong to this project.' });
      }

      const inspection = await createInspection(
        {
          projectCode: project.projectCode,
          projectName: project.name,
          serviceKey: service.key,
          serviceName: service.name,
          department: department.trim(),
          scheduledDate,
          status: 'Scheduled',
        },
        req.user
      );
      res.status(201).json({ inspection });
    } catch (err) {
      res.status(500).json({ error: 'Failed to schedule inspection', details: err.message });
    }
  }
);

// Audit Logs
router.get('/audit-logs', authenticate, async (req, res) => {
  try {
    const logs = await getAllAuditLogs();
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load audit logs', details: err.message });
  }
});

// Alerts
router.get('/alerts', authenticate, async (req, res) => {
  try {
    const alerts = await getAllAlerts();
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load alerts', details: err.message });
  }
});

router.patch('/alerts/:id/read', authenticate, async (req, res) => {
  try {
    const alert = await markAlertRead(req.params.id);
    res.json({ alert });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark alert read', details: err.message });
  }
});

router.patch(
  '/concerns/:trackingCode/status',
  authenticate,
  authorizeRoles('super_admin', 'commissioner', 'department_officer', 'field_inspector'),
  async (req, res) => {
    try {
      const trackingCode = (req.params.trackingCode || '').trim().toUpperCase();
      const current = await getCitizenConcern(trackingCode);
      if (!current) return res.status(404).json({ error: 'Resident concern not found.' });

      const nextStatus = {
        Received: 'Assigned',
        Assigned: 'In progress',
        'In progress': 'Resolved',
      }[current.concernStatus];
      if (!nextStatus || req.body?.status !== nextStatus) {
        return res.status(409).json({ error: `This concern can only move to ${nextStatus || 'no further status'}.` });
      }

      const concern = await updateCitizenConcern(trackingCode, nextStatus, req.user);
      res.json({ concern: { trackingCode: concern.concernCode, status: concern.concernStatus } });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update resident concern', details: err.message });
    }
  }
);

export default router;

import express from 'express';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import {
  getAllProjects,
  getProjectByCode,
  updateServiceIndicator,
  resetDemoData,
} from '../services/dataStore.js';
import { calculateLivelihoodSuitability } from '../services/livelihoodService.js';

const router = express.Router();

// Get all projects with Pre-Occupancy Gating evaluation
router.get('/', authenticate, async (req, res) => {
  try {
    const projects = await getAllProjects();
    res.json({ projects, isDemoData: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load projects', details: err.message });
  }
});

// Get single project by projectCode
router.get('/:projectCode', authenticate, async (req, res) => {
  try {
    const project = await getProjectByCode(req.params.projectCode);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    const livelihood = calculateLivelihoodSuitability(project.livelihoodMetrics || {});
    res.json({ project, livelihood });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load project', details: err.message });
  }
});

// Update 12-Service Readiness Index indicator (RBAC enforced)
router.patch(
  '/:projectCode/services/:serviceKey',
  authenticate,
  authorizeRoles('super_admin', 'commissioner', 'department_officer', 'field_inspector'),
  async (req, res) => {
    try {
      const { status, evidenceNotes, notApplicableJustification, correctiveActionRequired } =
        req.body || {};
      const validStatuses = ['Verified', 'Pending', 'Failed', 'Not applicable'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }
      if (status === 'Not applicable' && (!notApplicableJustification || !notApplicableJustification.trim())) {
        return res.status(400).json({
          error: 'Authorised justification is required when marking an indicator Not applicable.',
        });
      }

      const updated = await updateServiceIndicator(
        req.params.projectCode,
        req.params.serviceKey,
        { status, evidenceNotes, notApplicableJustification, correctiveActionRequired },
        req.user
      );

      if (!updated) {
        return res.status(404).json({ error: 'Project or service indicator not found.' });
      }

      res.json({
        project: updated,
        message: 'Service indicator updated and Pre-Occupancy Gate re-evaluated.',
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update service indicator', details: err.message });
    }
  }
);

// Reset demo data for live presentation repeatability
router.post(
  '/demo/reset',
  authenticate,
  authorizeRoles('super_admin', 'commissioner', 'department_officer', 'field_inspector'),
  async (req, res) => {
    try {
      await resetDemoData();
      const projects = await getAllProjects();
      res.json({ message: 'Demonstration dataset reset to initial state.', projects });
    } catch (err) {
      res.status(500).json({ error: 'Failed to reset demo data', details: err.message });
    }
  }
);

export default router;

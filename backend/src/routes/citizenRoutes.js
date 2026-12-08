import express from 'express';
import {
  getAllProjects,
  getAllBeneficiaries,
  getProjectByCode,
  createCitizenConcern,
  getCitizenConcern,
} from '../services/dataStore.js';

const router = express.Router();
const CONCERN_ISSUE_TYPES = [
  'Water / Drainage',
  'Electricity / Street Light',
  'Road / Fire Access',
  'Document / Accessibility Help',
  'Other / Not listed',
];

function toPublicConcern(concern) {
  return {
    trackingCode: concern.concernCode,
    issueType: concern.issueType,
    projectName: concern.projectName,
    status: concern.concernStatus,
    submittedAt: concern.createdAt,
    updates: (concern.concernHistory || []).map((update) => ({
      status: update.status,
      message: update.message,
      updatedAt: update.updatedAt,
    })),
  };
}

function getPublicServiceUpdate(service) {
  if (service.status === 'Verified') {
    return `${service.name} has passed its latest safety check.`;
  }
  if (service.status === 'Failed') {
    return `A problem was found with ${service.name.toLowerCase()}. Repairs and a new check are needed.`;
  }
  if (service.status === 'Not applicable') {
    return 'This check is not required for this project.';
  }
  return `${service.name} is waiting for the required work or final inspection.`;
}

function getPublicStageUpdate(project, stage) {
  const outstandingServices = (project.services || []).filter(
    (service) => service.isCritical && !['Verified', 'Not applicable'].includes(service.status)
  );

  switch (stage.stageNumber) {
    case 1:
      return `The project includes ${project.householdsCount} households.`;
    case 2:
      return stage.status === 'Completed'
        ? 'Household document checks are complete.'
        : 'The project team is checking household details.';
    case 3:
      return stage.status === 'Completed'
        ? 'The housing plan has been reviewed and approved.'
        : 'The housing plan is being prepared for review.';
    case 4:
      return `Home construction is ${project.constructionProgress}% complete.`;
    case 5:
      return outstandingServices.length
        ? `Still to pass inspection: ${outstandingServices.map((service) => service.name).join(', ')}.`
        : 'All required essential services have passed their latest checks.';
    case 6:
      return stage.status === 'Completed'
        ? 'The final on-site safety inspection is complete.'
        : 'The final safety inspection follows completion of the essential service checks.';
    case 7:
      return outstandingServices.length
        ? `Move-in remains on hold until ${outstandingServices.map((service) => service.name).join(' and ')} pass inspection.`
        : 'Essential checks have passed; the local authority must issue the official move-in decision.';
    default:
      return '';
  }
}

// Public, jargon-free project readiness list for citizens
router.get('/projects', async (req, res) => {
  try {
    const projects = await getAllProjects();
    const publicProjects = projects.map((p) => ({
      projectCode: p.projectCode,
      name: p.name,
      ulb: p.ulb,
      zone: p.zone,
      ward: p.ward,
      householdsCount: p.householdsCount,
      constructionProgress: p.constructionProgress,
      gatingStatus: p.gateEvaluation?.gatingStatus || p.gatingStatus,
      isBlocked: p.gateEvaluation?.isBlocked ?? true,
      overallSriScore: p.gateEvaluation?.overallSriScore || 0,
      criticalVerifiedCount: p.gateEvaluation?.criticalVerifiedCount || 0,
      criticalTotalCount: p.gateEvaluation?.criticalTotalCount || 5,
      targetCompletionDate: p.targetCompletionDate,
      lifecycleStages: (p.lifecycleStages || []).map((stage) => ({
        stageNumber: stage.stageNumber,
        name: stage.name,
        status: stage.status,
        progress: stage.progress,
        updatedAt: stage.updatedAt,
        publicUpdate: getPublicStageUpdate(p, stage),
      })),
      services: (p.services || []).map((s) => ({
        key: s.key,
        number: s.number,
        name: s.name,
        isCritical: s.isCritical,
        status: s.status,
        verificationDate: s.verificationDate,
        publicUpdate: getPublicServiceUpdate(s),
      })),
      location: {
        lat: p.location?.lat,
        lng: p.location?.lng,
        address: p.location?.address,
      },
    }));
    res.json({ projects: publicProjects, isDemoData: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load public project readiness', details: err.message });
  }
});

// Public household status lookup by Household Reference (privacy-safe)
router.get('/household/:ref', async (req, res) => {
  try {
    const ref = (req.params.ref || '').trim().toUpperCase();
    const [beneficiaries, projects] = await Promise.all([
      getAllBeneficiaries(),
      getAllProjects(),
    ]);

    const household = beneficiaries.find((b) => b.householdRef.toUpperCase() === ref);
    if (!household) {
      return res.status(404).json({
        error: `No sample household found with reference "${ref}". Try HH-SNC-001, HH-GWR-001, or HH-LVR-001.`,
      });
    }

    const project = projects.find((p) => p.projectCode === household.projectCode);

    res.json({
      household: {
        householdRef: household.householdRef,
        beneficiaryName: household.beneficiaryName,
        maskedId: household.maskedId,
        projectCode: household.projectCode,
        projectName: household.projectName,
        verificationStatus: household.verificationStatus,
        rehabilitationStage: household.rehabilitationStage,
        relocationStatus: household.relocationStatus,
        missingDocuments: household.missingDocuments || [],
        accessibilityNeeds: household.accessibilityNeeds,
      },
      projectGate: project
        ? {
            gatingStatus: project.gateEvaluation?.gatingStatus,
            isBlocked: project.gateEvaluation?.isBlocked,
            blockingCount: project.gateEvaluation?.blockingServices?.length || 0,
          }
        : null,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to look up household', details: err.message });
  }
});

// Public concern progress lookup. The code is random and the response excludes report details.
router.get('/concerns/:trackingCode', async (req, res) => {
  try {
    const trackingCode = (req.params.trackingCode || '').trim().toUpperCase();
    if (!/^AW-[A-F0-9]{12}$/.test(trackingCode)) {
      return res.status(404).json({ error: 'Concern not found. Check the tracking code and try again.' });
    }
    const concern = await getCitizenConcern(trackingCode);
    if (!concern) {
      return res.status(404).json({ error: 'Concern not found. Check the tracking code and try again.' });
    }
    res.json({ concern: toPublicConcern(concern) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to look up concern status', details: err.message });
  }
});

// Resident concern submission -> routes to ULB Alert Centre
router.post('/concern', async (req, res) => {
  try {
    const { projectCode, projectName, issueType, description } = req.body || {};
    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ error: 'Please describe your concern before submitting.' });
    }
    if (description.trim().length > 1000) {
      return res.status(400).json({ error: 'Please keep your concern under 1,000 characters.' });
    }
    if (!CONCERN_ISSUE_TYPES.includes(issueType)) {
      return res.status(400).json({ error: 'Choose a valid concern type.' });
    }

    let project = null;
    if (projectCode) {
      project = await getProjectByCode(projectCode);
      if (!project) return res.status(400).json({ error: 'Selected project was not found.' });
    }

    const concern = await createCitizenConcern({
      title: `Citizen Feedback: ${issueType || 'Service Concern'}`,
      message: description.trim(),
      severity: 'warning',
      category: 'Citizen Feedback',
      issueType,
      projectCode: project?.projectCode || '',
      projectName: project?.name || 'General ULB Query',
    });
    res.status(201).json({
      message: 'Your report has been sent to the municipal team. Keep this code to check its progress.',
      concern: toPublicConcern(concern),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit concern', details: err.message });
  }
});

export default router;

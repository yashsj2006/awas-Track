import { isDBConnected } from '../config/db.js';
import { randomBytes } from 'node:crypto';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Beneficiary from '../models/Beneficiary.js';
import Inspection from '../models/Inspection.js';
import AuditLog from '../models/AuditLog.js';
import Alert from '../models/Alert.js';
import {
  DEMO_USERS,
  DEMO_PROJECTS,
  DEMO_BENEFICIARIES,
  DEMO_INSPECTIONS,
  DEMO_AUDIT_LOGS,
  DEMO_ALERTS,
} from '../seed/demoData.js';
import { evaluatePreOccupancyGate } from './gatingEngine.js';

// Deep clone helper for in-memory fallback mode
const clone = (data) => JSON.parse(JSON.stringify(data));

const memoryStore = {
  users: clone(DEMO_USERS).map((u, idx) => ({ _id: `usr-${idx + 1}`, ...u })),
  projects: clone(DEMO_PROJECTS).map((p, idx) => ({ _id: `prj-${idx + 1}`, ...p })),
  beneficiaries: clone(DEMO_BENEFICIARIES).map((b, idx) => ({ _id: `ben-${idx + 1}`, ...b })),
  inspections: clone(DEMO_INSPECTIONS).map((i, idx) => ({ _id: `ins-${idx + 1}`, ...i })),
  auditLogs: clone(DEMO_AUDIT_LOGS).map((a, idx) => ({ _id: `aud-${idx + 1}`, ...a })),
  alerts: clone(DEMO_ALERTS).map((al, idx) => ({ _id: `alt-${idx + 1}`, ...al })),
};

export async function seedDatabaseIfEmpty() {
  if (!isDBConnected()) return;
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.insertMany(DEMO_USERS);
  }
  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    await Project.insertMany(DEMO_PROJECTS);
  }
  const benCount = await Beneficiary.countDocuments();
  if (benCount === 0) {
    await Beneficiary.insertMany(DEMO_BENEFICIARIES);
  }
  const inspCount = await Inspection.countDocuments();
  if (inspCount === 0) {
    await Inspection.insertMany(DEMO_INSPECTIONS);
  }
  const logCount = await AuditLog.countDocuments();
  if (logCount === 0) {
    await AuditLog.insertMany(DEMO_AUDIT_LOGS);
  }
  const alertCount = await Alert.countDocuments();
  if (alertCount === 0) {
    await Alert.insertMany(DEMO_ALERTS);
  }
  console.log('[AwasTrack DB] Seed check complete.');
}

export async function resetDemoData() {
  if (isDBConnected()) {
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Beneficiary.deleteMany({}),
      Inspection.deleteMany({}),
      AuditLog.deleteMany({}),
      Alert.deleteMany({}),
    ]);
    await User.insertMany(DEMO_USERS);
    await Project.insertMany(DEMO_PROJECTS);
    await Beneficiary.insertMany(DEMO_BENEFICIARIES);
    await Inspection.insertMany(DEMO_INSPECTIONS);
    await AuditLog.insertMany(DEMO_AUDIT_LOGS);
    await Alert.insertMany(DEMO_ALERTS);
  } else {
    memoryStore.users = clone(DEMO_USERS).map((u, idx) => ({ _id: `usr-${idx + 1}`, ...u }));
    memoryStore.projects = clone(DEMO_PROJECTS).map((p, idx) => ({ _id: `prj-${idx + 1}`, ...p }));
    memoryStore.beneficiaries = clone(DEMO_BENEFICIARIES).map((b, idx) => ({
      _id: `ben-${idx + 1}`,
      ...b,
    }));
    memoryStore.inspections = clone(DEMO_INSPECTIONS).map((i, idx) => ({
      _id: `ins-${idx + 1}`,
      ...i,
    }));
    memoryStore.auditLogs = clone(DEMO_AUDIT_LOGS).map((a, idx) => ({
      _id: `aud-${idx + 1}`,
      ...a,
    }));
    memoryStore.alerts = clone(DEMO_ALERTS).map((al, idx) => ({ _id: `alt-${idx + 1}`, ...al }));
  }
}

export async function findUserByEmail(email) {
  if (isDBConnected()) {
    return User.findOne({ email: email.toLowerCase() }).lean();
  }
  return memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function getAllProjects() {
  const list = isDBConnected() ? await Project.find().lean() : memoryStore.projects;
  return list.map((p) => ({ ...p, gateEvaluation: evaluatePreOccupancyGate(p) }));
}

export async function getProjectByCode(projectCode) {
  const project = isDBConnected()
    ? await Project.findOne({ projectCode }).lean()
    : memoryStore.projects.find((p) => p.projectCode === projectCode);
  if (!project) return null;
  return { ...project, gateEvaluation: evaluatePreOccupancyGate(project) };
}

export async function updateServiceIndicator(projectCode, serviceKey, payload, actor) {
  let project;
  if (isDBConnected()) {
    project = await Project.findOne({ projectCode });
  } else {
    project = memoryStore.projects.find((p) => p.projectCode === projectCode);
  }
  if (!project) return null;

  const service = project.services.find((s) => s.key === serviceKey);
  if (!service) return null;

  const previousStatus = service.status;
  const previousGate = project.gatingStatus;

  service.status = payload.status;
  if (payload.status === 'Not applicable') {
    service.notApplicableJustification = payload.notApplicableJustification || '';
  } else {
    service.notApplicableJustification = '';
  }
  service.inspectorName = payload.inspectorName || actor.name;
  service.verificationDate = new Date();
  if (payload.evidenceNotes !== undefined) {
    service.evidenceNotes = payload.evidenceNotes;
  }
  if (payload.status === 'Verified') {
    service.correctiveActionRequired = '';
  } else if (payload.correctiveActionRequired !== undefined) {
    service.correctiveActionRequired = payload.correctiveActionRequired;
  }

  service.reverificationHistory = service.reverificationHistory || [];
  service.reverificationHistory.unshift({
    date: new Date(),
    previousStatus,
    newStatus: payload.status,
    actor: actor.name,
    actorRole: actor.roleLabel,
    note: payload.evidenceNotes || `Status changed from ${previousStatus} to ${payload.status}`,
  });

  const gateEval = evaluatePreOccupancyGate(project);
  project.gatingStatus = gateEval.gatingStatus;

  // Sync Stage 5 & Stage 7 in lifecycleStages
  const stage5 = project.lifecycleStages.find((st) => st.stageNumber === 5);
  if (stage5) {
    stage5.progress = gateEval.overallSriScore;
    stage5.status = gateEval.isBlocked ? 'Blocked' : 'Completed';
    stage5.updatedAt = new Date();
  }
  const stage7 = project.lifecycleStages.find((st) => st.stageNumber === 7);
  if (stage7) {
    stage7.status = gateEval.isBlocked ? 'Blocked' : 'In Progress';
    stage7.progress = gateEval.isBlocked ? 0 : 90;
    stage7.updatedAt = new Date();
  }

  if (isDBConnected()) {
    await project.save();
  }

  // Record Audit Logs
  await createAuditLog({
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.roleLabel,
    action: 'SRI_STATUS_UPDATED',
    entityType: 'ServiceIndicator',
    entityId: `${projectCode}:${serviceKey}`,
    projectName: project.name,
    details: `${service.name} updated from ${previousStatus} to ${payload.status}. ${payload.evidenceNotes || ''}`.trim(),
    previousValue: previousStatus,
    newValue: payload.status,
  });

  if (previousGate !== gateEval.gatingStatus) {
    await createAuditLog({
      actorName: 'Pre-Occupancy Gate Engine',
      actorEmail: 'system@awastrack.gov.in',
      actorRole: 'Automated Gating Rule',
      action: 'GATE_STATUS_CHANGED',
      entityType: 'Project',
      entityId: projectCode,
      projectName: project.name,
      details: `Pre-Occupancy Gate transitioned from ${previousGate} to ${gateEval.gatingStatus}.`,
      previousValue: previousGate,
      newValue: gateEval.gatingStatus,
    });

    await createAlert({
      title: `Gate Status Changed: ${project.name}`,
      message: `Pre-Occupancy Resettlement Gate is now ${gateEval.gatingStatus}.`,
      severity: gateEval.isBlocked ? 'critical' : 'success',
      category: 'Gate Status Change',
      projectCode,
      projectName: project.name,
    });
  }

  const plain = isDBConnected() ? project.toObject() : project;
  return { ...plain, gateEvaluation: gateEval };
}

export async function getAllBeneficiaries() {
  return isDBConnected() ? Beneficiary.find().lean() : memoryStore.beneficiaries;
}

export async function updateBeneficiaryStatus(householdRef, payload, actor) {
  let ben;
  if (isDBConnected()) {
    ben = await Beneficiary.findOne({ householdRef });
  } else {
    ben = memoryStore.beneficiaries.find((b) => b.householdRef === householdRef);
  }
  if (!ben) return null;

  const prevStatus = ben.verificationStatus;
  if (payload.verificationStatus) ben.verificationStatus = payload.verificationStatus;
  if (payload.duplicateFlag !== undefined) ben.duplicateFlag = payload.duplicateFlag;
  if (payload.verificationStatus === 'Verified') {
    ben.documentsSubmitted = true;
    ben.missingDocuments = [];
    ben.duplicateFlag = false;
  }

  if (isDBConnected()) {
    await ben.save();
  }

  await createAuditLog({
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.roleLabel,
    action: 'BENEFICIARY_VERIFICATION_UPDATED',
    entityType: 'Beneficiary',
    entityId: householdRef,
    projectName: ben.projectName,
    details: `Beneficiary ${householdRef} (${ben.beneficiaryName}) verification updated from ${prevStatus} to ${ben.verificationStatus}.`,
    previousValue: prevStatus,
    newValue: ben.verificationStatus,
  });

  return isDBConnected() ? ben.toObject() : ben;
}

export async function getAllInspections() {
  return isDBConnected()
    ? Inspection.find().sort({ createdAt: -1 }).lean()
    : memoryStore.inspections;
}

export async function createInspection(data, actor) {
  const inspectionCode = `INSP-2026-${Math.floor(100 + Math.random() * 899)}`;
  const record = {
    inspectionCode,
    ...data,
    inspectorName: data.inspectorName || actor.name,
  };
  let saved;
  if (isDBConnected()) {
    saved = await Inspection.create(record);
  } else {
    saved = { _id: `ins-${Date.now()}`, ...record };
    memoryStore.inspections.unshift(saved);
  }
  await createAuditLog({
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.roleLabel,
    action: 'INSPECTION_SCHEDULED',
    entityType: 'Inspection',
    entityId: inspectionCode,
    projectName: data.projectName,
    details: `Scheduled ${data.serviceName} inspection for ${data.scheduledDate} (${data.department}).`,
    previousValue: '',
    newValue: data.status || 'Scheduled',
  });
  return saved;
}

export async function updateInspectionResult(inspectionCode, payload, actor) {
  let ins;
  if (isDBConnected()) {
    ins = await Inspection.findOne({ inspectionCode });
  } else {
    ins = memoryStore.inspections.find((i) => i.inspectionCode === inspectionCode);
  }
  if (!ins) return null;

  const prevStatus = ins.status;
  ins.status = payload.status || ins.status;
  ins.findings = payload.findings !== undefined ? payload.findings : ins.findings;
  ins.correctiveAction =
    payload.correctiveAction !== undefined ? payload.correctiveAction : ins.correctiveAction;
  ins.evidenceRef = payload.evidenceRef !== undefined ? payload.evidenceRef : ins.evidenceRef;
  if (['Passed', 'Failed'].includes(ins.status)) {
    ins.completedDate = new Date().toISOString().slice(0, 10);
  }

  if (isDBConnected()) {
    await ins.save();
  }

  // Sync with project SRI indicator if Passed or Failed
  if (ins.projectCode && ins.serviceKey && ['Passed', 'Failed'].includes(ins.status)) {
    const mappedStatus = ins.status === 'Passed' ? 'Verified' : 'Failed';
    await updateServiceIndicator(
      ins.projectCode,
      ins.serviceKey,
      {
        status: mappedStatus,
        evidenceNotes: ins.findings || `Inspection ${inspectionCode} marked ${ins.status}.`,
        correctiveActionRequired: ins.correctiveAction || '',
      },
      actor
    );
  }

  await createAuditLog({
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.roleLabel,
    action: 'INSPECTION_RESULT_RECORDED',
    entityType: 'Inspection',
    entityId: inspectionCode,
    projectName: ins.projectName,
    details: `Inspection ${inspectionCode} (${ins.serviceName}) updated from ${prevStatus} to ${ins.status}.`,
    previousValue: prevStatus,
    newValue: ins.status,
  });

  return isDBConnected() ? ins.toObject() : ins;
}

export async function getAllAuditLogs() {
  if (isDBConnected()) {
    return AuditLog.find().sort({ timestamp: -1 }).limit(100).lean();
  }
  return [...memoryStore.auditLogs].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
}

export async function createAuditLog(entry) {
  const log = { timestamp: new Date(), ...entry };
  if (isDBConnected()) {
    return AuditLog.create(log);
  }
  const mem = { _id: `aud-${Date.now()}-${Math.random()}`, ...log };
  memoryStore.auditLogs.unshift(mem);
  return mem;
}

export async function getAllAlerts() {
  if (isDBConnected()) {
    return Alert.find().sort({ createdAt: -1 }).lean();
  }
  return [...memoryStore.alerts].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

export async function createAlert(entry) {
  const alert = { read: false, createdAt: new Date(), ...entry };
  if (isDBConnected()) {
    return Alert.create(alert);
  }
  const mem = { _id: `alt-${Date.now()}-${Math.random()}`, ...alert };
  memoryStore.alerts.unshift(mem);
  return mem;
}

export async function createCitizenConcern(entry) {
  const now = new Date();
  const concern = await createAlert({
    ...entry,
    concernCode: `AW-${randomBytes(6).toString('hex').toUpperCase()}`,
    concernStatus: 'Received',
    concernHistory: [
      { status: 'Received', message: 'Your report has been received.', updatedAt: now },
    ],
  });

  await createAuditLog({
    actorName: 'Resident',
    actorEmail: '',
    actorRole: 'Public resident',
    action: 'CITIZEN_CONCERN_RECEIVED',
    entityType: 'CitizenConcern',
    entityId: concern.concernCode,
    projectName: concern.projectName,
    details: `A resident submitted a ${concern.issueType} concern.`,
    previousValue: '',
    newValue: 'Received',
  });

  return concern;
}

export async function getCitizenConcern(concernCode) {
  const code = concernCode.toUpperCase();
  if (isDBConnected()) {
    return Alert.findOne({ concernCode: code }).lean();
  }
  return memoryStore.alerts.find((alert) => alert.concernCode === code) || null;
}

export async function updateCitizenConcern(concernCode, status, actor) {
  const code = concernCode.toUpperCase();
  const messageByStatus = {
    Assigned: 'The municipal team has assigned your report for follow-up.',
    'In progress': 'The municipal team is working on your report.',
    Resolved: 'The municipal team has marked your report as resolved.',
  };
  let concern;

  if (isDBConnected()) {
    concern = await Alert.findOne({ concernCode: code });
  } else {
    concern = memoryStore.alerts.find((alert) => alert.concernCode === code);
  }
  if (!concern) return null;

  const previousStatus = concern.concernStatus;
  concern.concernStatus = status;
  concern.concernHistory = concern.concernHistory || [];
  concern.concernHistory.push({
    status,
    message: messageByStatus[status],
    updatedAt: new Date(),
  });
  concern.read = false;

  if (isDBConnected()) await concern.save();

  await createAuditLog({
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.roleLabel,
    action: 'CITIZEN_CONCERN_STATUS_UPDATED',
    entityType: 'CitizenConcern',
    entityId: code,
    projectName: concern.projectName,
    details: `Resident concern status changed from ${previousStatus} to ${status}.`,
    previousValue: previousStatus,
    newValue: status,
  });

  return isDBConnected() ? concern.toObject() : concern;
}

export async function markAlertRead(id) {
  if (isDBConnected()) {
    return Alert.findByIdAndUpdate(id, { read: true }, { new: true }).lean();
  }
  const found = memoryStore.alerts.find((a) => a._id === id);
  if (found) found.read = true;
  return found;
}

export async function markAllAlertsRead() {
  if (isDBConnected()) {
    await Alert.updateMany({ read: false }, { read: true });
    return Alert.find().sort({ createdAt: -1 }).lean();
  }
  memoryStore.alerts.forEach((a) => {
    a.read = true;
  });
  return memoryStore.alerts;
}

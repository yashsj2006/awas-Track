/**
 * Pre-Occupancy Service Gating Engine
 *
 * Core Safeguard Rule:
 *   IF any mandatory critical service is not Verified (or Not applicable with authorised justification):
 *     RESETTLEMENT STATUS = BLOCKED
 *   ELSE:
 *     RESETTLEMENT STATUS = ELIGIBLE FOR AUTHORISED REVIEW
 *
 * Never allows an average readiness score to override a failed or pending critical indicator.
 * AwasTrack does NOT independently grant statutory resettlement approval.
 */

export const CRITICAL_SERVICE_KEYS = [
  'drinking_water',
  'electricity',
  'sewerage',
  'road_access',
  'fire_access',
];

export function evaluatePreOccupancyGate(project) {
  const services = project.services || [];
  const criticalServices = services.filter(
    (s) => s.isCritical || CRITICAL_SERVICE_KEYS.includes(s.key)
  );

  const blockingServices = criticalServices
    .filter((s) => s.status !== 'Verified')
    .map((s) => ({
      key: s.key,
      number: s.number,
      name: s.name,
      status: s.status,
      responsibleDepartment: s.responsibleDepartment,
      correctiveActionRequired:
        s.correctiveActionRequired ||
        `Complete field verification and resolve ${s.status.toLowerCase()} status for ${s.name}.`,
      evidenceNotes: s.evidenceNotes || '',
    }));

  const applicableServices = services.filter((s) => s.status !== 'Not applicable');
  const verifiedCount = applicableServices.filter((s) => s.status === 'Verified').length;
  const overallSriScore =
    applicableServices.length > 0
      ? Math.round((verifiedCount / applicableServices.length) * 100)
      : 0;

  const criticalVerifiedCount = criticalServices.filter((s) => s.status === 'Verified').length;
  const isBlocked = blockingServices.length > 0;

  const gatingStatus = isBlocked ? 'BLOCKED' : 'ELIGIBLE FOR AUTHORISED REVIEW';

  return {
    gatingStatus,
    isBlocked,
    overallSriScore,
    criticalVerifiedCount,
    criticalTotalCount: criticalServices.length,
    verifiedCount,
    totalApplicableCount: applicableServices.length,
    blockingServices,
    statutoryNotice:
      'AwasTrack provides pre-occupancy technical verification only. Statutory resettlement authorisation remains solely with the legally authorised Municipal Commissioner / ULB Authority.',
  };
}

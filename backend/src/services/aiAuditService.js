/**
 * Human-in-the-Loop AI Audit Engine (Transparent Rule-Based Fallback)
 *
 * Clearly labelled as a deterministic rule-based audit engine when no external LLM API is configured.
 * AI never independently approves or rejects a family's resettlement.
 */

import { evaluatePreOccupancyGate } from './gatingEngine.js';

export function runRuleBasedAudit(projects, beneficiaries, inspections) {
  const findings = [];

  for (const project of projects) {
    const gate = evaluatePreOccupancyGate(project);
    const projBeneficiaries = beneficiaries.filter((b) => b.projectCode === project.projectCode);
    const projInspections = inspections.filter((i) => i.projectCode === project.projectCode);

    const reasons = [];
    const evidence = [];
    const suggestedActions = [];
    let riskScore = 10; // baseline governance monitoring score

    // 1. High construction progress with failed/pending critical utilities
    if (project.constructionProgress >= 80 && gate.isBlocked) {
      const failedCrit = gate.blockingServices.filter((b) => b.status === 'Failed');
      const pendingCrit = gate.blockingServices.filter((b) => b.status === 'Pending');
      if (failedCrit.length > 0) {
        riskScore += 35;
        reasons.push(
          `High construction completion (${project.constructionProgress}%) despite ${failedCrit.length} failed critical service(s)`
        );
        evidence.push(
          `Critical failure(s): ${failedCrit.map((f) => `${f.name} (${f.responsibleDepartment})`).join(', ')}`
        );
        suggestedActions.push(
          `Enforce Pre-Occupancy Gate lock and assign urgent remediation to ${failedCrit.map((f) => f.responsibleDepartment).join(', ')}.`
        );
      }
      if (pendingCrit.length > 0) {
        riskScore += 18;
        reasons.push(
          `${pendingCrit.length} critical service(s) still pending verification near project completion`
        );
        evidence.push(`Pending critical check(s): ${pendingCrit.map((p) => p.name).join(', ')}`);
        suggestedActions.push('Schedule mandatory field re-inspection before occupancy review.');
      }
    }

    // 2. Duplicate beneficiary flags
    const duplicates = projBeneficiaries.filter((b) => b.duplicateFlag);
    if (duplicates.length > 0) {
      riskScore += 22;
      reasons.push(`${duplicates.length} potential duplicate beneficiary record(s) detected`);
      evidence.push(
        `Flagged household ref(s): ${duplicates.map((d) => d.householdRef).join(', ')}`
      );
      suggestedActions.push(
        'Conduct human-in-the-loop biometric/document cross-check with ULB Housing Cell.'
      );
    }

    // 3. Missing documentation
    const missingDocs = projBeneficiaries.filter(
      (b) => !b.documentsSubmitted || (b.missingDocuments && b.missingDocuments.length > 0)
    );
    if (missingDocs.length > 0) {
      riskScore += 14;
      reasons.push(`${missingDocs.length} household(s) have incomplete verification documents`);
      evidence.push(
        `Households: ${missingDocs.map((m) => `${m.householdRef} (${(m.missingDocuments || []).join(', ') || 'Pending KYC'})`).join('; ')}`
      );
      suggestedActions.push('Collect missing allotment/KYC records via ward facilitation camp.');
    }

    // 4. Failed or overdue inspections
    const failedInspections = projInspections.filter(
      (i) => i.status === 'Failed' || i.status === 'Re-inspection Required'
    );
    if (failedInspections.length > 0) {
      riskScore += 15;
      reasons.push(`${failedInspections.length} inspection(s) require corrective re-verification`);
      evidence.push(
        `Inspection IDs: ${failedInspections.map((i) => `${i.inspectionCode} (${i.serviceName})`).join(', ')}`
      );
      suggestedActions.push('Track departmental corrective action closure and upload site evidence.');
    }

    // Cap at 100
    riskScore = Math.min(100, riskScore);

    if (reasons.length === 0) {
      reasons.push('All critical services verified and beneficiary records consistent.');
      evidence.push(`SRI critical verification: ${gate.criticalVerifiedCount}/${gate.criticalTotalCount} passed.`);
      suggestedActions.push('Ready for Municipal Commissioner statutory review.');
    }

    findings.push({
      projectCode: project.projectCode,
      projectName: project.name,
      riskScore,
      riskLevel: riskScore >= 65 ? 'High' : riskScore >= 35 ? 'Moderate' : 'Low',
      gatingStatus: gate.gatingStatus,
      reasons,
      evidence,
      suggestedActions,
      engineMode: 'Transparent Rule-Based Fallback (No External LLM Configured)',
      humanOversightNotice:
        'Advisory only: AI/rule indicators assist officials and never independently approve or reject resettlement.',
    });
  }

  return findings;
}

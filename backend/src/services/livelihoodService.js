/**
 * Livelihood-Aware Suitability Calculator
 *
 * Evaluates relocation suitability across 5 weighted dimensions:
 *  - Distance to employment (25%)
 *  - Public transport connectivity (25%)
 *  - Access to education (15%)
 *  - Healthcare accessibility (15%)
 *  - Essential service availability (20%)
 *
 * Disclaimer: Provides an indicative pre-relocation suitability assessment to help officials
 * identify potential livelihood disruption. Does not guarantee livelihood preservation.
 */

export function calculateLivelihoodSuitability(metrics) {
  const {
    avgDistanceToEmploymentKm = 3.5,
    publicTransportScore = 70,
    educationAccessScore = 75,
    healthcareAccessScore = 72,
    essentialServicesScore = 65,
  } = metrics;

  // Convert distance (km) to 0-100 score: <=1km = 100, >=12km = 15
  const distanceScore = Math.max(
    15,
    Math.min(100, Math.round(100 - (avgDistanceToEmploymentKm - 1) * 7.7))
  );

  const weightedScore = Math.round(
    distanceScore * 0.25 +
      publicTransportScore * 0.25 +
      educationAccessScore * 0.15 +
      healthcareAccessScore * 0.15 +
      essentialServicesScore * 0.2
  );

  let rating = 'Moderate Suitability';
  let disruptionRisk = 'Moderate';
  if (weightedScore >= 80) {
    rating = 'High Suitability';
    disruptionRisk = 'Low';
  } else if (weightedScore < 55) {
    rating = 'Low Suitability — High Disruption Risk';
    disruptionRisk = 'High';
  }

  const advisories = [];
  if (avgDistanceToEmploymentKm > 5) {
    advisories.push(
      `Average commute (${avgDistanceToEmploymentKm} km) may increase daily transport expense for informal-sector earners.`
    );
  }
  if (publicTransportScore < 65) {
    advisories.push('Feeder bus / last-mile transit frequency should be augmented prior to handover.');
  }
  if (essentialServicesScore < 70) {
    advisories.push('Essential utility readiness is below optimal threshold for household stability.');
  }
  if (advisories.length === 0) {
    advisories.push('Commute, transit, and social infrastructure indicators are within acceptable range.');
  }

  return {
    overallScore: weightedScore,
    rating,
    disruptionRisk,
    breakdown: {
      employmentProximityScore: distanceScore,
      publicTransportScore,
      educationAccessScore,
      healthcareAccessScore,
      essentialServicesScore,
    },
    advisories,
    disclaimer:
      'Indicative planning metric only. This calculator helps officials flag potential livelihood disruption before relocation and does not guarantee livelihood preservation.',
  };
}

/**
 * Daily water-goal calculator.
 *
 * Ported from the standalone waterCalc tool (github.com/sbozzone/waterCalc):
 * a weight × gender-factor base for ages 14+, plus activity and climate
 * adjustments, with fixed age-band targets for children. Pure and
 * deterministic — all results are in fluid ounces (the app stores ml, so the
 * UI converts on apply).
 *
 * Note: the source tool also collects height, but never uses it in the
 * calculation, so it is intentionally omitted here.
 */

export type CalcGender = 'male' | 'female';
export type CalcActivity = 'sedentary' | 'light' | 'moderate' | 'high' | 'extreme';
export type CalcClimate = 'tropical' | 'temperate' | 'cold';

export interface GoalCalcInput {
  /** Age in years. */
  age: number;
  gender: CalcGender;
  /** Body weight in pounds (only used for ages 14+). */
  weightLb: number;
  activity: CalcActivity;
  climate: CalcClimate;
}

export interface GoalCalcResult {
  /** Concrete recommended target in ounces, suitable for applying as a goal. */
  recommendedOz: number;
  /** Human-readable target (may be a range, e.g. "56–64 oz"). */
  display: string;
  /** Whether activity/climate/weight inputs influenced the result (ages 14+). */
  weightBased: boolean;
  /** Labelled notes describing how the number was derived. */
  breakdown: Array<[string, string]>;
}

/** Ounces added per weekly activity level. */
export const ACTIVITY_OUNCES: Record<CalcActivity, number> = {
  sedentary: 0,
  light: 6,
  moderate: 12,
  high: 24,
  extreme: 32,
};

export const ACTIVITY_LABELS: Record<CalcActivity, string> = {
  sedentary: 'Sedentary — little or no exercise',
  light: 'Light — exercise 1–3×/week',
  moderate: 'Moderate — exercise 3–5×/week',
  high: 'High — exercise 6–7×/week',
  extreme: 'Extreme — very heavy exercise or job',
};

/** Ounces added for climate. */
export const CLIMATE_OUNCES: Record<CalcClimate, number> = {
  tropical: 12,
  temperate: 0,
  cold: 0,
};

export const CLIMATE_LABELS: Record<CalcClimate, string> = {
  tropical: 'Tropical',
  temperate: 'Temperate',
  cold: 'Cold',
};

const GENDER_FACTOR: Record<CalcGender, number> = { male: 0.67, female: 0.5 };

function childResult(oz: number, band: string): GoalCalcResult {
  return {
    recommendedOz: oz,
    display: `${oz} oz`,
    weightBased: false,
    breakdown: [
      ['Age band', band],
      ['Formula', 'Fixed target'],
      ['Activity', 'Not applied'],
      ['Climate', 'Not applied'],
    ],
  };
}

/**
 * Compute a recommended daily intake in ounces. Ages under 14 use fixed
 * age-band targets; ages 14+ use weight × gender factor + activity + climate.
 */
export function calculateDailyGoalOz(input: GoalCalcInput): GoalCalcResult {
  const { age } = input;

  if (age < 1) {
    return {
      recommendedOz: 8,
      display: '4–8 oz',
      weightBased: false,
      breakdown: [
        ['Age band', 'Under 1'],
        ['Formula', 'Fixed range'],
        ['Activity', 'Not applied'],
        ['Climate', 'Not applied'],
      ],
    };
  }
  if (age < 4) return childResult(32, '1–3');
  if (age < 9) return childResult(40, '4–8');
  if (age < 14) {
    return {
      recommendedOz: 64,
      display: '56–64 oz',
      weightBased: false,
      breakdown: [
        ['Age band', '9–13'],
        ['Formula', 'Fixed range'],
        ['Activity', 'Not applied'],
        ['Climate', 'Not applied'],
      ],
    };
  }

  const factor = GENDER_FACTOR[input.gender];
  const base = input.weightLb * factor;
  const activityOz = ACTIVITY_OUNCES[input.activity];
  const climateOz = CLIMATE_OUNCES[input.climate];
  const total = Math.ceil(base + activityOz + climateOz);

  return {
    recommendedOz: total,
    display: `${total} oz`,
    weightBased: true,
    breakdown: [
      ['Base (weight × factor)', `${Math.ceil(base)} oz`],
      ['Activity', `+${activityOz} oz`],
      ['Climate', `+${climateOz} oz`],
      ['Gender factor', factor.toFixed(2)],
    ],
  };
}

/** Validate calculator inputs the same way the source tool did. */
export function isValidCalcInput(
  age: number,
  weightLb: number,
): { ageOk: boolean; weightOk: boolean } {
  const ageOk = Number.isInteger(age) && age >= 0 && age <= 120;
  // Weight only matters for ages 14+.
  const weightOk = age < 14 || (Number.isInteger(weightLb) && weightLb > 0 && weightLb <= 1000);
  return { ageOk, weightOk };
}

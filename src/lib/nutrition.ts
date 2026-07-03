import type { ActivityLevel, Sex } from "./types";

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** Mifflin-St Jeor式によるBMR(基礎代謝量, kcal/日) */
export function calcBMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

/** TDEE(1日の総消費カロリー, kcal/日) = BMR × 活動係数 */
export function calcTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[activityLevel];
}

/**
 * 目標体重との差に応じた目安摂取カロリー。
 * 減量方向: TDEE-500kcal(週あたり約0.5kgの減量ペースの目安)
 * 増量方向: TDEE+300kcal / 維持: TDEEそのまま
 */
export function calcTargetCalories(
  tdee: number,
  currentWeightKg: number,
  targetWeightKg: number,
): number {
  if (targetWeightKg < currentWeightKg - 0.1) return tdee - 500;
  if (targetWeightKg > currentWeightKg + 0.1) return tdee + 300;
  return tdee;
}

export interface PFCTargets {
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/** 目標カロリーからPFC(たんぱく質/脂質/炭水化物)の目安量(g)を算出する */
export function calcPFCTargets(targetCalories: number): PFCTargets {
  const proteinRatio = 0.175; // 15-20%の中間
  const fatRatio = 0.25; // 20-30%の中間
  const carbsRatio = 0.575; // 50-65%の中間

  return {
    proteinG: (targetCalories * proteinRatio) / 4,
    fatG: (targetCalories * fatRatio) / 9,
    carbsG: (targetCalories * carbsRatio) / 4,
  };
}

/** BMI(体格指数) */
export function calcBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/** 日本肥満学会の基準によるBMI判定 */
export function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "低体重";
  if (bmi < 25) return "普通体重";
  if (bmi < 30) return "肥満(1度)";
  if (bmi < 35) return "肥満(2度)";
  if (bmi < 40) return "肥満(3度)";
  return "肥満(4度)";
}

export type ExerciseLevel = "light" | "moderate" | "intense";

export interface ExerciseOption {
  level: ExerciseLevel;
  levelLabel: string;
  activityLabel: string;
  met: number;
  minutes: number;
}

const EXERCISE_MENU: Array<{
  level: ExerciseLevel;
  levelLabel: string;
  activityLabel: string;
  met: number;
}> = [
  { level: "light", levelLabel: "軽め", activityLabel: "ウォーキング", met: 3.5 },
  { level: "moderate", levelLabel: "標準", activityLabel: "ジョギング", met: 7.0 },
  { level: "intense", levelLabel: "しっかり", activityLabel: "ランニング", met: 10.0 },
];

/**
 * 超過カロリーを消費するために必要な運動時間(分)を、
 * 軽め/標準/しっかりの3パターンで算出する。
 * 消費kcal = MET × 体重(kg) × 時間(h) の式を時間について解いている。
 */
export function getExerciseSuggestions(excessKcal: number, weightKg: number): ExerciseOption[] {
  return EXERCISE_MENU.map((menu) => {
    const kcalPerMinute = (menu.met * weightKg) / 60;
    const minutes = kcalPerMinute > 0 ? excessKcal / kcalPerMinute : 0;
    return { ...menu, minutes: Math.max(0, Math.round(minutes)) };
  });
}

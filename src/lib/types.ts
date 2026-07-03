export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

export interface Profile {
  id: string;
  height_cm: number;
  weight_kg: number;
  target_weight_kg: number;
  age: number;
  sex: Sex;
  activity_level: ActivityLevel;
  created_at: string;
  updated_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  recorded_at: string;
  created_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_type: MealType;
  photo_path: string;
  dish_name: string | null;
  calories: number | null;
  protein_g: number | null;
  fat_g: number | null;
  carbs_g: number | null;
  ingredients: string[];
  deficient_nutrients: string[];
  suggested_foods: string[];
  ai_raw: unknown;
  is_edited: boolean;
  eaten_at: string;
  created_at: string;
  updated_at: string;
}

export interface MealAnalysis {
  dish_name: string;
  ingredients: string[];
  calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  deficient_nutrients: string[];
  suggested_foods: string[];
}

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "朝食",
  lunch: "昼食",
  dinner: "夕食",
  snack: "間食",
};

export const SEX_LABELS: Record<Sex, string> = {
  male: "男性",
  female: "女性",
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: "座り仕事中心・ほぼ運動しない",
  light: "軽い運動を週1〜3回",
  moderate: "中程度の運動を週3〜5回",
  active: "激しい運動を週6〜7回",
  very_active: "非常に激しい運動・肉体労働",
};

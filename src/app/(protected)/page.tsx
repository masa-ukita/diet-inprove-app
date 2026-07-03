import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  calcBMR,
  calcPFCTargets,
  calcTDEE,
  calcTargetCalories,
  getExerciseSuggestions,
} from "@/lib/nutrition";
import CalorieSummary from "@/components/CalorieSummary";
import PFCBars from "@/components/PFCBars";
import ExerciseSuggestions from "@/components/ExerciseSuggestions";
import BmiBadge from "@/components/BmiBadge";
import { PlusIcon } from "@/components/icons";
import type { Meal, Profile } from "@/lib/types";

function startOfTodayISO() {
  return new Date(new Date().toDateString()).toISOString();
}

function endOfTodayISO() {
  const d = new Date(new Date().toDateString());
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .maybeSingle<Profile>();

  if (!profile) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6 text-center space-y-3">
        <p className="text-neutral-700">まずは身体情報を登録してください。</p>
        <Link href="/profile" className="inline-block rounded-lg bg-emerald-600 text-white font-medium px-5 py-2.5">
          プロフィールを登録する
        </Link>
      </div>
    );
  }

  const { data: meals } = await supabase
    .from("meals")
    .select("*")
    .eq("user_id", user!.id)
    .gte("eaten_at", startOfTodayISO())
    .lte("eaten_at", endOfTodayISO())
    .returns<Meal[]>();

  const todayMeals = meals ?? [];
  const totals = todayMeals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories ?? 0),
      protein: acc.protein + (meal.protein_g ?? 0),
      fat: acc.fat + (meal.fat_g ?? 0),
      carbs: acc.carbs + (meal.carbs_g ?? 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );

  const bmr = calcBMR(profile.weight_kg, profile.height_cm, profile.age, profile.sex);
  const tdee = calcTDEE(bmr, profile.activity_level);
  const targetCalories = calcTargetCalories(tdee, profile.weight_kg, profile.target_weight_kg);
  const pfcTargets = calcPFCTargets(targetCalories);

  const excess = totals.calories - targetCalories;
  const exerciseOptions = excess > 0 ? getExerciseSuggestions(excess, profile.weight_kg) : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">今日のサマリー</h1>
        <BmiBadge weightKg={profile.weight_kg} heightCm={profile.height_cm} />
      </div>

      <CalorieSummary consumedKcal={totals.calories} targetKcal={targetCalories} />

      <PFCBars
        protein={{ consumed: totals.protein, target: pfcTargets.proteinG }}
        fat={{ consumed: totals.fat, target: pfcTargets.fatG }}
        carbs={{ consumed: totals.carbs, target: pfcTargets.carbsG }}
      />

      {exerciseOptions.length > 0 && <ExerciseSuggestions options={exerciseOptions} />}

      <Link
        href="/meals/new"
        className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-white font-medium py-3.5 shadow-sm"
      >
        <PlusIcon className="w-5 h-5" />
        食事を記録する
      </Link>
    </div>
  );
}

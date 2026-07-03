"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MEAL_TYPE_LABELS } from "@/lib/types";
import type { Meal, MealType } from "@/lib/types";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export default function MealForm({ meal, photoUrl }: { meal: Meal; photoUrl: string | null }) {
  const router = useRouter();
  const [mealType, setMealType] = useState<MealType>(meal.meal_type);
  const [dishName, setDishName] = useState(meal.dish_name ?? "");
  const [calories, setCalories] = useState(meal.calories?.toString() ?? "");
  const [protein, setProtein] = useState(meal.protein_g?.toString() ?? "");
  const [fat, setFat] = useState(meal.fat_g?.toString() ?? "");
  const [carbs, setCarbs] = useState(meal.carbs_g?.toString() ?? "");
  const [ingredients, setIngredients] = useState(meal.ingredients.join(", "));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/meals/${meal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        meal_type: mealType,
        dish_name: dishName,
        calories: Number(calories) || 0,
        protein_g: Number(protein) || 0,
        fat_g: Number(fat) || 0,
        carbs_g: Number(carbs) || 0,
        ingredients: ingredients
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("保存に失敗しました");
      return;
    }
    router.push("/meals");
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("この食事の記録を削除しますか？")) return;
    setDeleting(true);
    const res = await fetch(`/api/meals/${meal.id}`, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) {
      setError("削除に失敗しました");
      return;
    }
    router.push("/meals");
    router.refresh();
  }

  return (
    <div className="space-y-5 pb-4">
      {photoUrl && (
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-neutral-100">
          <Image src={photoUrl} alt={dishName || "食事の写真"} fill className="object-cover" />
        </div>
      )}

      {(meal.deficient_nutrients.length > 0 || meal.suggested_foods.length > 0) && (
        <div className="bg-emerald-50 rounded-2xl p-4 text-sm text-emerald-800 space-y-1">
          <p className="font-medium">AIからのアドバイス</p>
          {meal.deficient_nutrients.length > 0 && (
            <p>不足しがちな栄養素: {meal.deficient_nutrients.join("、")}</p>
          )}
          {meal.suggested_foods.length > 0 && <p>おすすめの食品: {meal.suggested_foods.join("、")}</p>}
        </div>
      )}

      <div>
        <p className="text-sm font-medium text-neutral-600 mb-2">分類</p>
        <div className="grid grid-cols-4 gap-2">
          {MEAL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMealType(type)}
              className={`rounded-lg py-2 text-sm font-medium ${
                mealType === type ? "bg-emerald-600 text-white" : "bg-white text-neutral-600 shadow-sm"
              }`}
            >
              {MEAL_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 bg-white rounded-2xl shadow-sm p-4">
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">料理名</label>
          <input
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">カロリー (kcal)</label>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">たんぱく質 (g)</label>
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">脂質 (g)</label>
            <input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">炭水化物 (g)</label>
            <input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">食材(カンマ区切り)</label>
          <textarea
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 rounded-2xl bg-emerald-600 text-white font-medium py-3 disabled:opacity-50"
        >
          {saving ? "保存中..." : "保存する"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-2xl bg-white text-red-600 font-medium px-5 py-3 shadow-sm disabled:opacity-50"
        >
          削除
        </button>
      </div>
    </div>
  );
}

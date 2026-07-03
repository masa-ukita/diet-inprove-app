import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MealCard from "@/components/MealCard";
import { PlusIcon } from "@/components/icons";
import { MEAL_TYPE_LABELS } from "@/lib/types";
import type { Meal, MealType } from "@/lib/types";

const MEAL_TYPE_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

function startOfTodayISO() {
  return new Date(new Date().toDateString()).toISOString();
}

function endOfTodayISO() {
  const d = new Date(new Date().toDateString());
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export default async function MealsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: meals } = await supabase
    .from("meals")
    .select("*")
    .eq("user_id", user!.id)
    .gte("eaten_at", startOfTodayISO())
    .lte("eaten_at", endOfTodayISO())
    .order("eaten_at", { ascending: true })
    .returns<Meal[]>();

  const photoUrls = new Map<string, string>();
  if (meals && meals.length > 0) {
    const results = await Promise.all(
      meals.map((meal) => supabase.storage.from("meal-photos").createSignedUrl(meal.photo_path, 3600)),
    );
    meals.forEach((meal, i) => {
      const url = results[i].data?.signedUrl;
      if (url) photoUrls.set(meal.id, url);
    });
  }

  const grouped = MEAL_TYPE_ORDER.map((type) => ({
    type,
    label: MEAL_TYPE_LABELS[type],
    items: (meals ?? []).filter((meal) => meal.meal_type === type),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">今日の食事</h1>
        <Link href="/meals/new" className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
          <PlusIcon className="w-4 h-4" />
          追加
        </Link>
      </div>

      {grouped.map((group) => (
        <section key={group.type}>
          <h2 className="text-sm font-medium text-neutral-500 mb-2">{group.label}</h2>
          {group.items.length === 0 ? (
            <p className="text-sm text-neutral-400 bg-white rounded-2xl shadow-sm p-4">まだ記録がありません</p>
          ) : (
            <div className="space-y-2">
              {group.items.map((meal) => (
                <MealCard key={meal.id} meal={meal} photoUrl={photoUrls.get(meal.id) ?? null} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import type { Meal } from "@/lib/types";

export default function MealCard({ meal, photoUrl }: { meal: Meal; photoUrl: string | null }) {
  return (
    <Link
      href={`/meals/${meal.id}`}
      className="flex items-center gap-3 bg-white rounded-2xl shadow-sm p-3 hover:bg-neutral-50 transition-colors"
    >
      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
        {photoUrl && (
          <Image src={photoUrl} alt={meal.dish_name ?? "食事の写真"} fill className="object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-neutral-900 truncate">{meal.dish_name ?? "解析中の食事"}</p>
        <p className="text-sm text-neutral-500">
          {meal.calories != null ? `${Math.round(meal.calories)} kcal` : "-"}
        </p>
      </div>
    </Link>
  );
}

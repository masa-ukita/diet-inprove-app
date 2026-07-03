import type { ExerciseOption } from "@/lib/nutrition";

export default function ExerciseSuggestions({ options }: { options: ExerciseOption[] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="text-sm font-medium text-neutral-500 mb-3">おすすめの運動メニュー</h2>
      <div className="grid grid-cols-3 gap-3">
        {options.map((option) => (
          <div key={option.level} className="rounded-xl bg-neutral-50 p-3 text-center">
            <p className="text-xs font-medium text-emerald-600">{option.levelLabel}</p>
            <p className="mt-1 text-sm font-semibold text-neutral-800">{option.activityLabel}</p>
            <p className="mt-1 text-lg font-bold text-neutral-900">
              {option.minutes}
              <span className="text-xs font-normal text-neutral-400">分</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

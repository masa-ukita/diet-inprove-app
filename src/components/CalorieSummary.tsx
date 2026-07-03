interface CalorieSummaryProps {
  consumedKcal: number;
  targetKcal: number;
}

export default function CalorieSummary({ consumedKcal, targetKcal }: CalorieSummaryProps) {
  const ratio = targetKcal > 0 ? Math.min(1, consumedKcal / targetKcal) : 0;
  const over = consumedKcal > targetKcal;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium text-neutral-500">本日の摂取カロリー</h2>
        <span className={`text-xs font-medium ${over ? "text-amber-600" : "text-emerald-600"}`}>
          目安 {Math.round(targetKcal)} kcal
        </span>
      </div>
      <p className="mt-1 text-3xl font-bold text-neutral-900">
        {Math.round(consumedKcal)}
        <span className="text-base font-normal text-neutral-400"> kcal</span>
      </p>
      <div className="mt-3 h-2.5 rounded-full bg-neutral-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${over ? "bg-amber-500" : "bg-emerald-500"}`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      {over && (
        <p className="mt-2 text-sm text-amber-700">
          目安より {Math.round(consumedKcal - targetKcal)} kcal 多く摂取しています。下記の運動で調整しましょう。
        </p>
      )}
    </div>
  );
}

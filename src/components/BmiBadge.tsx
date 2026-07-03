import { bmiCategory, calcBMI } from "@/lib/nutrition";

export default function BmiBadge({ weightKg, heightCm }: { weightKg: number; heightCm: number }) {
  const bmi = calcBMI(weightKg, heightCm);
  const category = bmiCategory(bmi);
  const isNormal = category === "普通体重";

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
        isNormal ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
      }`}
    >
      <span>BMI {bmi.toFixed(1)}</span>
      <span>・{category}</span>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/lib/image";
import { MEAL_TYPE_LABELS } from "@/lib/types";
import type { MealType } from "@/lib/types";
import { CameraIcon } from "@/components/icons";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export default function NewMealPage() {
  const router = useRouter();
  const [mealType, setMealType] = useState<MealType>("breakfast");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleSubmit() {
    if (!file) {
      setError("写真を選択してください");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const { blob } = await resizeImage(file);
      const formData = new FormData();
      formData.append("photo", blob, "meal.jpg");
      formData.append("meal_type", mealType);

      const res = await fetch("/api/meals", { method: "POST", body: formData });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "unknown_error");
      }

      router.push(`/meals/${json.meal.id}`);
    } catch {
      setError("AI解析に失敗しました。時間をおいて再度お試しください。");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">食事を記録する</h1>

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

      <div>
        <p className="text-sm font-medium text-neutral-600 mb-2">写真</p>
        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-white aspect-square overflow-hidden cursor-pointer">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="選択した食事の写真" className="w-full h-full object-cover" />
          ) : (
            <>
              <CameraIcon className="w-10 h-10 text-neutral-400" />
              <span className="text-sm text-neutral-400">タップして写真を選択</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || !file}
        className="w-full rounded-2xl bg-emerald-600 text-white font-medium py-3.5 disabled:opacity-50"
      >
        {loading ? "AIが解析中..." : "AIで解析する"}
      </button>
    </div>
  );
}

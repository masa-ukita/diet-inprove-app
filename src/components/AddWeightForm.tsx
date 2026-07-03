"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddWeightForm() {
  const router = useRouter();
  const [weightKg, setWeightKg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight_kg: Number(weightKg) }),
    });

    setSaving(false);
    if (!res.ok) {
      setError("記録に失敗しました");
      return;
    }
    setWeightKg("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-4 flex gap-3 items-end">
      <div className="flex-1">
        <label className="block text-xs font-medium text-neutral-500 mb-1">今日の体重 (kg)</label>
        <input
          type="number"
          step="0.1"
          required
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-emerald-600 text-white font-medium px-4 py-2.5 disabled:opacity-50"
      >
        記録
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}

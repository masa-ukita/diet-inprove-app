"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { bmiCategory, calcBMI } from "@/lib/nutrition";
import { ACTIVITY_LEVEL_LABELS, SEX_LABELS } from "@/lib/types";
import type { ActivityLevel, Profile, Sex } from "@/lib/types";

const SEXES: Sex[] = ["male", "female"];
const ACTIVITY_LEVELS: ActivityLevel[] = ["sedentary", "light", "moderate", "active", "very_active"];

export default function ProfileForm({
  initialProfile,
  userEmail,
}: {
  initialProfile: Profile | null;
  userEmail: string;
}) {
  const router = useRouter();
  const [heightCm, setHeightCm] = useState(initialProfile?.height_cm?.toString() ?? "");
  const [weightKg, setWeightKg] = useState(initialProfile?.weight_kg?.toString() ?? "");
  const [targetWeightKg, setTargetWeightKg] = useState(initialProfile?.target_weight_kg?.toString() ?? "");
  const [age, setAge] = useState(initialProfile?.age?.toString() ?? "");
  const [sex, setSex] = useState<Sex>(initialProfile?.sex ?? "male");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    initialProfile?.activity_level ?? "light",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const heightNum = Number(heightCm);
  const weightNum = Number(weightKg);
  const showBmi = heightNum > 0 && weightNum > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        height_cm: Number(heightCm),
        weight_kg: Number(weightKg),
        target_weight_kg: Number(targetWeightKg),
        age: Number(age),
        sex,
        activity_level: activityLevel,
      }),
    });

    setSaving(false);
    if (!res.ok) {
      setError("保存に失敗しました。入力内容をご確認ください。");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white rounded-2xl shadow-sm p-4 space-y-3">
        <p className="text-sm text-neutral-500">{userEmail}</p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">身長 (cm)</label>
            <input
              type="number"
              required
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">現在の体重 (kg)</label>
            <input
              type="number"
              required
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">目標体重 (kg)</label>
            <input
              type="number"
              required
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1">年齢</label>
            <input
              type="number"
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>
        </div>

        {showBmi && (
          <p className="text-sm text-neutral-600">
            BMI {calcBMI(weightNum, heightNum).toFixed(1)}（{bmiCategory(calcBMI(weightNum, heightNum))}）
          </p>
        )}

        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">性別</label>
          <div className="grid grid-cols-2 gap-2">
            {SEXES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSex(s)}
                className={`rounded-lg py-2 text-sm font-medium ${
                  sex === s ? "bg-emerald-600 text-white" : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {SEX_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1">活動レベル</label>
          <select
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base bg-white"
          >
            {ACTIVITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {ACTIVITY_LEVEL_LABELS[level]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">保存しました</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-emerald-600 text-white font-medium py-3.5 disabled:opacity-50"
      >
        {saving ? "保存中..." : "保存する"}
      </button>

      <button type="button" onClick={handleSignOut} className="w-full text-center text-sm text-neutral-400 py-2">
        ログアウト
      </button>
    </form>
  );
}

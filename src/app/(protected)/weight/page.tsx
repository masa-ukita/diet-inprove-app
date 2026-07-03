import { createClient } from "@/lib/supabase/server";
import WeightChart from "@/components/WeightChart";
import AddWeightForm from "@/components/AddWeightForm";
import BmiBadge from "@/components/BmiBadge";
import type { Profile, WeightLog } from "@/lib/types";

export default async function WeightPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: logs }, { data: profile }] = await Promise.all([
    supabase
      .from("weight_logs")
      .select("*")
      .eq("user_id", user!.id)
      .order("recorded_at", { ascending: true })
      .returns<WeightLog[]>(),
    supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle<Profile>(),
  ]);

  const weightLogs = logs ?? [];
  const latest = weightLogs[weightLogs.length - 1];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">体重管理</h1>
        {latest && profile && <BmiBadge weightKg={latest.weight_kg} heightCm={profile.height_cm} />}
      </div>

      {profile && (
        <div className="bg-white rounded-2xl shadow-sm p-4 flex justify-between text-sm">
          <div>
            <p className="text-neutral-400">現在</p>
            <p className="text-lg font-bold">{latest?.weight_kg ?? profile.weight_kg} kg</p>
          </div>
          <div>
            <p className="text-neutral-400">目標</p>
            <p className="text-lg font-bold text-emerald-600">{profile.target_weight_kg} kg</p>
          </div>
        </div>
      )}

      <WeightChart logs={weightLogs} targetWeightKg={profile?.target_weight_kg} />

      <AddWeightForm />

      <div className="bg-white rounded-2xl shadow-sm divide-y divide-neutral-100">
        {weightLogs
          .slice()
          .reverse()
          .map((log) => (
            <div key={log.id} className="flex justify-between px-4 py-3 text-sm">
              <span className="text-neutral-500">{log.recorded_at}</span>
              <span className="font-medium">{log.weight_kg} kg</span>
            </div>
          ))}
        {weightLogs.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-neutral-400">まだ記録がありません</p>
        )}
      </div>
    </div>
  );
}

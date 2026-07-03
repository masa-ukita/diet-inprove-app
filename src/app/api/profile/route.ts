import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ActivityLevel, Sex } from "@/lib/types";

const SEXES: Sex[] = ["male", "female"];
const ACTIVITY_LEVELS: ActivityLevel[] = ["sedentary", "light", "moderate", "active", "very_active"];

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) {
    return NextResponse.json({ error: "query_failed" }, { status: 500 });
  }
  return NextResponse.json({ profile: data });
}

export async function PUT(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const heightCm = Number(body.height_cm);
  const weightKg = Number(body.weight_kg);
  const targetWeightKg = Number(body.target_weight_kg);
  const age = Number(body.age);
  const sex = body.sex;
  const activityLevel = body.activity_level;

  if (
    !Number.isFinite(heightCm) ||
    heightCm <= 0 ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0 ||
    !Number.isFinite(targetWeightKg) ||
    targetWeightKg <= 0 ||
    !Number.isInteger(age) ||
    age <= 0 ||
    !SEXES.includes(sex) ||
    !ACTIVITY_LEVELS.includes(activityLevel)
  ) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      height_cm: heightCm,
      weight_kg: weightKg,
      target_weight_kg: targetWeightKg,
      age,
      sex,
      activity_level: activityLevel,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  // 初回登録時、体重推移グラフの起点になるよう当日分のweight_logsを作成しておく
  const today = new Date().toISOString().slice(0, 10);
  const { data: existingLog } = await supabase
    .from("weight_logs")
    .select("id")
    .eq("user_id", user.id)
    .eq("recorded_at", today)
    .maybeSingle();

  if (!existingLog) {
    await supabase.from("weight_logs").insert({ user_id: user.id, weight_kg: weightKg, recorded_at: today });
  }

  return NextResponse.json({ profile: data });
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const weightKg = Number(body.weight_kg);
  const recordedAt =
    typeof body.recorded_at === "string" ? body.recorded_at : new Date().toISOString().slice(0, 10);

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    return NextResponse.json({ error: "invalid_weight" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("weight_logs")
    .insert({ user_id: user.id, weight_kg: weightKg, recorded_at: recordedAt })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  await supabase
    .from("profiles")
    .update({ weight_kg: weightKg, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  return NextResponse.json({ weight_log: data });
}

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("recorded_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "query_failed" }, { status: 500 });
  }
  return NextResponse.json({ weight_logs: data });
}

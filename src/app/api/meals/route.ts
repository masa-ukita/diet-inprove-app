import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeMealPhoto } from "@/lib/anthropic";
import type { MealType } from "@/lib/types";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("photo");
  const mealType = formData.get("meal_type");

  if (
    !(file instanceof File) ||
    typeof mealType !== "string" ||
    !MEAL_TYPES.includes(mealType as MealType)
  ) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const base64 = buffer.toString("base64");
  const mediaType = file.type || "image/jpeg";

  let analysis;
  try {
    analysis = await analyzeMealPhoto({ base64, mediaType, mealType: mealType as MealType });
  } catch (error) {
    console.error("meal analysis failed", error);
    return NextResponse.json({ error: "analysis_failed" }, { status: 502 });
  }

  const extension = mediaType === "image/png" ? "png" : "jpg";
  const path = `${user.id}/${Date.now()}-${randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("meal-photos")
    .upload(path, buffer, { contentType: mediaType, upsert: false });

  if (uploadError) {
    console.error("photo upload failed", uploadError);
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }

  const { data: meal, error: insertError } = await supabase
    .from("meals")
    .insert({
      user_id: user.id,
      meal_type: mealType,
      photo_path: path,
      dish_name: analysis.dish_name,
      calories: analysis.calories,
      protein_g: analysis.protein_g,
      fat_g: analysis.fat_g,
      carbs_g: analysis.carbs_g,
      ingredients: analysis.ingredients,
      deficient_nutrients: analysis.deficient_nutrients,
      suggested_foods: analysis.suggested_foods,
      ai_raw: analysis,
    })
    .select()
    .single();

  if (insertError || !meal) {
    console.error("meal insert failed", insertError);
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  return NextResponse.json({ meal });
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const date = request.nextUrl.searchParams.get("date");
  let query = supabase
    .from("meals")
    .select("*")
    .eq("user_id", user.id)
    .order("eaten_at", { ascending: true });

  if (date) {
    query = query.gte("eaten_at", `${date}T00:00:00`).lte("eaten_at", `${date}T23:59:59.999`);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: "query_failed" }, { status: 500 });
  }
  return NextResponse.json({ meals: data });
}

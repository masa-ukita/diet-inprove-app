import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MealForm from "@/components/MealForm";
import type { Meal } from "@/lib/types";

export default async function MealDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: meal } = await supabase
    .from("meals")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user!.id)
    .maybeSingle<Meal>();

  if (!meal) {
    notFound();
  }

  const { data: signed } = await supabase.storage.from("meal-photos").createSignedUrl(meal.photo_path, 3600);

  return <MealForm meal={meal} photoUrl={signed?.signedUrl ?? null} />;
}

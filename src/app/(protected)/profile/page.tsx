import { createClient } from "@/lib/supabase/server";
import ProfileForm from "@/components/ProfileForm";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .maybeSingle<Profile>();

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">プロフィール</h1>
      <ProfileForm initialProfile={profile} userEmail={user!.email ?? ""} />
    </div>
  );
}

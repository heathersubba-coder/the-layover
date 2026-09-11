import { createClient } from "@/lib/supabase/server";
import InviteForm from "@/components/InviteForm";

export default async function InvitePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: member } = await supabase
    .from("members")
    .select("invites_remaining")
    .eq("id", user!.id)
    .single();

  return (
    <div className="section wrap">
      <span className="eyebrow">Pass it on</span>
      <h2 className="display">Your invitations</h2>
      <InviteForm initialCount={member?.invites_remaining ?? 0} />
    </div>
  );
}

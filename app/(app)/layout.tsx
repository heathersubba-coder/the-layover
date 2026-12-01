import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppBar from "@/components/AppBar";
import BottomNav from "@/components/BottomNav";
import { ToastProvider } from "@/components/ToastProvider";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: member } = await supabase
    .from("members")
    .select("name, member_number, invites_remaining, notify_new_posts")
    .eq("id", user.id)
    .single();

  if (!member) redirect("/login");

  return (
    <ToastProvider>
      <AppBar
        name={member.name}
        memberNumber={member.member_number}
        invitesRemaining={member.invites_remaining}
        notifyNewPosts={member.notify_new_posts}
      />
      {children}
      <BottomNav />
    </ToastProvider>
  );
}

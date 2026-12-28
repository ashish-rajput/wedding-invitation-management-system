import type { InvitationPage } from "../templates/types";
import { supabase } from "./supabase";

export type SavedInvitation = {
  id: string;
  template_id: string;
  title: string;
  pages: InvitationPage[];
  updated_at: string;
};

export type InvitationSummary = Omit<SavedInvitation, "pages">;

function client() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

export async function listInvitations(): Promise<InvitationSummary[]> {
  const { data, error } = await client()
    .from("invitations")
    .select("id, template_id, title, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Returns null when it does not exist or belongs to someone else. */
export async function getInvitation(id: string): Promise<SavedInvitation | null> {
  const { data, error } = await client()
    .from("invitations")
    .select("id, template_id, title, pages, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Creates the invitation when there is no id yet. Returns its id. */
export async function saveInvitation(
  id: string | null,
  invitation: { templateId: string; title: string; pages: InvitationPage[] },
): Promise<string> {
  const row = {
    template_id: invitation.templateId,
    title: invitation.title,
    pages: invitation.pages,
  };
  const table = client().from("invitations");
  const { data, error } = await (id ? table.update(row).eq("id", id) : table.insert(row))
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteInvitation(id: string) {
  const { error } = await client().from("invitations").delete().eq("id", id);
  if (error) throw error;
}

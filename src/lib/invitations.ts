import type { Invitation, InvitationPage, WebsiteDetails } from "../templates/types";
import { deletePhotos } from "./photos";
import { supabase } from "./supabase";

export type SavedInvitation = {
  id: string;
  template_id: string;
  title: string;
  pages: InvitationPage[];
  updated_at: string;
  details?: WebsiteDetails;
  slug?: string | null;
  published_at?: string | null;
  orders?: { status: "created" | "paid" | "failed" | "refunded" }[];
};

/** The invitation has to be paid for before it can be published. */
export class PaymentRequiredError extends Error {}

/** What guests see at a published link. */
export type PublishedInvitation = Omit<Invitation, "id">;

export type InvitationSummary = Pick<
  SavedInvitation,
  "id" | "template_id" | "title" | "updated_at"
>;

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
    .select("*, orders(status)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Creates the invitation when there is no id yet. Returns its id. */
export async function saveInvitation(
  id: string | null,
  invitation: Omit<Invitation, "id">,
): Promise<string> {
  const row = {
    template_id: invitation.templateId,
    title: invitation.title,
    pages: invitation.pages,
    ...(invitation.details && { details: invitation.details }),
  };
  const table = client().from("invitations");
  const { data, error } = await (id ? table.update(row).eq("id", id) : table.insert(row))
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteInvitation(id: string) {
  const { data: copies } = await client()
    .from("invitations")
    .select("*")
    .eq("id", id)
    .maybeSingle<SavedInvitation & { published?: PublishedInvitation | null }>();
  const { error } = await client().from("invitations").delete().eq("id", id);
  if (error) throw error;
  // The invitation is already gone, so a leftover photo is not worth an error message.
  await deletePhotos(copies?.details, copies?.published?.details).catch(console.error);
}

/** Puts the saved invitation online and returns the last part of its link. */
export async function publishInvitation(id: string): Promise<string> {
  const { data, error } = await client()
    .rpc("publish_invitation", { invitation_id: id })
    .single<{ slug: string }>();
  if (error?.message === "Payment required") throw new PaymentRequiredError();
  if (error) throw error;
  return data.slug;
}

/** Mirrors invitation_amount_due in the database, which has the final say. */
export function isPaidFor({ slug, orders = [] }: SavedInvitation): boolean {
  const has = (status: string) => orders.some((order) => order.status === status);
  return has("paid") || (Boolean(slug) && !has("refunded"));
}

export async function unpublishInvitation(id: string) {
  const { error } = await client().rpc("unpublish_invitation", { invitation_id: id });
  if (error) throw error;
}

/** Returns null when nothing is published at this link. */
export async function getPublishedInvitation(slug: string): Promise<PublishedInvitation | null> {
  const { data, error } = await client().rpc("get_published_invitation", { link_slug: slug });
  if (error) throw error;
  return data;
}

export const invitationLink = (slug: string) => new URL(`/i/${slug}`, window.location.origin).href;

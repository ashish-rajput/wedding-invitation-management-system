import { useEffect, useState } from "react";
import { clearDraft } from "../lib/drafts";
import { deleteInvitation, listInvitations, type InvitationSummary } from "../lib/invitations";
import { supabase } from "../lib/supabase";
import { useTemplateCatalog } from "../lib/templateCatalog";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function MyInvitations({
  email,
  onOpen,
  onBack,
}: {
  email: string;
  onOpen: (templateId: string, invitationId: string) => void;
  onBack: () => void;
}) {
  const [invitations, setInvitations] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState("");
  const catalog = useTemplateCatalog();
  const describe = (templateId: string) => {
    const template = catalog.find(({ id }) => id === templateId);
    return template
      ? `${template.name} ${template.category === "website" ? "website" : "PDF"}`
      : "Invitation";
  };

  useEffect(() => {
    let isCurrent = true;
    listInvitations().then(
      (items) => isCurrent && setInvitations(items),
      () => isCurrent && setError("We couldn't load your invitations. Refresh to try again."),
    );
    return () => {
      isCurrent = false;
    };
  }, []);

  const remove = async (item: InvitationSummary) => {
    if (!window.confirm(`Delete "${item.title || "Untitled invitation"}"? This can't be undone.`)) {
      return;
    }
    setError("");
    try {
      await deleteInvitation(item.id);
      clearDraft(item.id);
      setInvitations((current) => current?.filter(({ id }) => id !== item.id) ?? null);
    } catch {
      setError("We couldn't delete that invitation. Please try again.");
    }
  };

  const signOut = async () => {
    // Do not leave this account's edits behind on a shared device.
    invitations?.forEach(({ id }) => clearDraft(id));
    await supabase?.auth.signOut({ scope: "local" });
    onBack();
  };

  return (
    <main className="home account-page">
      <div className="account-bar">
        <button className="nav-cta" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to templates
        </button>
        <button className="nav-cta" type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
      <h1>My invitations</h1>
      <p className="account-email">Signed in as {email}</p>

      {error && <p className="dialog-error" role="alert">{error}</p>}
      {!invitations && !error && <p role="status">Loading your invitations…</p>}
      {invitations?.length === 0 && (
        <p>No saved invitations yet. Choose a template, personalise it and press Save.</p>
      )}
      <ul className="invitation-list">
        {invitations?.map((item) => (
          <li key={item.id}>
            <div>
              <h2>{item.title || "Untitled invitation"}</h2>
              <p>
                {describe(item.template_id)} · Saved{" "}
                {dateFormat.format(new Date(item.updated_at))}
              </p>
            </div>
            <div className="invitation-list-actions">
              <button
                className="primary-cta"
                type="button"
                onClick={() => onOpen(item.template_id, item.id)}
              >
                Open
              </button>
              <button className="nav-cta" type="button" onClick={() => remove(item)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

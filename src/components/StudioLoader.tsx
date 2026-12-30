import { useEffect, useState } from "react";
import { initialInvitation } from "../data/invitation";
import { readDraft } from "../lib/drafts";
import { getInvitation, isPaidFor } from "../lib/invitations";
import { templateRegistry, websiteRegistry } from "../templates/registry";
import type { Invitation } from "../templates/types";
import InvitationStudio from "./InvitationStudio";
import WebsiteStudio, { type Publication } from "./WebsiteStudio";

type StudioLoaderProps = {
  templateId: string;
  invitationId: string | null;
  isSignedIn: boolean;
  onSignIn: () => void;
  onBack: () => void;
};

type Loaded = { invitation: Invitation; hasUnsavedEdits: boolean; publication: Publication };

function newInvitation(templateId: string): Invitation {
  const website = websiteRegistry[templateId];
  if (website) {
    const { title, pages, details } = website.content;
    return { id: templateId, templateId, title, pages, details };
  }
  return { ...initialInvitation, templateId: templateRegistry[templateId] ? templateId : "palace" };
}

/** Finds what to open in the studio: a saved invitation, a local draft or a fresh design. */
export default function StudioLoader({
  templateId,
  invitationId,
  isSignedIn,
  onSignIn,
  onBack,
}: StudioLoaderProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(() => {
    if (invitationId) return null;
    const draft = readDraft(templateId);
    return {
      invitation: {
        ...newInvitation(templateId),
        ...(draft && { title: draft.title, pages: draft.pages, details: draft.details }),
      },
      hasUnsavedEdits: draft !== null,
      publication: { slug: null, isOutdated: false, isPaidFor: false },
    };
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!invitationId || !isSignedIn) return;
    let isCurrent = true;
    getInvitation(invitationId).then(
      (saved) => {
        if (!isCurrent) return;
        if (!saved) {
          setError("This invitation was deleted or belongs to another account.");
          return;
        }
        const draft = readDraft(invitationId);
        const useDraft = draft !== null && draft.editedAt > Date.parse(saved.updated_at);
        const source = useDraft ? draft : saved;
        setLoaded({
          invitation: {
            id: saved.id,
            templateId: saved.template_id,
            title: source.title,
            pages: source.pages,
            details: source.details,
          },
          hasUnsavedEdits: useDraft,
          publication: {
            slug: saved.published_at ? (saved.slug ?? null) : null,
            isOutdated: Date.parse(saved.updated_at) > Date.parse(saved.published_at ?? ""),
            isPaidFor: isPaidFor(saved),
          },
        });
      },
      () => isCurrent && setError("We couldn't open this invitation. Refresh to try again."),
    );
    return () => {
      isCurrent = false;
    };
  }, [invitationId, isSignedIn]);

  if (loaded) {
    const studioProps = {
      initial: loaded.invitation,
      savedId: invitationId,
      hasUnsavedEdits: loaded.hasUnsavedEdits,
      isSignedIn,
      onSignIn,
      onBack,
    };
    return websiteRegistry[loaded.invitation.templateId] ? (
      <WebsiteStudio {...studioProps} publication={loaded.publication} />
    ) : (
      <InvitationStudio {...studioProps} />
    );
  }

  return (
    <main className="page-shell studio-message">
      <p role={error ? "alert" : "status"}>
        {error || (isSignedIn ? "Opening your invitation…" : "Sign in to open this invitation.")}
      </p>
      {!isSignedIn && (
        <button className="edit-button download-button" type="button" onClick={onSignIn}>
          Sign in
        </button>
      )}
      <button className="back-button" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to templates
      </button>
    </main>
  );
}

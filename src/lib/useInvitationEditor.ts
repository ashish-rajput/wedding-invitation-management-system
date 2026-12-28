import { useEffect, useRef, useState } from "react";
import type { Invitation } from "../templates/types";
import { clearDraft, writeDraft } from "./drafts";
import { saveInvitation } from "./invitations";

/** Edits an invitation, keeps a local draft of unsaved changes and saves to the account. */
export function useInvitationEditor({
  initial,
  savedId: initialSavedId,
  hasUnsavedEdits,
}: {
  initial: Invitation;
  savedId: string | null;
  hasUnsavedEdits: boolean;
}) {
  const [invitation, setInvitation] = useState(initial);
  const [savedId, setSavedId] = useState(initialSavedId);
  const [isDirty, setIsDirty] = useState(hasUnsavedEdits);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "error">("idle");
  const latestInvitation = useRef(invitation);
  latestInvitation.current = invitation;

  const editInvitation = (update: (current: Invitation) => Invitation) => {
    setInvitation(update);
    setIsDirty(true);
  };

  useEffect(() => {
    if (!isDirty) return;
    writeDraft(savedId ?? invitation.templateId, {
      title: invitation.title,
      pages: invitation.pages,
      details: invitation.details,
      editedAt: Date.now(),
    });
  }, [invitation, isDirty, savedId]);

  /** Returns the saved id, or null when saving failed. */
  const save = async (): Promise<string | null> => {
    const snapshot = invitation;
    setSaveState("saving");
    try {
      const id = await saveInvitation(savedId, snapshot);
      clearDraft(savedId ?? snapshot.templateId);
      if (!savedId) {
        setSavedId(id);
        // Point the address at the saved copy without reloading the studio.
        window.history.replaceState(null, "", `#studio/${snapshot.templateId}/${id}`);
      }
      // Anything typed while saving is still unsaved.
      if (latestInvitation.current === snapshot) setIsDirty(false);
      setSaveState("idle");
      return id;
    } catch (error) {
      console.error(error);
      setSaveState("error");
      return null;
    }
  };

  return { invitation, editInvitation, savedId, isDirty, saveState, save };
}

import type { InvitationPage, WebsiteDetails } from "../templates/types";

/** Unsaved edits, kept in this browser so a refresh or login does not lose them. */
export type Draft = {
  title: string;
  pages: InvitationPage[];
  details?: WebsiteDetails;
  editedAt: number;
};

const DRAFT_PREFIX = "aarambh:draft:";
const RETURN_KEY = "aarambh:after-login";

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be blocked, for example in private windows
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Without storage, edits last only as long as the page.
  }
}

/** The key is an invitation id, or a template id for a design not saved yet. */
export function readDraft(key: string): Draft | null {
  try {
    const draft = JSON.parse(read(DRAFT_PREFIX + key) ?? "null");
    return draft && Array.isArray(draft.pages) && draft.pages.length > 0 ? draft : null;
  } catch {
    return null;
  }
}

export const writeDraft = (key: string, draft: Draft) =>
  write(DRAFT_PREFIX + key, JSON.stringify(draft));

export const clearDraft = (key: string) => write(DRAFT_PREFIX + key, null);

/** Remembers which page to reopen when the login link is clicked. */
export const rememberReturn = (hash: string) => write(RETURN_KEY, hash);

export function takeReturn() {
  const hash = read(RETURN_KEY);
  write(RETURN_KEY, null);
  return hash;
}

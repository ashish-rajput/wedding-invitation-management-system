import { useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { PaymentRequiredError, publishInvitation, unpublishInvitation } from "../lib/invitations";
import { payForInvitation, PaymentUnconfirmedError } from "../lib/payments";
import { supabase } from "../lib/supabase";
import { useTemplate } from "../lib/templateCatalog";
import { useInvitationEditor } from "../lib/useInvitationEditor";
import { createEvent, isEvent } from "../lib/websiteContent";
import { isMapUrl } from "../lib/websiteDetails";
import { websiteRegistry } from "../templates/registry";
import type { Invitation, InvitationPage, WebsiteDetails } from "../templates/types";
import PhotoField from "./PhotoField";
import SharePanel from "./SharePanel";
import TemplatePrice, { rupees } from "./TemplatePrice";

const MAX_EVENTS = 15;
const DETAIL_FIELDS = ["startsAt", "mapUrl", "bridePhoto", "groomPhoto"] as const;

const isDetailField = (field: string): field is keyof WebsiteDetails =>
  (DETAIL_FIELDS as readonly string[]).includes(field);

const eventName = (page: InvitationPage) => page.subtitle || page.title || page.label;

export type Publication = {
  /** Set while the invitation is online. */
  slug: string | null;
  /** True when the saved invitation is newer than what guests see. */
  isOutdated: boolean;
  /** True when it can be published without paying (again). */
  isPaidFor: boolean;
};

export default function WebsiteStudio({
  initial,
  savedId: initialSavedId,
  hasUnsavedEdits,
  publication: initialPublication,
  isSignedIn,
  onSignIn,
  onBack,
}: {
  initial: Invitation;
  savedId: string | null;
  hasUnsavedEdits: boolean;
  publication: Publication;
  isSignedIn: boolean;
  onSignIn: () => void;
  onBack: () => void;
}) {
  const { invitation, editInvitation, savedId, isDirty, saveState, save } = useInvitationEditor({
    initial,
    savedId: initialSavedId,
    hasUnsavedEdits,
  });
  const [publication, setPublication] = useState(initialPublication);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeId, setActiveId] = useState("welcome");
  const [isOpen, setIsOpen] = useState(true);
  const [mobileView, setMobileView] = useState<"preview" | "edit">("preview");
  const frameRef = useRef<HTMLDivElement>(null);

  const template = websiteRegistry[invitation.templateId];
  const catalogEntry = useTemplate(template.id);
  const templateName = catalogEntry?.name ?? template.name;
  const priceDue = publication.isPaidFor ? 0 : (catalogEntry?.price?.salePaise ?? 0);
  const Website = template.component;
  const { pages } = invitation;
  const details = invitation.details ?? {};
  const page = pages.find(({ id }) => id === activeId) ?? pages[0];
  const fields = isEvent(page)
    ? template.content.eventFields
    : (template.content.fields[page.id] ?? []);
  const isBusy = isPublishing || saveState === "saving";
  const isLive = publication.slug !== null;
  const hasChangesToPublish = isDirty || publication.isOutdated;

  const scrollPreviewTo = (selector: string) => {
    const frame = frameRef.current;
    const section = frame?.querySelector(selector);
    if (!frame || !section) return;
    const offset = section.getBoundingClientRect().top - frame.getBoundingClientRect().top;
    frame.scrollTo({ top: frame.scrollTop + offset, behavior: "smooth" });
  };

  const showSection = (id: string) => {
    setActiveId(id);
    scrollPreviewTo(`[data-page="${id}"]`);
  };

  const editFromPreview = (event: MouseEvent) => {
    const target = event.target as Element;
    // Links are for guests; here they only scroll the preview or select text to edit.
    const link = target.closest("a")?.getAttribute("href");
    if (link) event.preventDefault();
    if (link?.startsWith("#")) scrollPreviewTo(link);
    const id = target.closest<HTMLElement>("[data-page]")?.dataset.page;
    if (!id) return;
    const field = target.closest<HTMLElement>("[data-field]")?.dataset.field;
    setActiveId(id);
    if (!field) return;
    setMobileView("edit");
    // The field appears once the section has changed.
    setTimeout(() => document.getElementById(`field-${field}`)?.focus(), 50);
  };

  const playOpening = () => {
    setMobileView("preview");
    setIsOpen(false);
    // Wait a frame, so this also stops a smooth scroll that is still running.
    requestAnimationFrame(() => frameRef.current?.scrollTo({ top: 0, behavior: "instant" }));
  };

  const updatePage = (field: keyof InvitationPage, value: string) =>
    editInvitation((current) => ({
      ...current,
      // The link and browser tab use the invitation name, so it follows the couple's
      // names until it is given a different one.
      ...(page.id === "welcome" &&
        field === "script" &&
        current.title === page.script && { title: value.slice(0, 200) }),
      pages: current.pages.map((item) =>
        item.id === page.id ? { ...item, [field]: value } : item,
      ),
    }));

  const updateDetails = (change: WebsiteDetails) =>
    editInvitation((current) => ({ ...current, details: { ...current.details, ...change } }));

  const addEvent = () => {
    const event = createEvent(Date.now().toString(36), template.content.newEvent(pages));
    editInvitation((current) => {
      const index = current.pages.findIndex(({ id }) => id === "venue");
      return {
        ...current,
        pages: [...current.pages.slice(0, index), event, ...current.pages.slice(index)],
      };
    });
    setActiveId(event.id);
  };

  const removeEvent = () => {
    if (!window.confirm(`Remove "${eventName(page)}"?`)) return;
    editInvitation((current) => ({
      ...current,
      pages: current.pages.filter(({ id }) => id !== page.id),
    }));
    setActiveId("welcome");
  };

  const reset = () => {
    if (!window.confirm("Replace everything with the sample text?")) return;
    const { title, pages: samplePages, details: sampleDetails } = template.content;
    editInvitation((current) => ({
      ...current,
      title,
      pages: samplePages,
      details: sampleDetails,
    }));
    setActiveId("welcome");
  };

  const saveChanges = async () => {
    const id = await save();
    if (id) setPublication((current) => ({ ...current, isOutdated: current.slug !== null }));
    return id;
  };

  /** Returns null when the customer closes the payment window. */
  const publishOrPay = async (id: string): Promise<string | null> => {
    try {
      return await publishInvitation(id);
    } catch (failure) {
      if (!(failure instanceof PaymentRequiredError)) throw failure;
    }
    if (!(await payForInvitation(id, invitation.title))) return null;
    setPublication((current) => ({ ...current, isPaidFor: true }));
    return publishInvitation(id);
  };

  const publish = async () => {
    setError("");
    setNotice("");
    setIsPublishing(true);
    try {
      const id = isDirty || !savedId ? await saveChanges() : savedId;
      if (id) {
        const slug = await publishOrPay(id);
        if (slug) setPublication({ slug, isOutdated: false, isPaidFor: true });
        else
          setNotice(
            "Payment not completed. Your invitation is saved, so you can publish it later.",
          );
      }
    } catch (failure) {
      console.error(failure);
      setError(
        failure instanceof PaymentUnconfirmedError
          ? "We're still confirming your payment. Please don't pay again. Wait a minute, then press Publish."
          : "We couldn't publish your invitation. Your edits are saved, so please try again.",
      );
    }
    setIsPublishing(false);
  };

  const unpublish = async () => {
    if (
      !savedId ||
      !window.confirm(
        "Guests won't be able to open the link until you publish again. Take it offline?",
      )
    ) {
      return;
    }
    setError("");
    try {
      await unpublishInvitation(savedId);
      setPublication((current) => ({ ...current, slug: null, isOutdated: false }));
    } catch (failure) {
      console.error(failure);
      setError("We couldn't take your invitation offline. Please try again.");
    }
  };

  return (
    <main className="page-shell website-studio" data-view={mobileView}>
      <section className="workspace">
        <div className="studio-topbar">
          <button className="back-button" type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to templates
          </button>
          <p>Website Studio</p>
        </div>

        <header className="page-header">
          <div>
            <p className="eyebrow">{templateName} website</p>
            <h2>{invitation.title}</h2>
            <TemplatePrice templateId={template.id} />
            {supabase && (isDirty || savedId) && (
              <p className="save-status" role="status">
                {isDirty
                  ? "Changes not saved to your account yet"
                  : isLive && publication.isOutdated
                    ? "Saved, but guests still see the last published version"
                    : "All changes saved"}
              </p>
            )}
          </div>
          {supabase && (
            <div className="header-actions">
              <button
                className="edit-button"
                type="button"
                disabled={isBusy || (savedId !== null && !isDirty)}
                onClick={() => (isSignedIn ? void saveChanges() : onSignIn())}
              >
                {saveState === "saving" ? "Saving…" : savedId && !isDirty ? "Saved" : "Save"}
              </button>
              <button
                className="edit-button download-button"
                type="button"
                disabled={isBusy || (isLive && !hasChangesToPublish)}
                onClick={() => (isSignedIn ? void publish() : onSignIn())}
              >
                {isPublishing
                  ? "Publishing…"
                  : !isLive
                    ? priceDue > 0
                      ? `Publish for ${rupees(priceDue)}`
                      : "Publish"
                    : hasChangesToPublish
                      ? "Publish changes"
                      : "Published"}
              </button>
            </div>
          )}
        </header>

        {(error || saveState === "error") && (
          <p className="download-error" role="alert">
            {error ||
              "We couldn't save your invitation. Your edits are still on this device, so please try again."}
          </p>
        )}
        {notice && (
          <p className="publish-notice" role="status">
            {notice}
          </p>
        )}
        {publication.slug && (
          <SharePanel slug={publication.slug} title={invitation.title} onUnpublish={unpublish} />
        )}

        <div className="view-switch" role="group" aria-label="Choose view">
          {(["preview", "edit"] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={mobileView === view}
              onClick={() => setMobileView(view)}
            >
              {view === "preview" ? "Preview" : "Edit"}
            </button>
          ))}
        </div>

        <div className="layout is-editing">
          <div className="website-stage">
            <div className="website-frame" ref={frameRef} onClick={editFromPreview}>
              <Website
                pages={pages}
                details={details}
                isOpen={isOpen}
                onOpen={() => setIsOpen(true)}
                isPreview
              />
            </div>
            <p className="card-hint">Scroll to see everything · Tap any text to edit it</p>
            <button className="image-button" type="button" onClick={playOpening}>
              Preview the opening
            </button>
          </div>

          <aside className="editor">
            <div className="editor-heading">
              <h3>Your website</h3>
              <p>Choose a section, then update its content.</p>
            </div>

            <label className="invitation-name-field">
              <span>Invitation name</span>
              <input
                type="text"
                maxLength={200}
                value={invitation.title}
                onChange={(event) =>
                  editInvitation((current) => ({ ...current, title: event.target.value }))
                }
              />
            </label>

            <div className="editor-tabs" role="group" aria-label="Choose section to edit">
              {pages.map((item) => (
                <button
                  key={item.id}
                  className={item.id === page.id ? "editor-tab is-active" : "editor-tab"}
                  type="button"
                  aria-pressed={item.id === page.id}
                  onClick={() => showSection(item.id)}
                >
                  {isEvent(item) ? eventName(item) : item.label}
                </button>
              ))}
            </div>

            <div className="fields">
              {fields.map(({ field, label, type = "text" }) => {
                if (type === "photo") {
                  if (!supabase || !isDetailField(field)) return null;
                  return (
                    <PhotoField
                      key={field}
                      id={`field-${field}`}
                      label={label}
                      path={details[field]}
                      isSignedIn={isSignedIn}
                      onSignIn={onSignIn}
                      onChange={(path) => updateDetails({ [field]: path })}
                    />
                  );
                }
                const props = {
                  id: `field-${field}`,
                  value: (isDetailField(field) ? details[field] : page[field]) ?? "",
                  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                    isDetailField(field)
                      ? updateDetails({ [field]: event.target.value })
                      : updatePage(field, event.target.value),
                };
                return (
                  <label key={`${page.id}-${field}`}>
                    <span>{label}</span>
                    {type === "textarea" ? (
                      <textarea rows={3} maxLength={500} {...props} />
                    ) : (
                      <input
                        type={type}
                        maxLength={type === "url" ? 2000 : 300}
                        placeholder={type === "url" ? "https://maps.app.goo.gl/…" : undefined}
                        {...props}
                      />
                    )}
                    {field === "mapUrl" && (
                      <small>
                        {details.mapUrl && !isMapUrl(details.mapUrl)
                          ? "This isn't a full https:// link, so the button searches for your venue instead."
                          : "Leave empty to search for the venue by name and address."}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="editor-actions">
              <button
                className="reset-button"
                type="button"
                disabled={pages.filter(isEvent).length >= MAX_EVENTS}
                onClick={addEvent}
              >
                Add an event
              </button>
              {isEvent(page) && (
                <button className="reset-button" type="button" onClick={removeEvent}>
                  Remove this event
                </button>
              )}
              <button className="reset-button" type="button" onClick={reset}>
                Reset to sample text
              </button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

import { useEffect, useState } from "react";
import { initialInvitation } from "../data/invitation";
import { downloadPageImage, downloadPdf } from "../lib/downloadInvitation";
import { templateRegistry } from "../templates/registry";
import type { InvitationPage } from "../templates/types";
import InteractiveCard from "./InteractiveCard";
import TemplatePrice from "./TemplatePrice";

const fieldLabels: Record<keyof Omit<InvitationPage, "id" | "label">, string> = {
  kicker: "Small heading",
  title: "Main heading",
  subtitle: "Subtitle",
  script: "Feature text",
  primary: "Primary detail",
  secondary: "Secondary detail",
  footer: "Footer detail",
};

export default function InvitationStudio({
  onBack,
  templateId,
}: {
  onBack: () => void;
  templateId: string;
}) {
  const [invitation, setInvitation] = useState({
    ...initialInvitation,
    templateId,
  });
  const [activePage, setActivePage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [direction, setDirection] = useState<"next" | "previous">("next");
  const [downloadState, setDownloadState] = useState<"idle" | "pdf" | "image" | "error">("idle");
  const isDownloading = downloadState === "pdf" || downloadState === "image";
  const selectedTemplate = templateRegistry[invitation.templateId] ?? templateRegistry.palace;
  const Template = selectedTemplate.component;
  const page = invitation.pages[activePage];

  const goToPage = (index: number) => {
    const lastIndex = invitation.pages.length - 1;
    if (index !== activePage) setDirection(index > activePage ? "next" : "previous");
    setActivePage(Math.min(Math.max(index, 0), lastIndex));
  };

  const editField = (field: string) => {
    setIsEditing(true);
    // The editor cannot take focus until its opening transition has begun.
    setTimeout(() => {
      const input = document.getElementById(`field-${field}`) as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }, 200);
  };

  const updateField = (
    field: keyof Omit<InvitationPage, "id" | "label">,
    value: string,
  ) => {
    setInvitation((current) => ({
      ...current,
      pages: current.pages.map((item, index) =>
        index === activePage ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const download = async (kind: "pdf" | "image") => {
    setDownloadState(kind);
    try {
      if (kind === "pdf") {
        await downloadPdf(selectedTemplate, invitation.title, invitation.pages);
      } else {
        await downloadPageImage(selectedTemplate, invitation.title, page);
      }
      setDownloadState("idle");
    } catch (error) {
      console.error(error);
      setDownloadState("error");
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft") goToPage(activePage - 1);
      if (event.key === "ArrowRight") goToPage(activePage + 1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePage, invitation.pages.length]);

  return (
    <main className="page-shell">
      <section className="workspace">
        <div className="studio-topbar">
          <button className="back-button" type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to templates
          </button>
          <p>Invitation Studio</p>
        </div>

        <header className="page-header">
          <div>
            <p className="eyebrow">{selectedTemplate.name} collection</p>
            <h2>{invitation.title}</h2>
            <TemplatePrice templateId={selectedTemplate.id} />
          </div>
          <div className="header-actions">
            <button
              className="edit-button"
              type="button"
              aria-expanded={isEditing}
              onClick={() => setIsEditing((open) => !open)}
            >
              {isEditing ? "Close editor" : "Edit invitation"}
            </button>
            <button
              className="edit-button download-button"
              type="button"
              disabled={isDownloading}
              onClick={() => download("pdf")}
            >
              {downloadState === "pdf" ? "Preparing…" : "Download PDF"}
            </button>
          </div>
        </header>
        {downloadState === "error" && (
          <p className="download-error" role="alert">
            {"We couldn't prepare your download. Check your connection and try again."}
          </p>
        )}

        <div className={`layout ${isEditing ? "is-editing" : ""}`}>
          <div className="card-stage">
            <InteractiveCard
              effect={selectedTemplate.effect}
              direction={direction}
              onSwipe={(side) => goToPage(activePage + (side === "next" ? 1 : -1))}
              onEditField={editField}
            >
              <Template key={page.id} page={page} />
            </InteractiveCard>
            <p className="card-hint">Swipe to turn the page · Tap any text to edit it</p>

            <nav className="page-navigation" aria-label="Invitation pages">
              <button
                className="arrow-button"
                type="button"
                aria-label="Previous page"
                disabled={activePage === 0}
                onClick={() => goToPage(activePage - 1)}
              >
                ‹
              </button>

              <div className="page-dots">
                {invitation.pages.map((item, index) => (
                  <button
                    key={item.id}
                    className={index === activePage ? "page-dot is-active" : "page-dot"}
                    type="button"
                    aria-label={`Open ${item.label} page`}
                    aria-current={index === activePage ? "page" : undefined}
                    onClick={() => goToPage(index)}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <button
                className="arrow-button"
                type="button"
                aria-label="Next page"
                disabled={activePage === invitation.pages.length - 1}
                onClick={() => goToPage(activePage + 1)}
              >
                ›
              </button>
            </nav>
            <p className="page-count">
              {String(activePage + 1).padStart(2, "0")} /{" "}
              {String(invitation.pages.length).padStart(2, "0")}
            </p>
            <button
              className="image-button"
              type="button"
              disabled={isDownloading}
              onClick={() => download("image")}
            >
              {downloadState === "image" ? "Preparing…" : "Save this page as an image"}
            </button>
          </div>

          <aside className="editor" aria-hidden={!isEditing}>
            <div className="editor-heading">
              <p className="eyebrow">Live editor</p>
              <h3>Invitation pages</h3>
              <p>Select a page, then update its content.</p>
            </div>

            <label className="invitation-name-field">
              <span>Invitation name</span>
              <input
                type="text"
                value={invitation.title}
                onChange={(event) =>
                  setInvitation((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                tabIndex={isEditing ? 0 : -1}
              />
            </label>

            <div className="editor-tabs" role="tablist" aria-label="Choose page to edit">
              {invitation.pages.map((item, index) => (
                <button
                  key={item.id}
                  className={index === activePage ? "editor-tab is-active" : "editor-tab"}
                  type="button"
                  role="tab"
                  aria-selected={index === activePage}
                  tabIndex={isEditing ? 0 : -1}
                  onClick={() => goToPage(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="fields">
              {(Object.keys(fieldLabels) as Array<keyof typeof fieldLabels>).map((field) => (
                <label key={`${page.id}-${field}`}>
                  <span>{fieldLabels[field]}</span>
                  <input
                    id={`field-${field}`}
                    type="text"
                    value={page[field]}
                    onChange={(event) => updateField(field, event.target.value)}
                    tabIndex={isEditing ? 0 : -1}
                  />
                </label>
              ))}
            </div>

            <button
              className="reset-button"
              type="button"
              tabIndex={isEditing ? 0 : -1}
              onClick={() => {
                setInvitation({ ...initialInvitation, templateId });
                setActivePage(0);
              }}
            >
              Reset all pages
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}

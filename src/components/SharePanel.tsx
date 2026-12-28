import { useState } from "react";
import { invitationLink } from "../lib/invitations";

export default function SharePanel({
  slug,
  title,
  onUnpublish,
}: {
  slug: string;
  title: string;
  onUnpublish: () => void;
}) {
  const [copyLabel, setCopyLabel] = useState("Copy link");
  const link = invitationLink(slug);
  const message = `You're invited! ${title}\n${link}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select the link to copy it");
    }
    setTimeout(() => setCopyLabel("Copy link"), 2500);
  };

  return (
    <section className="share-panel" aria-label="Share your invitation">
      <div>
        <h3>Your invitation is live</h3>
        <a href={link} target="_blank" rel="noreferrer">
          {link}
        </a>
      </div>
      <div className="share-actions">
        <button className="edit-button" type="button" aria-live="polite" onClick={copy}>
          {copyLabel}
        </button>
        <a
          className="edit-button download-button"
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          Share on WhatsApp
        </a>
        <button className="image-button" type="button" onClick={onUnpublish}>
          Take offline
        </button>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { getPublishedInvitation, type PublishedInvitation } from "../lib/invitations";
import { websiteRegistry } from "../templates/registry";

type Status = "loading" | "missing" | "error";

/** The public page guests see at /i/<slug>. */
export default function GuestInvitation({ slug }: { slug: string }) {
  const [invitation, setInvitation] = useState<PublishedInvitation | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getPublishedInvitation(slug).then(
      (found) => {
        if (!isCurrent) return;
        if (!found || !websiteRegistry[found.templateId]) {
          setStatus("missing");
          return;
        }
        document.title = found.title;
        setInvitation(found);
      },
      (error) => {
        console.error(error);
        if (isCurrent) setStatus("error");
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (!invitation) {
    return (
      <main className="guest-page guest-message">
        <p role={status === "loading" ? "status" : "alert"}>
          {status === "loading" && "Opening your invitation…"}
          {status === "missing" &&
            "This invitation isn't available. Please check the link with the couple."}
          {status === "error" &&
            "We couldn't open this invitation. Check your connection and refresh the page."}
        </p>
      </main>
    );
  }

  const Website = websiteRegistry[invitation.templateId].component;
  return (
    <main className="guest-page">
      <div className="guest-column">
        <Website
          pages={invitation.pages}
          details={invitation.details ?? {}}
          isOpen={isOpen}
          onOpen={() => setIsOpen(true)}
        />
        {isOpen && (
          <a className="guest-credit" href="/">
            Made with Aarambh
          </a>
        )}
      </div>
    </main>
  );
}

import { useState } from "react";
import invitationArtwork from "./assets/wedding-invitation-background.png";

type Invitation = {
  prelude: string;
  occasion: string;
  familyLine: string;
  couple: string;
  date: string;
  time: string;
  venue: string;
  address: string;
};

const initialInvitation: Invitation = {
  prelude: "Cordially Invite You To The",
  occasion: "Wedding Ceremony",
  familyLine: "Of Their Beloved Son & Daughter",
  couple: "Ananya & Rishabh",
  date: "Saturday, 22 November 2025",
  time: "11:00 AM Onwards",
  venue: "The Leela Palace Grand Ballroom",
  address: "Civil Lines, Prayagraj · Uttar Pradesh 211001",
};

const fieldLabels: Record<keyof Invitation, string> = {
  prelude: "Invitation line",
  occasion: "Occasion",
  familyLine: "Family line",
  couple: "Couple names",
  date: "Date",
  time: "Time",
  venue: "Venue",
  address: "Address",
};

function InvitationCard({ invitation }: { invitation: Invitation }) {
  return (
    <article className="invitation-card" aria-label={`Wedding invitation for ${invitation.couple}`}>
      <img
        className="invitation-artwork"
        src={invitationArtwork}
        alt=""
        aria-hidden="true"
      />
      <div className="warmth" aria-hidden="true" />
      <div className="invitation-copy">
        <p className="prelude reveal reveal-1">{invitation.prelude}</p>
        <h1 className="occasion reveal reveal-2">{invitation.occasion}</h1>
        <p className="family-line reveal reveal-3">{invitation.familyLine}</p>
        <p className="couple reveal reveal-4">{invitation.couple}</p>
        <div className="ornament reveal reveal-5" aria-hidden="true">
          <span />
          <b>◆</b>
          <span />
        </div>
        <p className="date reveal reveal-5">{invitation.date}</p>
        <p className="time reveal reveal-6">{invitation.time}</p>
        <p className="venue reveal reveal-7">{invitation.venue}</p>
        <p className="address reveal reveal-8">{invitation.address}</p>
      </div>
    </article>
  );
}

export default function App() {
  const [invitation, setInvitation] = useState(initialInvitation);
  const [isEditing, setIsEditing] = useState(false);

  const updateField = (field: keyof Invitation, value: string) => {
    setInvitation((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="page-shell">
      <section className="workspace">
        <header className="page-header">
          <div>
            <p className="eyebrow">Wedding invitation</p>
            <h2>Your celebration, beautifully framed.</h2>
          </div>
          <button
            className="edit-button"
            type="button"
            aria-expanded={isEditing}
            onClick={() => setIsEditing((open) => !open)}
          >
            {isEditing ? "Close editor" : "Edit invitation"}
          </button>
        </header>

        <div className={`layout ${isEditing ? "is-editing" : ""}`}>
          <div className="card-stage">
            <InvitationCard invitation={invitation} />
          </div>

          <aside className="editor" aria-hidden={!isEditing}>
            <div className="editor-heading">
              <p className="eyebrow">Live editor</p>
              <h3>Invitation details</h3>
              <p>Every change appears instantly on the card.</p>
            </div>

            <div className="fields">
              {(Object.keys(fieldLabels) as Array<keyof Invitation>).map((field) => (
                <label key={field}>
                  <span>{fieldLabels[field]}</span>
                  <input
                    type="text"
                    value={invitation[field]}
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
              onClick={() => setInvitation(initialInvitation)}
            >
              Reset to sample
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}

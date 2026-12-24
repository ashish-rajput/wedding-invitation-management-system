import invitationArtwork from "../../assets/modern-vows-background.png";
import type { InvitationTemplateProps } from "../types";

export default function ModernVowsTemplate({ page }: InvitationTemplateProps) {
  return (
    <article
      className="invitation-card modern-card"
      aria-label={`${page.label} invitation page in Modern Vows style`}
    >
      <img className="invitation-artwork" src={invitationArtwork} alt="" aria-hidden="true" />
      <div className="modern-sheen" aria-hidden="true" />
      <div className="invitation-copy">
        <p className="prelude reveal reveal-1" data-field="kicker">{page.kicker}</p>
        <h1 className="occasion reveal reveal-2" data-field="title">{page.title}</h1>
        <p className="family-line reveal reveal-3" data-field="subtitle">{page.subtitle}</p>
        <p className="couple reveal reveal-4" data-field="script">{page.script}</p>
        <div className="ornament reveal reveal-5" aria-hidden="true">
          <span />
          <b>◆</b>
          <span />
        </div>
        <p className="date reveal reveal-5" data-field="primary">{page.primary}</p>
        <p className="venue reveal reveal-6" data-field="secondary">{page.secondary}</p>
        <p className="address reveal reveal-7" data-field="footer">{page.footer}</p>
      </div>
    </article>
  );
}

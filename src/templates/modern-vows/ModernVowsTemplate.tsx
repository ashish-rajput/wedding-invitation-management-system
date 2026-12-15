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
        <p className="prelude reveal reveal-1">{page.kicker}</p>
        <h1 className="occasion reveal reveal-2">{page.title}</h1>
        <p className="family-line reveal reveal-3">{page.subtitle}</p>
        <p className="couple reveal reveal-4">{page.script}</p>
        <div className="ornament reveal reveal-5" aria-hidden="true">
          <span />
          <b>◆</b>
          <span />
        </div>
        <p className="date reveal reveal-5">{page.primary}</p>
        <p className="venue reveal reveal-6">{page.secondary}</p>
        <p className="address reveal reveal-7">{page.footer}</p>
      </div>
    </article>
  );
}

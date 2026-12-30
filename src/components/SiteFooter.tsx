import { socialLinks } from "../data/business";
import { policyLinks } from "../data/policyLinks";

export default function SiteFooter() {
  return (
    <footer className="home-footer">
      <div className="brand footer-brand">
        <span className="brand-mark">A</span>
        <span>Aarambh</span>
      </div>
      <nav className="footer-links" aria-label="Company and policies">
        {policyLinks.map(({ slug, label }) => (
          <a key={slug} href={`/${slug}`}>
            {label}
          </a>
        ))}
      </nav>
      <div className="footer-end">
        <div className="footer-social">
          <a
            href={socialLinks.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Aarambh on Instagram"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4.2" strokeWidth="1.8" />
              <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a
            href={socialLinks.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="Aarambh on LinkedIn"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" strokeWidth="1.8" />
              <path
                d="M8 10.5V17M12 17v-6.5M12 13.5c0-1.8 1.1-3 2.6-3s2.4 1 2.4 3V17"
                strokeWidth="1.8"
              />
              <circle cx="8" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </div>
        <p>© 2026 Aarambh Invitations</p>
      </div>
    </footer>
  );
}

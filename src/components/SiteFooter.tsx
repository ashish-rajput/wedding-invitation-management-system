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
      <p>© 2026 Aarambh Invitations</p>
    </footer>
  );
}

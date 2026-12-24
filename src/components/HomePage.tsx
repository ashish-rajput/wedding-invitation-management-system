import invitationArtwork from "../assets/wedding-invitation-background.png";
import ivoryGardenArtwork from "../assets/ivory-garden-background.png";
import TemplatePrice from "./TemplatePrice";
import modernVowsArtwork from "../assets/modern-vows-background.png";

const features = [
  {
    number: "01",
    title: "Beautifully multi-page",
    text: "Tell the whole story with dedicated pages for your welcome, ceremony, venue, RSVP and every celebration.",
  },
  {
    number: "02",
    title: "Edit every detail",
    text: "Update names, dates, timings and locations in real time. Your design responds instantly as you type.",
  },
  {
    number: "03",
    title: "Share from anywhere",
    text: "A refined digital experience made for phones, so every guest can keep your celebration close at hand.",
  },
];

const steps = [
  ["Choose", "Begin with a design that feels like you."],
  ["Personalize", "Make every page distinctly yours."],
  ["Celebrate", "Download your invitation and share it with the people you love."],
];

export default function HomePage({
  onOpenStudio,
}: {
  onOpenStudio: (templateId?: string) => void;
}) {
  return (
    <main className="home">
      <nav className="home-nav" aria-label="Main navigation">
        <button className="brand" type="button" onClick={() => window.scrollTo({ top: 0 })}>
          <span className="brand-mark">A</span>
          <span>Aarambh</span>
        </button>
        <div className="nav-links">
          <a href="#templates">Templates</a>
          <a href="#how-it-works">How it works</a>
          <a href="#features">Features</a>
        </div>
        <button className="nav-cta" type="button" onClick={() => onOpenStudio("palace")}>
          Start creating
        </button>
      </nav>

      <section className="home-hero">
        <div className="hero-copy">
          <p className="home-kicker">Digital invitations, thoughtfully made</p>
          <h1>
            Your celebration,
            <em>beautifully told.</em>
          </h1>
          <p className="hero-intro">
            Create an elegant, multi-page wedding invitation that feels personal,
            looks extraordinary and is ready to share in minutes.
          </p>
          <div className="hero-actions">
            <button className="primary-cta" type="button" onClick={() => onOpenStudio("palace")}>
              Create your invitation <span aria-hidden="true">→</span>
            </button>
            <a className="text-link" href="#templates">
              Explore designs
            </a>
          </div>
          <div className="hero-proof">
            <div className="proof-avatars" aria-hidden="true">
              <span>AR</span>
              <span>NK</span>
              <span>SM</span>
            </div>
            <p>
              <strong>Made for modern celebrations</strong>
              <span>Elegant on every screen</span>
            </p>
          </div>
        </div>

        <div className="hero-visual" aria-label="Royal Palace invitation preview">
          <div className="hero-flower flower-one" aria-hidden="true">✦</div>
          <div className="hero-flower flower-two" aria-hidden="true">✦</div>
          <div className="preview-card preview-back">
            <img src={invitationArtwork} alt="" />
          </div>
          <div className="preview-card preview-front">
            <img src={invitationArtwork} alt="" />
            <div className="preview-copy">
              <small>Together with their families</small>
              <strong>Ananya <i>&</i> Rishabh</strong>
              <span>22 · 11 · 2025</span>
            </div>
          </div>
          <div className="floating-note">
            <span>4</span>
            <p>beautifully<br />connected pages</p>
          </div>
        </div>
      </section>

      <section className="home-section template-section" id="templates">
        <div className="section-heading">
          <div>
            <p className="home-kicker">The template collection</p>
            <h2>Find a design that feels like yours.</h2>
          </div>
          <p>
            Begin with an artful foundation, then personalize every page to tell your
            story exactly as you imagined it.
          </p>
        </div>

        <div className="template-grid">
          <article className="template-card available">
            <button
              type="button"
              onClick={() => onOpenStudio("palace")}
              aria-label="Open Royal Palace template"
            >
              <div className="template-image">
                <img src={invitationArtwork} alt="Ornate Royal Palace wedding invitation" />
                <span className="template-badge">Available now</span>
                <span className="template-action">Customize this design →</span>
              </div>
              <div className="template-meta">
                <div>
                  <h3>Royal Palace</h3>
                  <p>Regal · Traditional · Warm</p>
                  <TemplatePrice templateId="palace" />
                </div>
                <span>01</span>
              </div>
            </button>
          </article>

          <article className="template-card available">
            <button
              type="button"
              onClick={() => onOpenStudio("ivory-garden")}
              aria-label="Open Ivory Garden template"
            >
              <div className="template-image">
                <img src={ivoryGardenArtwork} alt="Botanical Ivory Garden wedding invitation" />
                <span className="template-badge">Available now</span>
                <span className="template-action">Customize this design →</span>
              </div>
              <div className="template-meta">
                <div>
                  <h3>Ivory Garden</h3>
                  <p>Botanical · Soft · Romantic</p>
                  <TemplatePrice templateId="ivory-garden" />
                </div>
                <span>02</span>
              </div>
            </button>
          </article>

          <article className="template-card available">
            <button
              type="button"
              onClick={() => onOpenStudio("modern-vows")}
              aria-label="Open Modern Vows template"
            >
              <div className="template-image">
                <img src={modernVowsArtwork} alt="Minimal burgundy Modern Vows wedding invitation" />
                <span className="template-badge dark-badge">Available now</span>
                <span className="template-action">Customize this design →</span>
              </div>
              <div className="template-meta">
                <div>
                  <h3>Modern Vows</h3>
                  <p>Editorial · Minimal · Refined</p>
                  <TemplatePrice templateId="modern-vows" />
                </div>
                <span>03</span>
              </div>
            </button>
          </article>
        </div>
      </section>

      <section className="home-section features-section" id="features">
        <div className="features-intro">
          <p className="home-kicker">More than an invitation</p>
          <h2>One beautiful place for every meaningful detail.</h2>
          <button
            className="secondary-cta"
            type="button"
            onClick={() => onOpenStudio("palace")}
          >
            Experience the studio
          </button>
        </div>
        <div className="feature-list">
          {features.map((feature) => (
            <article key={feature.number}>
              <span>{feature.number}</span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section process-section" id="how-it-works">
        <div className="process-heading">
          <p className="home-kicker">Simple by design</p>
          <h2>From first edit to final share.</h2>
        </div>
        <div className="process-grid">
          {steps.map(([title, text], index) => (
            <article key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-cta">
        <div>
          <p className="home-kicker">Your story begins here</p>
          <h2>Make an invitation worth remembering.</h2>
          <button className="light-cta" type="button" onClick={() => onOpenStudio("palace")}>
            Start with Royal Palace <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="closing-monogram" aria-hidden="true">A</div>
      </section>

      <footer className="home-footer">
        <div className="brand footer-brand">
          <span className="brand-mark">A</span>
          <span>Aarambh</span>
        </div>
        <p>Digital wedding invitations, made with intention.</p>
        <p>© 2026 Aarambh Invitations</p>
      </footer>
    </main>
  );
}

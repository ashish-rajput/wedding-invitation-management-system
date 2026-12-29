import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import invitationArtwork from "../assets/wedding-invitation-background.png";
import ivoryGardenArtwork from "../assets/ivory-garden-background.png";
import { useTemplateCatalog } from "../lib/templateCatalog";
import type { TemplateCategory } from "../templates/types";
import mandapArtwork from "../assets/rose-pavilion-background.webp";
import rosePavilionArtwork from "../assets/rose-pavilion-gate.webp";
import SiteFooter from "./SiteFooter";
import TemplatePrice from "./TemplatePrice";
import modernVowsArtwork from "../assets/modern-vows-background.png";

const cards: Record<string, { artwork: string; alt: string; style: string; isDark?: boolean }> = {
  palace: {
    artwork: invitationArtwork,
    alt: "Ornate Royal Palace wedding invitation",
    style: "Regal · Traditional · Warm",
  },
  "ivory-garden": {
    artwork: ivoryGardenArtwork,
    alt: "Botanical Ivory Garden wedding invitation",
    style: "Botanical · Soft · Romantic",
  },
  "modern-vows": {
    artwork: modernVowsArtwork,
    alt: "Minimal burgundy Modern Vows wedding invitation",
    style: "Editorial · Minimal · Refined",
    isDark: true,
  },
  "palace-website": {
    artwork: invitationArtwork,
    alt: "Royal Palace wedding website",
    style: "Opening doors · Countdown · Directions",
  },
  "rose-pavilion": {
    artwork: rosePavilionArtwork,
    alt: "Rose Pavilion wedding website with a floral palace gate",
    style: "Floral gate · Scratch card · Petals",
  },
};

const categories: { id: TemplateCategory; label: string; text: string; icon: ReactNode }[] = [
  {
    id: "pdf",
    label: "PDF",
    text: "A four-page card to download and send as a file on WhatsApp or email.",
    icon: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Zm0 0v5h5M12 11.5v5.5m-2.5-2.5L12 17l2.5-2.5" />,
  },
  {
    id: "website",
    label: "Website",
    text: "An animated page with a countdown and directions, shared as one link.",
    icon: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3ZM3.3 9.5h17.4M3.3 14.5h17.4" />,
  },
];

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
  ["Celebrate", "Download it as a PDF or publish it as a website, then share it with the people you love."],
];

export default function HomePage({
  onOpenStudio,
  onOpenAccount,
}: {
  onOpenStudio: (templateId?: string) => void;
  /** Left out when accounts are not available. */
  onOpenAccount?: () => void;
}) {
  const templates = useTemplateCatalog().filter(({ id, isAvailable }) => isAvailable && cards[id]);
  const [category, setCategory] = useState<TemplateCategory>("pdf");
  const visibleTemplates = templates.filter((template) => template.category === category);
  const [hasSwitched, setHasSwitched] = useState(false);
  const categoryBarRef = useRef<HTMLDivElement>(null);

  const showDesigns = () => {
    const bar = categoryBarRef.current;
    bar?.scrollIntoView({ behavior: "smooth", block: "start" });
    bar?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  };

  const chooseCategory = (next: TemplateCategory) => {
    if (next === category) return;
    setCategory(next);
    setHasSwitched(true);
  };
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
        <div className="nav-actions">
          {onOpenAccount && (
            <button className="nav-cta" type="button" onClick={onOpenAccount}>
              My invitations
            </button>
          )}
          <button className="nav-cta" type="button" onClick={showDesigns}>
            Start creating
          </button>
        </div>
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
            <button className="primary-cta" type="button" onClick={showDesigns}>
              Explore designs <span aria-hidden="true">→</span>
            </button>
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

        <div className="hero-visual" role="img" aria-label="Two wedding invitation designs: a floral mandap at sunset and a rose-covered palace gate">
          <div className="hero-flower flower-one" aria-hidden="true">✦</div>
          <div className="hero-flower flower-two" aria-hidden="true">✦</div>
          <div className="preview-card preview-back">
            <img src={rosePavilionArtwork} alt="" />
          </div>
          <div className="preview-card preview-front">
            <img src={mandapArtwork} alt="" />
            <div className="preview-copy">
              <small>Together with their families</small>
              <strong>Ananya <i>&</i> Rishabh</strong>
              <span>20 · 11 · 2027</span>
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

        <div className="category-bar" ref={categoryBarRef}>
          <div
            className="category-switch"
            role="group"
            aria-label="Type of invitation"
            data-active={category}
          >
            {categories.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() => chooseCategory(id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {icon}
                </svg>
                <span>
                  {label}
                  <span className="category-suffix"> invitations</span>
                </span>
              </button>
            ))}
          </div>
          <p key={category} aria-live="polite">
            <strong>
              {visibleTemplates.length} {category === "pdf" ? "PDF" : "website"}{" "}
              {visibleTemplates.length === 1 ? "design" : "designs"}
            </strong>
            {categories.find(({ id }) => id === category)?.text}
          </p>
        </div>

        <div
          className="template-grid"
          key={category}
          data-enter={hasSwitched ? (category === "website" ? "right" : "left") : undefined}
        >
          {visibleTemplates.map(({ id, name }, index) => {
            const card = cards[id];
            return (
              <article
                className="template-card available"
                key={id}
                style={{ "--order": index } as CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => onOpenStudio(id)}
                  aria-label={`Open ${name} template`}
                >
                  <div className="template-image">
                    <img src={card.artwork} alt={card.alt} />
                    <span className={`template-badge ${card.isDark ? "dark-badge" : ""}`}>
                      {category === "pdf" ? "PDF card" : "Website"}
                    </span>
                    <span className="template-action">Customize this design →</span>
                  </div>
                  <div className="template-meta">
                    <div>
                      <h3>{name}</h3>
                      <p>{card.style}</p>
                      <TemplatePrice templateId={id} />
                    </div>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
        {visibleTemplates.length === 0 && <p>New designs are on their way. Please check back soon.</p>}
      </section>

      <section className="home-section features-section" id="features">
        <div className="features-intro">
          <p className="home-kicker">More than an invitation</p>
          <h2>One beautiful place for every meaningful detail.</h2>
          <button
            className="secondary-cta"
            type="button"
            onClick={showDesigns}
          >
            Explore designs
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
          <button className="light-cta" type="button" onClick={showDesigns}>
            Explore designs <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="closing-monogram" aria-hidden="true">A</div>
      </section>

      <SiteFooter />
    </main>
  );
}

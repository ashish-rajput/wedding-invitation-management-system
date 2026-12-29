import { useEffect, useState } from "react";
import artwork from "../../assets/wedding-invitation-background.png";
import { particles } from "../../lib/particles";
import { isEvent } from "../../lib/websiteContent";
import { formatIndia, indiaTime, mapLink } from "../../lib/websiteDetails";
import type { WebsiteTemplateProps } from "../types";
import "./palace-website.css";

const initials = (names: string) =>
  names
    .split(/\s*(?:&|\+|\band\b|\bweds\b|और)\s*/i)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => Array.from(name)[0])
    .join(" & ");

function Countdown({ date }: { date: Date }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.floor((date.getTime() - now) / 1000);
  if (seconds <= 0) return null;
  const parts = [
    ["Days", Math.floor(seconds / 86400)],
    ["Hours", Math.floor(seconds / 3600) % 24],
    ["Minutes", Math.floor(seconds / 60) % 60],
    ["Seconds", seconds % 60],
  ] as const;

  return (
    <section className="pw-countdown" aria-label="Time until the wedding">
      <h2>Counting the moments</h2>
      <dl>
        {parts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{String(value).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const Ornament = () => (
  <div className="pw-ornament" aria-hidden="true">
    <span />◆<span />
  </div>
);

/** data-page and data-field let the editor open whatever is tapped in the preview. */
export default function PalaceWebsite({ pages, details, isOpen, onOpen }: WebsiteTemplateProps) {
  const find = (id: string) => pages.find((page) => page.id === id);
  const welcome = find("welcome");
  const venue = find("venue");
  const closing = find("closing");
  const events = pages.filter(isEvent);
  const date = indiaTime(details.startsAt);
  const map = mapLink(details, venue);
  const names = welcome?.script ?? "";

  return (
    <article className={`pw ${isOpen ? "is-open" : ""}`}>
      <div className="pw-doors" inert={isOpen}>
        <div className="pw-door pw-door-left" aria-hidden="true" />
        <div className="pw-door pw-door-right" aria-hidden="true" />
        <button className="pw-seal" type="button" onClick={onOpen}>
          <span className="pw-seal-mark" aria-hidden="true">
            {initials(names) || "♥"}
          </span>
          <span className="pw-seal-label">Tap to open</span>
        </button>
      </div>

      <div className="pw-content" inert={!isOpen}>
        {welcome && (
          <header className="pw-hero" data-page="welcome">
            <img src={artwork} alt="" />
            <div className="card-effects effect-sparks" aria-hidden="true">
              {particles.map((style, index) => (
                <i className="particle" key={index} style={style} />
              ))}
            </div>
            <div className="pw-hero-copy">
              <p data-field="kicker">{welcome.kicker}</p>
              <p data-field="subtitle">{welcome.subtitle}</p>
              <h1 className={names.length > 20 ? "is-long" : ""} data-field="script">
                {names}
              </h1>
              <Ornament />
              {date && (
                <p className="pw-date" data-field="startsAt">
                  {formatIndia(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
              <p data-field="primary">{welcome.primary}</p>
            </div>
          </header>
        )}

        {date && <Countdown date={date} />}

        {events.length > 0 && (
          <section className="pw-section">
            <h2>The celebrations</h2>
            <Ornament />
            <ol className="pw-events">
              {events.map((event) => (
                <li key={event.id} data-page={event.id}>
                  <h3 data-field="title">{event.title}</h3>
                  <p className="pw-event-time" data-field="primary">{event.primary}</p>
                  <p data-field="secondary">{event.secondary}</p>
                  {event.footer && <p className="pw-note" data-field="footer">{event.footer}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {venue && (
          <section className="pw-section pw-venue" data-page="venue">
            <h2 data-field="title">{venue.title}</h2>
            <Ornament />
            <p className="pw-hall" data-field="subtitle">{venue.subtitle}</p>
            <address>
              <span data-field="primary">{venue.primary}</span>
              <span data-field="secondary">{venue.secondary}</span>
            </address>
            {map && (
              <a className="pw-button" href={map} target="_blank" rel="noreferrer">
                Get directions
              </a>
            )}
            {venue.footer && <p className="pw-note" data-field="footer">{venue.footer}</p>}
          </section>
        )}

        {closing && (
          <footer className="pw-closing" data-page="closing">
            <h2 data-field="title">{closing.title}</h2>
            <p data-field="subtitle">{closing.subtitle}</p>
            <p className="pw-sign-off" data-field="script">{closing.script}</p>
            <p className="pw-families" data-field="primary">{closing.primary}</p>
            {closing.secondary && (
              <a href={`tel:${closing.secondary.replace(/[^+\d]/g, "")}`} data-field="secondary">
                {closing.secondary}
              </a>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}

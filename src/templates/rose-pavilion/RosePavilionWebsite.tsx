import { useEffect, useRef, useState, type CSSProperties } from "react";
import pavilion from "../../assets/rose-pavilion-background.webp";
import gate from "../../assets/rose-pavilion-gate.webp";
import { isEvent } from "../../lib/websiteContent";
import { formatIndia, indiaTime, mapLink } from "../../lib/websiteDetails";
import { photoUrl } from "../../lib/photos";
import type { InvitationPage, WebsiteTemplateProps } from "../types";
import { Brocade, Embroidery, FloralSpray, Flower, Icon, InvitationArt } from "./artwork";
import { downloadCalendarEvent } from "./calendar";
import "./rose-pavilion.css";
import ScratchCard from "./ScratchCard";

const label = "font-sans text-[12px] font-semibold uppercase tracking-[.23em]";
const button =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-sm px-6 text-sm font-semibold transition-colors";
const heading = "mt-2 font-serif text-5xl leading-none font-semibold tracking-[-.045em]";
const dayColors = ["#f8e9db", "#f4e3e1", "#f4e5dc", "#eee0e5"];

type CelebrationDay = { id: string; date: Date | null; title: string; events: InvitationPage[] };

/** Groups events by date, in order. Events without a date come last. */
function groupByDay(pages: InvitationPage[]): CelebrationDay[] {
  const days = new Map<string, CelebrationDay>();
  const sorted = pages
    .filter(isEvent)
    .sort((a, b) => (a.primary || "9").localeCompare(b.primary || "9"));
  for (const event of sorted) {
    const date = indiaTime(event.primary);
    const id = date ? `day-${event.primary.slice(0, 10)}` : "day-later";
    const day = days.get(id) ?? { id, date, title: "", events: [] };
    day.title ||= event.footer;
    day.events.push(event);
    days.set(id, day);
  }
  return [...days.values()];
}

function WeddingCover({
  page,
  isOpen: opened,
  onOpen,
}: {
  page: InvitationPage;
  isOpen: boolean;
  onOpen: () => void;
}) {
  const letter = useRef<HTMLHeadingElement>(null);

  function open() {
    onOpen();
    requestAnimationFrame(() => letter.current?.focus({ preventScroll: true }));
  }

  return (
    <section
      data-page="welcome"
      aria-label="Wedding invitation cover"
      className="relative isolate h-(--screen) min-h-[540px] overflow-hidden bg-[#efbea8] text-center @min-[500px]:h-[min(980px,var(--screen))] @min-[500px]:min-h-[700px]"
    >
      <img
        src={pavilion}
        width="864"
        height="1536"
        alt=""
        className={`absolute inset-0 size-full object-cover ${opened ? "motion-safe:animate-[rp-pavilion-reveal_2.7s_cubic-bezier(.16,1,.3,1)_both]" : ""}`}
      />
      <div className="absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-[#fff0df]/80 via-[#fff0df]/55 to-transparent" />
      {opened && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[11] hidden bg-[radial-gradient(ellipse_at_center,#fff1cc_0%,#ffdb8860_26%,transparent_70%)] opacity-0 motion-safe:block motion-safe:animate-[rp-door-light_1.5s_.21s_ease-out_both]"
          />
          <div className="absolute inset-x-8 top-[7%] grid justify-items-center motion-safe:animate-[rp-cover-letter_1.3s_.8s_cubic-bezier(.16,1,.3,1)_both]">
            <Flower size={29} />
            <p className={`${label} mt-2`} data-field="kicker">
              {page.kicker}
            </p>
            <h1
              ref={letter}
              tabIndex={-1}
              className="mt-4 font-serif text-[clamp(34px,9.6cqi,62px)] leading-[.85] font-semibold tracking-[-.045em] focus-visible:outline-2"
            >
              <span data-field="primary">{page.primary}</span>{" "}
              <i className="my-2 block text-[.54em] text-bronze">&amp;</i>{" "}
              <span data-field="secondary">{page.secondary}</span>
            </h1>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[12] hidden motion-safe:block"
          >
            {Array.from({ length: 26 }, (_, i) => (
              <span
                key={i}
                className={`absolute -top-6 rounded-[75%_24%] opacity-0 motion-safe:animate-[rp-petal-drift_3.2s_ease-in-out_both] ${["bg-[#cc7683]", "bg-[#f7cc8a]", "bg-[#a74460]"][i % 3]}`}
                style={
                  {
                    left: `${(i * 37 + 7) % 101}%`,
                    width: `${5 + (i % 7)}px`,
                    height: `${8 + (i % 9)}px`,
                    "--drift": `${i % 2 ? -46 : 46}px`,
                    animationDelay: `${440 + ((i * 67) % 1200)}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 bg-[#d59987] transition-transform duration-[1250ms] ease-[cubic-bezier(.6,.06,.19,1)] ${side === "left" ? `[clip-path:inset(0_50%_0_0)] ${opened ? "-translate-x-[52%]" : ""}` : `[clip-path:inset(0_0_0_50%)] ${opened ? "translate-x-[52%]" : ""}`}`}
        >
          <img
            src={gate}
            width="864"
            height="1536"
            alt=""
            fetchPriority={side === "left" ? "high" : "auto"}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-2 border border-[#ffdfab]/80" />
          <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#643e2e]/80 shadow-[2px_0_3px_#3e2412]" />
        </div>
      ))}
      {!opened ? (
        <>
          <p
            className={`${label} absolute inset-x-0 top-[5.5%] z-20 mx-auto w-fit max-w-[82%] rounded-3xl border border-[#b98a5b] bg-[#fff1dc] px-4 py-2.5 text-bronze shadow-lg`}
            data-field="title"
          >
            {page.title}
          </p>
          <div className="absolute inset-x-0 bottom-3 z-20 bg-gradient-to-t from-[#d7a096] via-[#d7a096]/95 to-transparent px-4 pt-9 pb-4 @min-[500px]:pb-8">
            <div className="mb-2 flex items-center justify-center gap-2 text-[#714230]">
              <span className="h-px w-8 bg-current" />
              <Flower size={22} />
              <span className="h-px w-8 bg-current" />
            </div>
            <h1
              className="font-serif text-[clamp(36px,11cqi,67px)] leading-none font-semibold tracking-[-.05em]"
              data-field="script"
            >
              {page.script}
            </h1>
            <p className={`${label} mt-2 mb-3 text-wine`} data-field="subtitle">
              {page.subtitle}
            </p>
            <button
              type="button"
              onClick={open}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#9d6146] bg-[#fff2dc] px-6 font-serif text-xl font-bold text-wine shadow-[0_4px_12px_#55292341] transition-colors hover:bg-white"
            >
              Tap to Open <Icon name="arrow" size={17} />
            </button>
          </div>
        </>
      ) : (
        <a
          href="#family-invitation"
          className="absolute inset-x-0 bottom-8 z-20 mx-auto inline-flex min-h-12 w-fit items-center gap-2 rounded-full border border-[#a37149] bg-[#fff1db] px-5 text-sm font-semibold text-wine shadow-lg motion-safe:animate-[rp-card-rise_.6s_1s_ease-out_both]"
        >
          Scroll to the invitation <Icon name="down" size={17} />
        </a>
      )}
      <Brocade className="absolute inset-x-0 bottom-0 z-30" />
    </section>
  );
}

function Portrait({
  name,
  role,
  field,
  photo,
  photoField,
}: {
  name: string;
  role: string;
  field: string;
  photo?: string;
  photoField: string;
}) {
  const url = photoUrl(photo);
  // The initial shows through when there is no photo, or it cannot load.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return (
    <figure className="min-w-0">
      <div
        data-page="couple"
        data-field={photoField}
        className="relative mx-auto grid aspect-[3/4] w-full max-w-[170px] place-items-center overflow-hidden rounded-t-full border-[3px] border-[#fff8eb] bg-[radial-gradient(ellipse_at_top,#f5d8bd,#dca893)] shadow-[0_0_0_1px_#aa7751,0_8px_16px_#6a38202b]"
      >
        <Embroidery className="absolute inset-x-0 top-[21%] w-full text-[#744231]/40" />
        <span
          aria-hidden="true"
          className="relative font-serif text-[clamp(49px,13cqi,74px)] text-[#733e35] italic"
        >
          {Array.from(name.trim())[0]}
        </span>
        {url && url !== failedUrl && (
          <img
            src={url}
            alt={name}
            onError={() => setFailedUrl(url)}
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </div>
      <figcaption className="mt-4">
        <p className={`${label} text-bronze`}>{role}</p>
        <p
          className="mt-1 font-serif text-[clamp(23px,5.7cqi,32px)] leading-none font-semibold"
          data-field={field}
        >
          {name}
        </p>
      </figcaption>
    </figure>
  );
}

export default function RosePavilionWebsite({
  pages,
  details,
  isOpen,
  onOpen,
  isPreview,
}: WebsiteTemplateProps) {
  const invitation = useRef<HTMLElement>(null);
  const [shareStatus, setShareStatus] = useState("");
  const find = (id: string) => pages.find((page) => page.id === id);
  const welcome = find("welcome");
  const family = find("family");
  const couple = find("couple");
  const dateSection = find("date");
  const celebrations = find("celebrations");
  const venue = find("venue");
  const closing = find("closing");
  const days = groupByDay(pages);
  const date = indiaTime(details.startsAt);
  const map = mapLink(details, venue);
  const bride = welcome?.primary ?? "";
  const groom = welcome?.secondary ?? "";

  useEffect(() => {
    if (!invitation.current || !("IntersectionObserver" in window)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Map<Element, Animation>();
    const shown = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target;
          if (!entry.isIntersecting) {
            shown.delete(target);
            continue;
          }
          if (entry.intersectionRatio < 0.16 || shown.has(target)) continue;
          shown.add(target);
          if (reducedMotion.matches || typeof target.animate !== "function") continue;
          animations.get(target)?.cancel();
          const from = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) ? -1 : 1;
          const distance = target.matches("article") ? 48 : 34;
          const animation = target.animate(
            [
              { opacity: 0.52, transform: `translateY(${distance * from}px) scale(.956)` },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            { duration: 850, easing: "cubic-bezier(.16,1,.3,1)" },
          );
          animations.set(target, animation);
          animation.onfinish = () => {
            if (animations.get(target) === animation) animations.delete(target);
          };
        }
      },
      { threshold: [0, 0.16] },
    );
    invitation.current
      .querySelectorAll("[data-scroll-motion]")
      .forEach((node) => observer.observe(node));
    function cancelMotion() {
      if (!reducedMotion.matches) return;
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    }
    reducedMotion.addEventListener("change", cancelMotion);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", cancelMotion);
      animations.forEach((animation) => animation.cancel());
    };
  }, [pages.length]);

  async function share() {
    if (isPreview) {
      setShareStatus("Guests can copy the link here once you publish.");
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setShareStatus("Invitation link copied.");
    } catch {
      setShareStatus("Copy the address from your browser to share the invitation.");
    }
  }

  function saveDate() {
    if (!date) return;
    downloadCalendarEvent({
      date,
      title: `${bride} & ${groom} | Wedding Day`,
      location: [venue?.title, venue?.primary].filter(Boolean).join(", "),
    });
  }

  return (
    <article ref={invitation} className="rp bg-[#f8edda] text-wine">
      {welcome && <WeddingCover page={welcome} isOpen={isOpen} onOpen={onOpen} />}
      <div className="relative isolate bg-[radial-gradient(#97654725_.65px,transparent_.65px)] bg-[size:7px_7px] px-[11px]">
        <Brocade className="absolute inset-y-0 left-0 !h-full w-[11px] border-y-0 border-r" />
        <Brocade className="absolute inset-y-0 right-0 !h-full w-[11px] border-y-0 border-l" />
        {family && (
          <section
            id="family-invitation"
            data-page="family"
            data-scroll-motion
            className="relative isolate overflow-hidden px-5 py-14 text-center"
          >
            <FloralSpray
              id="family-left"
              className="pointer-events-none absolute -top-2 -left-1 -z-10 w-[98px] opacity-75"
            />
            <FloralSpray
              id="family-right"
              className="pointer-events-none absolute -top-2 -right-1 -z-10 w-[98px] -scale-x-100 opacity-75"
            />
            <div className="mb-3 flex justify-center text-bronze">
              <Flower size={31} />
            </div>
            <p className={`${label} text-bronze`} data-field="kicker">
              {family.kicker}
            </p>
            <h2
              className="mt-3 font-serif text-5xl leading-[.9] font-semibold tracking-[-.04em]"
              data-field="title"
            >
              {family.title}
            </h2>
            <p
              className="mx-auto mt-5 max-w-[290px] text-[15px] leading-relaxed text-muted"
              data-field="subtitle"
            >
              {family.subtitle}
            </p>
            <p className="mt-5 font-serif text-[35px] leading-none font-semibold">
              {bride} <i className="mx-0.5 text-[.7em] text-bronze">&amp;</i> {groom}
            </p>
          </section>
        )}
        <Brocade />
        {couple && (
          <section
            data-page="couple"
            data-scroll-motion
            className="relative isolate overflow-hidden px-5 pt-11 pb-12 text-center"
          >
            <p className={`${label} text-bronze`} data-field="kicker">
              {couple.kicker}
            </p>
            <h2 className={heading} data-field="title">
              {couple.title}
            </h2>
            <div
              data-page="welcome"
              className="mx-auto mt-8 grid max-w-[390px] grid-cols-2 items-start gap-4"
            >
              <Portrait
                name={bride}
                role="The Bride"
                field="primary"
                photo={details.bridePhoto}
                photoField="bridePhoto"
              />
              <Portrait
                name={groom}
                role="The Groom"
                field="secondary"
                photo={details.groomPhoto}
                photoField="groomPhoto"
              />
            </div>
          </section>
        )}
        <Brocade />
        {dateSection && date && (
          <section
            id="wedding-date"
            data-page="date"
            data-scroll-motion
            className="bg-[#f2e0c9]/65 px-4 py-11 text-center"
          >
            <div className="mb-3 flex justify-center text-bronze">
              <Flower size={24} />
            </div>
            <p className={`${label} text-bronze`} data-field="kicker">
              {dateSection.kicker}
            </p>
            <h2 className={heading} data-field="title">
              {dateSection.title}
            </h2>
            <p
              className="mx-auto mt-3 mb-5 max-w-[290px] text-[15px] leading-relaxed text-muted"
              data-field="subtitle"
            >
              {dateSection.subtitle}
            </p>
            <ScratchCard date={date} city={dateSection.primary} onSaveDate={saveDate} />
          </section>
        )}
        <Brocade />

        {celebrations && days.length > 0 && (
          <section id="celebrations" data-page="celebrations" className="px-4 pt-12 pb-14">
            <div data-scroll-motion className="mb-10 text-center">
              <div className="mb-3 flex items-center justify-center gap-3 text-bronze">
                <span className="h-px w-7 bg-bronze/45" />
                <Flower size={19} />
                <span className="h-px w-7 bg-bronze/45" />
              </div>
              <p className={`${label} text-bronze`} data-field="kicker">
                {celebrations.kicker}
              </p>
              <h2 className={heading} data-field="title">
                {celebrations.title}
              </h2>
              <p className="mt-3 text-[15px] leading-6 text-muted" data-field="subtitle">
                {celebrations.subtitle}
              </p>
            </div>
            {days.length > 1 && (
              <nav
                aria-label="Jump to a celebration date"
                className="mx-auto mb-9 flex flex-wrap justify-center gap-2"
              >
                {days.map(
                  (day) =>
                    day.date && (
                      <a
                        key={day.id}
                        href={`#${day.id}`}
                        className="inline-flex min-h-11 items-center rounded-sm border border-line px-4 text-sm font-semibold hover:bg-[#f3e1d9]"
                      >
                        {formatIndia(day.date, { day: "numeric", month: "long" })}
                      </a>
                    ),
                )}
              </nav>
            )}
            <div className="grid gap-7">
              {days.map((day, index) => (
                <article
                  key={day.id}
                  id={day.id}
                  data-page={day.events[0].id}
                  data-scroll-motion
                  className="relative scroll-mt-5 rounded-sm border border-[#b08757] px-3 pt-6 pb-5 shadow-[inset_0_0_0_4px_#e9c897,0_6px_15px_#6a36231d] transition-[border-color,box-shadow] target:border-bronze target:shadow-[0_6px_28px_#551c3221] @min-[500px]:px-6"
                  style={{ backgroundColor: dayColors[index % dayColors.length] }}
                >
                  <Brocade className="absolute -inset-x-1 -top-1 rounded-full" />
                  <Brocade className="absolute -inset-x-1 -bottom-1 rounded-full" />
                  {day.date && (
                    <div className="flex items-center gap-3 border-b border-wine/20 pb-4 @min-[500px]:gap-6">
                      <div className="flex min-w-12 flex-col items-center border-r border-wine/20 pr-2 text-bronze @min-[500px]:pr-5">
                        <span className="font-serif text-[49px] leading-[.85]">
                          {formatIndia(day.date, { day: "numeric" })}
                        </span>
                        <span className={`${label} mt-2`}>
                          {formatIndia(day.date, { month: "short" })}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className={`${label} text-bronze`}>
                          {formatIndia(day.date, { weekday: "long" })}
                        </p>
                        {day.title && (
                          <h3 className="mt-1 font-serif text-[31px] leading-[.95] tracking-[-.025em] @min-[500px]:text-[38px]">
                            {day.title}
                          </h3>
                        )}
                      </div>
                    </div>
                  )}
                  <ul className="divide-y divide-wine/15">
                    {day.events.map((event) => {
                      const time = indiaTime(event.primary);
                      return (
                        <li
                          key={event.id}
                          data-page={event.id}
                          className="grid grid-cols-[63px_1fr] items-start gap-2 pt-4 pb-3 @min-[500px]:grid-cols-[78px_1fr]"
                        >
                          <p
                            className="pt-1 text-sm font-semibold text-bronze"
                            data-field="primary"
                          >
                            {time &&
                              formatIndia(time, {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                              }).toUpperCase()}
                          </p>
                          <div className="min-w-0">
                            <h4
                              className="font-serif text-[26px] leading-none font-semibold"
                              data-field={event.title ? "title" : "subtitle"}
                            >
                              {event.title || event.subtitle}
                            </h4>
                            {event.title && (
                              <p className="mt-1 text-sm text-muted" data-field="subtitle">
                                {event.subtitle}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}
        <Brocade />
        {venue && (
          <section
            id="venue"
            data-page="venue"
            data-scroll-motion
            className="bg-[#f3e3cd] px-5 py-11"
          >
            <div className="mx-auto grid items-center gap-7 text-center">
              <div className="min-w-0">
                <div className="mb-3 flex justify-center text-bronze">
                  <Flower size={26} />
                </div>
                <p className={`${label} text-bronze`} data-field="kicker">
                  {venue.kicker}
                </p>
                <h2
                  className="mt-2 font-serif text-[clamp(42px,8cqi,57px)] leading-[.93] font-semibold tracking-[-.045em]"
                  data-field="title"
                >
                  {venue.title}
                </h2>
                <p className="mt-3 text-[17px] text-muted" data-field="primary">
                  {venue.primary}
                </p>
                {map && (
                  <a
                    href={map}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${button} mt-6 bg-wine text-paper hover:bg-[#6f233f]`}
                  >
                    Find on Google Maps <Icon name="arrow" />
                  </a>
                )}
              </div>
              <div className="mx-auto w-full max-w-[190px]">
                <InvitationArt />
              </div>
            </div>
          </section>
        )}
        <Brocade />
      </div>
      {closing && (
        <footer
          data-page="closing"
          data-scroll-motion
          className="border-t border-gold bg-[#542032] px-5 py-12 text-center text-paper"
        >
          <div className="mb-3 flex justify-center text-[#e4c28b]">
            <Flower size={28} />
          </div>
          <p className={`${label} text-[#e4c28b]`} data-field="kicker">
            {closing.kicker}
          </p>
          <p className="mt-2 font-serif text-5xl" data-field="title">
            {closing.title}
          </p>
          <p className="mt-3 text-[15px]" data-field="subtitle">
            {closing.subtitle}
          </p>
          {closing.script && (
            <p
              className="mt-4 inline-block max-w-full rounded-full border border-gold/60 px-3 py-1.5 text-sm font-semibold break-all text-gold"
              data-field="script"
            >
              {closing.script}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {date && (
              <button
                type="button"
                onClick={saveDate}
                className={`${button} cursor-pointer border border-[#e4c28b]/75 hover:bg-white/10`}
              >
                <Icon name="calendar" /> Save the date
              </button>
            )}
            <button
              type="button"
              onClick={share}
              className={`${button} cursor-pointer border border-[#e4c28b]/75 hover:bg-white/10`}
            >
              <Icon name="link" /> Copy invitation link
            </button>
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm">
            {shareStatus}
          </p>
        </footer>
      )}
    </article>
  );
}

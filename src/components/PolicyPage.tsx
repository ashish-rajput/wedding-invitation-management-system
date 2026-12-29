import { useEffect, type ReactNode } from "react";
import { business } from "../data/business";
import { policyLinks, type PolicySlug } from "../data/policyLinks";
import { useTemplateCatalog } from "../lib/templateCatalog";
import SiteFooter from "./SiteFooter";
import TemplatePrice from "./TemplatePrice";

const UPDATED = "29 December 2026";
const operator = business.legalName ? `Aarambh is operated by ${business.legalName}.` : null;
const contactLink = <a href="/contact">contact us</a>;

function About() {
  return (
    <>
      <p>
        Aarambh is an online studio for Indian wedding invitations. Choose a design, add your own
        details and share it with your guests, without needing a designer.
      </p>
      <h2>What we offer</h2>
      <ul>
        <li>
          <strong>PDF invitations:</strong> a four-page card you edit online and download as a PDF
          or image.
        </li>
        <li>
          <strong>Website invitations:</strong> an animated page with your events, countdown and
          directions, published at its own link.
        </li>
      </ul>
      <p>Everything is digital. We don't print or post physical cards.</p>
      {operator && <p>{operator}</p>}
    </>
  );
}

function Pricing() {
  const templates = useTemplateCatalog().filter(({ isAvailable }) => isAvailable);
  return (
    <>
      <p>
        You pay once for each invitation. There is no subscription. Prices are in Indian rupees (₹).
      </p>
      {(["pdf", "website"] as const).map((category) => (
        <section key={category}>
          <h2>{category === "pdf" ? "PDF invitations" : "Website invitations"}</h2>
          <ul className="price-list">
            {templates
              .filter((template) => template.category === category)
              .map(({ id, name }) => (
                <li key={id}>
                  <span>{name}</span>
                  <TemplatePrice templateId={id} />
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p>
        You can edit and preview every design before you pay. While a design is priced at ₹0, no
        payment details are needed.
      </p>
      <h2>Delivery</h2>
      <p>
        PDF invitations are ready to download from the editor. Website invitations go live at your
        link as soon as you publish. Nothing is shipped, so there are no delivery charges.
      </p>
    </>
  );
}

function Contact() {
  const { legalName, email, phone, address, supportHours } = business;
  const rows: [string, ReactNode][] = [
    ["Business name", legalName],
    ["Email", email && <a href={`mailto:${email}`}>{email}</a>],
    ["Phone", phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>],
    ["Address", address],
    ["Support hours", supportHours],
  ];
  const shown = rows.filter(([, value]) => value);
  return (
    <>
      <p>Questions about an invitation, a payment or your personal data? We're happy to help.</p>
      {shown.length > 0 ? (
        <dl className="contact-list">
          {shown.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>Our contact details will be published here shortly.</p>
      )}
      <p>
        For help with an invitation, please include its link. For a payment, include the payment ID
        from your receipt. Never send us your card number, UPI PIN or a one-time password.
      </p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <p>
        This policy explains what Aarambh collects when you create or open an invitation, why, and
        the choices you have. {operator}
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your email address. If you continue with Google, we also
          receive the name and profile picture on your Google account.
        </li>
        <li>
          <strong>Your invitation:</strong> what you type, such as names, dates, venues and phone
          numbers, and any photos you upload.
        </li>
        <li>
          <strong>Payments:</strong> when you buy a design, Razorpay processes the payment. We
          receive the payment ID, amount and status, not your full card number, UPI PIN or bank
          password.
        </li>
        <li>
          <strong>Technical data:</strong> our hosting providers record basic details such as IP
          address and browser type to deliver the site and keep it secure.
        </li>
      </ul>
      <p>
        We use this to run your account, create and publish your invitation, handle payments and
        reply to you. We don't sell your data or show advertising.
      </p>
      <h2>Who can see your invitation</h2>
      <p>
        Drafts are visible only in your account. Once you publish, anyone with the link can see that
        invitation, including its names, venue, phone numbers and photos. We ask search engines not
        to list published invitations, but guests can forward your link.
      </p>
      <p>
        Uploaded photos have a long, random web address. Anyone who has that exact address can open
        the photo, even before you publish.
      </p>
      <h2>Services we use</h2>
      <ul>
        <li>Supabase stores accounts, invitations and photos.</li>
        <li>Netlify hosts the website.</li>
        <li>Google provides sign-in, fonts and map directions.</li>
        <li>Razorpay processes payments.</li>
      </ul>
      <p>
        These providers handle data for us under their own terms and may process it outside India.
      </p>
      <h2>Browser storage</h2>
      <p>
        We use your browser's storage to keep you signed in and to save unfinished edits on your
        device. We don't use advertising cookies.
      </p>
      <h2>Keeping and deleting your data</h2>
      <p>
        We keep your invitations until you delete them. Deleting one from My invitations takes its
        link offline and removes the photos it uses. To remove a photo you replaced earlier, or to
        delete your whole account, {contactLink}. We may keep payment records for as long as tax and
        accounting law requires.
      </p>
      <h2>Your rights</h2>
      <p>
        You can ask for a copy of your data, correct it, delete it or withdraw your consent. If you
        have a complaint about how we handle personal data, {contactLink} and we will look into it.
        If someone has published your details or photo without permission, tell us and include the
        link.
      </p>
      <h2>Changes</h2>
      <p>If we change this policy, we will update this page and the date above.</p>
    </>
  );
}

function Terms() {
  return (
    <>
      <p>
        By using Aarambh you agree to these terms. {operator} If you don't agree, please don't use
        the site.
      </p>
      <h2>Your account</h2>
      <p>
        You must be 18 or older to buy a design. Keep access to your email and Google account
        secure, as anyone who can open them can edit your invitations.
      </p>
      <h2>Your content</h2>
      <p>
        Your text and photos remain yours. You allow us to store and display them so we can provide
        your invitation. Only add details, phone numbers and photos you have permission to share.
      </p>
      <p>
        Don't publish anything unlawful, hateful, misleading or that pretends to be someone else. We
        may take such an invitation offline.
      </p>
      <h2>Using our designs</h2>
      <p>
        Each purchase covers one invitation for one celebration, for personal use. You may share it
        freely with guests. You may not resell, copy or redistribute our designs.
      </p>
      <h2>Prices and payment</h2>
      <p>
        Current prices are on our <a href="/pricing">pricing page</a>. Payments are processed by
        Razorpay. A price change never affects an invitation you have already paid for.
      </p>
      <h2>Delivery</h2>
      <p>
        Our products are digital and delivered online straight after payment, or straight away when
        a design is free. If yours isn't available within 24 hours, {contactLink}.
      </p>
      <h2>Check before you share</h2>
      <p>
        Please check names, dates, times and directions carefully. We don't review invitations and
        aren't responsible for mistakes in what you enter.
      </p>
      <h2>Availability</h2>
      <p>
        We work to keep Aarambh running, but can't promise it will never be interrupted. Keep a copy
        of important details. As far as the law allows, our liability for a design is limited to the
        amount you paid for it.
      </p>
      <h2>Law</h2>
      <p>These terms are governed by the laws of India.</p>
    </>
  );
}

function Refunds() {
  return (
    <>
      <p>
        Our invitations are digital and you can preview them fully before paying, so please check
        your design first.
      </p>
      <h2>When we refund you in full</h2>
      <ul>
        <li>You were charged but didn't receive your design.</li>
        <li>You were charged more than once for the same invitation.</li>
        <li>The design has a fault that we can't fix within a reasonable time.</li>
        <li>You cancel within 7 days and haven't downloaded or published the invitation.</li>
      </ul>
      <h2>When we can't refund</h2>
      <p>
        Once you have downloaded or published an invitation, we can't refund a change of mind, a
        change of wedding plans or a mistake in the details you entered. You can still edit and
        publish it again.
      </p>
      <h2>How to ask</h2>
      <p>
        {"Within 7 days of paying, "}
        {contactLink} with your payment ID and the reason. We aim to reply within 2 working days.
      </p>
      <h2>When the money arrives</h2>
      <p>
        Approved refunds go back to your original payment method. They usually arrive within 5 to 7
        working days, depending on your bank.
      </p>
    </>
  );
}

function Shipping() {
  return (
    <>
      <p>
        Aarambh sells digital wedding invitations only. We don't print, ship or courier any physical
        product, so there are no shipping charges and we don't need a delivery address.
      </p>
      <h2>How your invitation is delivered</h2>
      <ul>
        <li>
          <strong>PDF invitations:</strong> download the PDF or image from the editor on our
          website.
        </li>
        <li>
          <strong>Website invitations:</strong> publish from the editor to get your own link, which
          you can share with guests.
        </li>
      </ul>
      <h2>Delivery time</h2>
      <p>
        Delivery is online and normally immediate once your payment is confirmed, or straight away
        when a design is free. In rare cases, a bank or technical delay can take up to 24 hours.
      </p>
      <h2>If you don't receive it</h2>
      <p>
        If your invitation isn't available within 24 hours of paying, {contactLink} with your
        payment ID. We will provide it or refund you in full under our{" "}
        <a href="/refunds">refund policy</a>.
      </p>
      <h2>Where we deliver</h2>
      <p>You can open our invitations anywhere with an internet connection.</p>
    </>
  );
}

const content: Record<PolicySlug, () => ReactNode> = {
  about: About,
  pricing: Pricing,
  contact: Contact,
  privacy: Privacy,
  terms: Terms,
  refunds: Refunds,
  shipping: Shipping,
};

export default function PolicyPage({ slug }: { slug: PolicySlug }) {
  const Content = content[slug];
  const title = policyLinks.find((link) => link.slug === slug)?.title ?? "";
  const isPolicy = slug === "privacy" || slug === "terms" || slug === "refunds" || slug === "shipping";

  useEffect(() => {
    document.title = `${title} | Aarambh`;
  }, [title]);

  return (
    <div className="home">
      <header className="home-nav policy-nav">
        <a className="brand" href="/">
          <span className="brand-mark">A</span>
          <span>Aarambh</span>
        </a>
        <a className="nav-cta" href="/">
          Back to home
        </a>
      </header>
      <main className="policy-page">
        <h1>{title}</h1>
        {isPolicy && <p className="policy-date">Last updated {UPDATED}</p>}
        <Content />
      </main>
      <SiteFooter />
    </div>
  );
}

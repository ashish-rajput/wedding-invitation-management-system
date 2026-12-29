/** Every page here also needs a line in public/_redirects. */
export const policyLinks = [
  { slug: "about", label: "About us", title: "About Aarambh" },
  { slug: "pricing", label: "Pricing", title: "Pricing" },
  { slug: "contact", label: "Contact us", title: "Contact us" },
  { slug: "privacy", label: "Privacy policy", title: "Privacy policy" },
  { slug: "terms", label: "Terms", title: "Terms and conditions" },
  { slug: "refunds", label: "Refunds", title: "Cancellation and refund policy" },
  { slug: "shipping", label: "Shipping policy", title: "Shipping and delivery policy" },
] as const;

export type PolicySlug = (typeof policyLinks)[number]["slug"];

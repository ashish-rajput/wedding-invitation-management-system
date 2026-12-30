import { supabase } from "./supabase";

type CheckoutReply =
  | { paid: true }
  | { paid: false; keyId: string; orderId: string; amount: number; email?: string };

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { email?: string };
  theme: { color: string };
  handler: () => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

/** The customer finished paying, but we could not confirm it yet. */
export class PaymentUnconfirmedError extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not load Razorpay"));
    };
    document.head.append(script);
  });
}

/** Asks our server whether the invitation is paid for, and if not, which order to pay. */
async function checkout(invitationId: string): Promise<CheckoutReply> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase.functions.invoke<CheckoutReply>("razorpay", {
    body: { invitationId },
  });
  if (error || !data) throw error ?? new Error("Empty checkout reply");
  return data;
}

async function confirmPayment(invitationId: string) {
  for (const delay of [0, 1500, 3000, 5000]) {
    await wait(delay);
    const reply = await checkout(invitationId).catch(console.error);
    if (reply?.paid) return;
  }
  throw new PaymentUnconfirmedError();
}

/** Opens Razorpay when payment is due. Returns false when the customer closes it. */
export async function payForInvitation(invitationId: string, title: string): Promise<boolean> {
  const [order] = await Promise.all([checkout(invitationId), loadRazorpay()]);
  if (order.paid) return true;

  const hasPaid = await new Promise<boolean>((resolve) => {
    new window.Razorpay!({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: "INR",
      name: "Aarambh",
      description: `Website invitation: ${title}`.slice(0, 200),
      prefill: { email: order.email },
      theme: { color: "#641e25" },
      handler: () => resolve(true),
      modal: { ondismiss: () => resolve(false) },
    }).open();
  });
  if (hasPaid) await confirmPayment(invitationId);
  return hasPaid;
}

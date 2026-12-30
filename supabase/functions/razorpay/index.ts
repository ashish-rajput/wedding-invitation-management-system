// Takes payment for publishing a website invitation. It has two callers:
// - the website, signed in, asking to pay for an invitation: { "invitationId": "…" }
// - Razorpay's webhook, reporting a payment or refund
// Either way, Razorpay's API decides whether an order is paid, never the caller.
//
// Secrets to set in Supabase: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET.
// "Verify JWT" must be off, because Razorpay has no Supabase login.
import { createClient } from "npm:@supabase/supabase-js@2";

type Order = {
  id: string;
  amount_paise: number;
  status: "created" | "paid" | "failed" | "refunded";
  razorpay_order_id: string;
};
type Payment = { id: string; status: string; amount: number; currency: string };

const env = (name: string) => Deno.env.get(name) ?? "";
/** Supabase provides its keys as { "default": "…" }, and on older projects as a plain value. */
const supabaseKey = (name: string, legacyName: string): string =>
  JSON.parse(env(name) || "{}").default ?? env(legacyName);

const supabaseUrl = env("SUPABASE_URL");
const publishableKey = supabaseKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const admin = createClient(
  supabaseUrl,
  supabaseKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"),
  { auth: { persistSession: false } },
);

const ORDER_COLUMNS = "id, amount_paise, status, razorpay_order_id";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (status: number, body: unknown) => Response.json(body, { status, headers });

class RazorpayError extends Error {
  constructor(
    readonly status: number,
    body: string,
  ) {
    super(`Razorpay answered ${status}: ${body}`);
  }
}

async function razorpay<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${btoa(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`)}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new RazorpayError(response.status, await response.text());
  return response.json();
}

/** Records what Razorpay says about an order and returns its status. */
async function refreshOrder(order: Order): Promise<Order["status"]> {
  const path = `orders/${order.razorpay_order_id}/payments`;
  const matching = async () =>
    (await razorpay<{ items: Payment[] }>(path)).items.filter(
      ({ amount, currency }) => amount === order.amount_paise && currency === "INR",
    );
  let payments = await matching();

  const authorized = payments.find(({ status }) => status === "authorized");
  if (authorized && !payments.some(({ status }) => status === "captured")) {
    // Razorpay returns the money unless an authorized payment is captured.
    await razorpay(`payments/${authorized.id}/capture`, {
      amount: order.amount_paise,
      currency: "INR",
    }).catch((error) => console.error("Capture failed", error));
    payments = await matching();
  }

  const captured = payments.find(({ status }) => status === "captured");
  const settled = captured ?? payments.find(({ status }) => status === "refunded");
  if (!settled) return order.status;
  const status = captured ? "paid" : "refunded";
  if (status === order.status) return status;

  const { error } = await admin
    .from("orders")
    .update({
      status,
      razorpay_payment_id: settled.id,
      ...(captured && { paid_at: new Date().toISOString() }),
    })
    .eq("id", order.id);
  if (error) throw error;
  return status;
}

async function findOpenOrder(invitationId: string): Promise<Order | null> {
  const { data, error } = await admin
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("invitation_id", invitationId)
    .eq("status", "created")
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Answers { paid: true }, or the order the customer has to pay. */
async function checkout(request: Request): Promise<Response> {
  const authorization = request.headers.get("Authorization") ?? "";
  const customer = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: login } = await customer.auth.getUser(authorization.replace(/^Bearer /i, ""));
  if (!login.user) return reply(401, { error: "Sign in to continue" });

  const { invitationId } = await request.json().catch(() => ({}));
  if (typeof invitationId !== "string" || !/^[0-9a-f-]{36}$/i.test(invitationId)) {
    return reply(400, { error: "invitationId is missing" });
  }

  // Runs as the customer, so it only finds their own invitations.
  const { data: amountDue, error: dueError } = await customer.rpc("invitation_amount_due", {
    invitation_id: invitationId,
  });
  if (dueError) throw dueError;
  if (amountDue === null) return reply(404, { error: "Invitation not found" });
  if (amountDue === 0) return reply(200, { paid: true });

  const payable = (order: Order) =>
    reply(200, {
      paid: false,
      keyId: env("RAZORPAY_KEY_ID"),
      orderId: order.razorpay_order_id,
      amount: order.amount_paise,
      email: login.user.email,
    });

  const open = await findOpenOrder(invitationId);
  if (open) {
    // The customer may have paid and closed the page before we heard about it.
    const status = await refreshOrder(open).catch((error) => {
      // Razorpay doesn't know the order, for example after moving from test to live keys.
      if (error instanceof RazorpayError && [400, 404].includes(error.status)) return "failed";
      throw error;
    });
    if (status === "paid") return reply(200, { paid: true });
    if (status === "created" && open.amount_paise === amountDue) return payable(open);
    if (status !== "refunded") {
      const { error } = await admin.from("orders").update({ status: "failed" }).eq("id", open.id);
      if (error) throw error;
    }
  }

  const { data: invitation, error: invitationError } = await admin
    .from("invitations")
    .select("template_id")
    .eq("id", invitationId)
    .single();
  if (invitationError) throw invitationError;

  const created = await razorpay<{ id: string }>("orders", {
    amount: amountDue,
    currency: "INR",
    receipt: crypto.randomUUID(),
    notes: { invitation_id: invitationId },
  });
  const { data: order, error } = await admin
    .from("orders")
    .insert({
      user_id: login.user.id,
      invitation_id: invitationId,
      template_id: invitation.template_id,
      amount_paise: amountDue,
      razorpay_order_id: created.id,
    })
    .select(ORDER_COLUMNS)
    .single();
  if (order) return payable(order);
  // Another tab opened an order at the same moment, so use that one.
  const other = error?.code === "23505" ? await findOpenOrder(invitationId) : null;
  if (!other) throw error;
  return payable(other);
}

async function isFromRazorpay(body: string, signature: string): Promise<boolean> {
  const secret = env("RAZORPAY_WEBHOOK_SECRET");
  if (!secret || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const bytes = Uint8Array.from(signature.match(/../g)!, (pair) => parseInt(pair, 16));
  return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(body));
}

async function webhook(request: Request, signature: string): Promise<Response> {
  const body = await request.text();
  if (!(await isFromRazorpay(body, signature))) return reply(401, { error: "Wrong signature" });

  const razorpayOrderId = JSON.parse(body).payload?.payment?.entity?.order_id;
  if (razorpayOrderId) {
    const { data: order, error } = await admin
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();
    if (error) throw error;
    if (order) await refreshOrder(order);
  }
  return reply(200, { received: true });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return reply(405, { error: "Use POST" });
  try {
    const signature = request.headers.get("X-Razorpay-Signature");
    return await (signature === null ? checkout(request) : webhook(request, signature));
  } catch (error) {
    // Razorpay retries a webhook that gets an error.
    console.error(error);
    return reply(500, { error: "Something went wrong" });
  }
});

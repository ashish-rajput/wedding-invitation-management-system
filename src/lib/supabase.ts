import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Login links and Google return with their result in the URL hash. Read it before the
// client starts, because the client clears it.
const callback = new URLSearchParams(window.location.hash.slice(1));
export const isLoginReturn = callback.has("access_token");
export const loginError = !callback.has("error")
  ? null
  : callback.get("error_code") === "otp_expired"
    ? "That login link has expired or was already used. Request a new one."
    : "Sign-in was cancelled or didn't finish. Please try again.";

/** Null when Supabase is not configured; the site then works without accounts. */
export const supabase =
  url && key ? createClient(url, key, { auth: { flowType: "implicit" } }) : null;

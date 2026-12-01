// Build-time flag that only drives the UI; the server refuses sign-up on its own.
export const SIGNUPS_ENABLED = import.meta.env.VITE_SIGNUPS_ENABLED === "true";

export const SELF_HOST_URL =
  "https://github.com/AbdelilahOu/AttijariFlare#self-host-on-your-own-cloudflare-account";

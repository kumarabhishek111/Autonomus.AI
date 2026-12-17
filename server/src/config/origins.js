// The first configured origin is the canonical destination after Google consent.
export const clientOrigins = (process.env.CLIENT_URL || "https://autonomus-ai-tan.vercel.app")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean)
  .map((value) => new URL(value).origin);

export const clientOrigin = clientOrigins[0];
if (!clientOrigin) throw new Error("CLIENT_URL must contain a frontend origin");

export function googleRedirectUri() {
  const uri = process.env.GOOGLE_REDIRECT_URI?.trim() || clientOrigin + "/api/gmail/callback";
  const url = new URL(uri);
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) ||
      url.pathname !== "/api/gmail/callback" || url.search || url.hash || url.username || url.password) {
    throw new Error("Invalid Google callback URL");
  }
  return uri;
}

import jwt from "jsonwebtoken";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing in server/.env");
  }
  return secret;
}

/**
 * Signs a short-payload JWT containing the user's MongoDB ID (`sub`).
 */
export function signAuthToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    expiresIn: "7d",
  });
}

/**
 * Verifies a Bearer JWT and returns its decoded payload.
 */
export function verifyAuthToken(token) {
  const payload = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
  // Existing sessions have no purpose. Never accept a Gmail state as a session.
  if (!payload.sub || payload.purpose !== undefined) throw new Error("Invalid session");
  return payload;
}

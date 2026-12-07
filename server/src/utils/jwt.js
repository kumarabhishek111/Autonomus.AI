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
  return jwt.verify(token, getJwtSecret());
}

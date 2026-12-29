import { createHash, timingSafeEqual } from "node:crypto";

const hash = (s: string) => createHash("sha256").update(s).digest();

/** True when the browser sent the site password (HTTP Basic, with any user name). */
export function hasPassword(authorization: string | null, password: string) {
  const [scheme, value = ""] = (authorization ?? "").split(" ");
  if (scheme.toLowerCase() !== "basic") return false;
  const sent = Buffer.from(value, "base64").toString();
  return timingSafeEqual(hash(sent.slice(sent.indexOf(":") + 1)), hash(password));
}

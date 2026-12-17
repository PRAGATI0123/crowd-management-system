// A JWT has 3 parts separated by dots: header.payload.signature
// The payload is just Base64URL-encoded JSON, so the frontend can read it
// (but cannot verify it - only the backend can check the signature).
//
// Payload from this backend looks like:
//   { sub, email, name, role, iat, exp }   (iat / exp are in SECONDS)
export function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    // Base64URL uses "-" and "_" instead of "+" and "/"; atob needs the standard form.
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null; // not a valid JWT
  }
}

// True if the token is missing, unreadable, or past its "exp" time.
export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload?.exp) return true;
  return payload.exp * 1000 <= Date.now(); // exp is seconds, Date.now() is milliseconds
}

import publicJwk from './sso-public-key.js';
import { DEMO_ACCOUNTS } from './auth.js';

const b64u = (s) => {
  const p = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(p.padEnd(Math.ceil(p.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
};
const json = (s) => JSON.parse(new TextDecoder().decode(b64u(s)));

// Verifies an ES256 access pass from the Saptham website. Returns claims or null.
export async function verifySsoToken(token) {
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) return null;
  if (json(h).alg !== 'ES256') return null;
  const key = await crypto.subtle.importKey('jwk', publicJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64u(s), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) return null;
  const claims = json(p);
  const now = Math.floor(Date.now() / 1000);
  if (claims.iss !== 'sapthamai.com' || claims.aud !== 'saptham-degree-college-erp') return null;
  if (!claims.exp || claims.exp < now) return null;
  return claims;
}

const find = (role, id) => DEMO_ACCOUNTS.find((a) => a.role === role && a.id === id);

// Maps the role chosen on the website to a demo account in this ERP.
// Unknown roles return null (the user lands on the normal sign-in page).
const ADMIN_ROLES = ['admin','principal','vice principal','office administrator','examination coordinator','accountant','librarian','transport administrator','hostel warden'];
export function accountForClaims(claims) {
  const r = String(claims.role || '').trim().toLowerCase();
  if (r === 'student') return find('student', '4AL23CS012');
  if (r === 'parent') return find('parent', '4AL23CS012');
  if (r === 'lecturer') return find('faculty', 'FAC0412');
  if (ADMIN_ROLES.includes(r)) return find('faculty', 'FAC101');
  return null;
}
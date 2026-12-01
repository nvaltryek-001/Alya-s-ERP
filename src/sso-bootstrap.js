import { verifySsoToken, accountForClaims } from './sso.js';
import { startSession } from './auth.js';

// Runs before the app renders: if the URL carries #sso=<pass>, verify it and sign in.
const m = location.hash.match(/^#sso=([\w-]+\.[\w-]+\.[\w-]+)$/);
if (m) {
  try {
    const claims = await verifySsoToken(m[1]);
    const account = claims && accountForClaims(claims);
    if (account) startSession(account, false);
  } catch { /* invalid pass: fall back to the normal sign-in page */ }
  history.replaceState(null, '', location.pathname + location.search);
}
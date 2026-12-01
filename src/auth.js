// Frontend-only demo authentication. There is no backend: accounts, passwords
// and one-time codes live in the browser. Replace these functions with API
// calls when a real auth service is available.

export const ROLES = {
  student: { label: 'Student', idLabel: 'USN', placeholder: 'e.g. 4AL23CS012', type: 'text', autoComplete: 'username' },
  faculty: { label: 'Faculty', idLabel: 'Employee ID', placeholder: 'e.g. FAC101', type: 'text', autoComplete: 'username' },
  parent: { label: 'Parent', idLabel: "Ward's USN", placeholder: 'e.g. 4AL23CS012', type: 'text', autoComplete: 'username' },
};

// `admin: true` faculty get the full administrator console; everyone else gets a
// role-scoped portal. `id` is the USN for students and parents (ward's USN).
export const DEMO_ACCOUNTS = [
  { role: 'student', id: '4AL23CS012', name: 'Ananya Shetty', password: 'Student@123' },
  { role: 'parent', id: '4AL23CS012', name: 'Ramesh Shetty', ward: 'Ananya Shetty', password: 'Parent@123' },
  { role: 'faculty', id: 'FAC101', name: 'Dr. Kavitha Rao', admin: true, password: 'Faculty@123' },
  { role: 'faculty', id: 'FAC0412', name: 'Prof. Rohini Nayak', admin: false, password: 'Faculty@123' },
];

const SESSION_KEY = 'saptham-erp-session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;
export const RESEND_SECONDS = 30;

const attempts = new Map();
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => s.trim().toLowerCase();

function findAccount(role, identifier) {
  const key = norm(identifier);
  return DEMO_ACCOUNTS.find((a) => a.role === role && norm(a.id) === key);
}

// Step 1: verify credentials. Resolves { account } or rejects with { code, message, field }.
export async function verifyCredentials(role, identifier, password) {
  await delay(450);
  const key = `${role}:${norm(identifier)}`;
  const state = attempts.get(key) || { count: 0, until: 0 };
  if (state.until > Date.now()) {
    const secs = Math.ceil((state.until - Date.now()) / 1000);
    throw { code: 'locked', message: `Too many failed attempts. Try again in ${secs} seconds.` };
  }
  const account = findAccount(role, identifier);
  if (!account || account.password !== password) {
    state.count += 1;
    if (state.count >= MAX_ATTEMPTS) { state.count = 0; state.until = Date.now() + LOCKOUT_MS; }
    attempts.set(key, state);
    throw { code: 'invalid', message: 'The ID or password is incorrect. Check both and try again, or reset your password.' };
  }
  attempts.delete(key);
  return { account };
}

// Step 2: issue a 6-digit code. With no email service, the code is returned so
// the UI can show it as a demo hint.
export function issueOtp() {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  return { code, expiresAt: Date.now() + 5 * 60 * 1000 };
}

export function checkOtp(challenge, entered) {
  if (Date.now() > challenge.expiresAt) return 'expired';
  return entered === challenge.code ? 'ok' : 'wrong';
}

// The stored session holds only the account key; role and admin rights are
// looked up from the account on every load, not trusted from storage.
const toUser = (account, expiresAt) => ({
  id: account.id, role: account.role, name: account.name, admin: !!account.admin, ward: account.ward, expiresAt,
});

export function startSession(account, remember) {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  endSession();
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify({ id: account.id, role: account.role, expiresAt }));
  return toUser(account, expiresAt);
}

export function loadSession() {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const raw = store.getItem(SESSION_KEY);
      if (!raw) continue;
      const s = JSON.parse(raw);
      const account = s && findAccount(s.role, s.id);
      if (account && s.expiresAt > Date.now()) return toUser(account, s.expiresAt);
      store.removeItem(SESSION_KEY);
    } catch { /* ignore corrupt or unavailable storage */ }
  }
  return null;
}

export function endSession() {
  try { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

// Password reset: always reports success so it cannot be used to discover accounts.
export async function requestPasswordReset() {
  await delay(500);
}

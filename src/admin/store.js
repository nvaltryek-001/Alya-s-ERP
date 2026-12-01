import { useEffect, useState } from 'react';

// Admin edits are kept in this browser's localStorage so they survive a reload.
// There is no backend; replace this hook with API calls when one exists.
const PREFIX = 'saptham-erp-data:v1:';

export function usePersisted(key, seed) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw) return JSON.parse(raw);
    } catch { /* storage unavailable or corrupt: fall back to seed data */ }
    return seed;
  });
  useEffect(() => {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* ignore */ }
  }, [key, value]);
  return [value, setValue];
}

export function resetAdminData() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}

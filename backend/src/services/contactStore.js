/**
 * In-memory store for simulated contact requests.
 *
 * Ojitex's website is a preview: no email, CRM or third-party service is called.
 * Requests that pass validation are kept in a small bounded list so the API can
 * be demonstrated and tested; restarting the server clears it.
 */
const MAX_ENTRIES = 50;

export function createContactStore() {
  const entries = [];
  let sequence = 0;

  return {
    add(data) {
      sequence += 1;
      const receivedAt = new Date().toISOString();
      const id = `OJ-${Date.now().toString(36).toUpperCase()}-${String(sequence).padStart(3, '0')}`;
      const entry = { id, receivedAt, ...data };
      entries.push(entry);
      if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
      return entry;
    },
    count() {
      return entries.length;
    },
    list() {
      return entries.slice();
    }
  };
}

// These pipe-delimited inventories are a modern teaching schema, not RFC syntax.
const label = /^[A-Za-z0-9_-]{1,32}$/;
function numeric(s) { return /^(?:[1-9]\d{0,2})$/.test(s) && Number(s) <= 255; }
const key = (host, link) => `${host}/${link}`;

export const examples = Object.freeze({
  consistent: {hosts:'remote-a | 12,25\nremote-b | 12',
    links:'remote-a | 12 | alice | established\nremote-a | 25 | alice | pending\nremote-b | 12 | bob | established',
    users:'alice | terminal | remote-a | 12\nalice | file | remote-a | 25\nbob | terminal | remote-b | 12'},
  broken: {hosts:'remote-a | 12,25',
    links:'remote-a | 12 | alice | established\nremote-a | 26 | bob | pending',
    users:'alice | terminal | remote-a | 12\ncarol | file | remote-a | 26'},
  duplicate: {hosts:'remote-a | 12',
    links:'remote-a | 12 | alice | established\nremote-a | 12 | bob | established',
    users:'alice | terminal | remote-a | 12\nalice | terminal | remote-a | 12'}
});

export function inspect(snapshot, other = 0) {
  if (!snapshot || !['hosts','links','users'].every(k => typeof snapshot[k] === 'string'))
    throw new TypeError('Provide all three text inventories.');
  if (!Number.isInteger(other) || other < 0 || other > 64)
    throw new RangeError('Other active links must be a whole number from 0 to 64.');
  const issues = [], hosts = [], links = [], users = [];
  const add = (code, table, line, message) => issues.push({code, table, line, message});
  for (const table of ['hosts', 'links', 'users']) {
    const text = snapshot[table];
    if (text.length > 20000 || text.split('\n').length > 200)
      throw new RangeError('Each inventory is limited to 200 lines and 20,000 characters.');
    text.split(/\r?\n/).forEach((raw, i) => {
      if (!raw.trim()) return;
      const parts = raw.split('|').map(s => s.trim()), line = i + 1;
      if (parts.length !== (table === 'hosts' ? 2 : 4)) {
        add('syntax', table, line, 'Wrong number of pipe-separated columns.'); return;
      }
      if (table === 'hosts') {
        const [host, list] = parts, slots = list ? list.split(',').map(s => s.trim()) : [];
        if (!label.test(host) || slots.some(s => !numeric(s))) {
          add('syntax', table, line, 'Use a host label and comma-separated application links 1–255. Link 0 is reserved.'); return;
        }
        hosts.push({host, slots: slots.map(Number), line});
      } else if (table === 'links') {
        const [host, slot, user, state] = parts;
        if (!label.test(host) || !label.test(user) || !numeric(slot) || !['pending','established'].includes(state)) {
          add('syntax', table, line, 'Use host | link 1–255 | user | pending or established.'); return;
        }
        links.push({host, link: Number(slot), user, state, line});
      } else {
        const [user, alias, host, slot] = parts;
        if (![user, alias, host].every(s => label.test(s)) || !numeric(slot)) {
          add('syntax', table, line, 'Use user | alias | host | link 1–255; labels use letters, digits, _ or -.'); return;
        }
        users.push({user, alias, host, link: Number(slot), line});
      }
    });
  }
  const hostNames = new Set(), occupied = new Map(), network = new Map(), aliases = new Set(), mapped = new Set();
  for (const h of hosts) {
    if (hostNames.has(h.host)) add('duplicate-host', 'hosts', h.line, `Repeated host ${h.host}.`);
    hostNames.add(h.host);
    for (const slot of h.slots) {
      const k = key(h.host, slot);
      if (occupied.has(k)) add('duplicate-slot', 'hosts', h.line, `Repeated occupied slot ${k}.`);
      occupied.set(k, h.line);
    }
  }
  for (const l of links) {
    const k = key(l.host, l.link);
    if (network.has(k)) add('duplicate-link', 'links', l.line, `Multiple LINK records for ${k}; ownership is ambiguous.`);
    else network.set(k, l);
    if (!occupied.has(k)) add('missing-bit', 'links', l.line, `${k} has a LINK record but no occupied HOST slot.`);
  }
  for (const [k, line] of occupied) {
    if (!network.has(k)) add('missing-link', 'hosts', line, `${k} is occupied without a LINK record.`);
  }
  for (const u of users) {
    const aliasKey = `${u.user}/${u.alias}`, k = key(u.host, u.link), l = network.get(k);
    if (aliases.has(aliasKey)) add('duplicate-alias', 'users', u.line, `Repeated alias ${aliasKey}.`);
    aliases.add(aliasKey);
    if (!l) add('dangling-user', 'users', u.line, `${aliasKey} refers to missing LINK ${k}.`);
    else if (l.user !== u.user) add('owner-mismatch', 'users', u.line, `${aliasKey} disagrees with LINK owner ${l.user} at ${k}.`);
    else {
      if (mapped.has(k)) add('duplicate-mapping', 'users', u.line, `Multiple USER mappings to ${k}; this model expects one.`);
      mapped.add(k);
    }
  }
  for (const [k, l] of network) {
    if (!mapped.has(k)) add('missing-user', 'links', l.line, `${k} has no matching USER alias for owner ${l.user}.`);
  }
  // A conservative union avoids hiding usage when either inventory is incomplete.
  const tracked = new Set([...occupied.keys(), ...network.keys()]).size;
  if (tracked + other > 64) add('capacity', 'all', 0, `${tracked} distinct tracked slots + ${other} other active links exceed 64.`);
  const syntaxErrors = issues.filter(i => i.code === 'syntax').length;
  return {ok: issues.length === 0, issues, hosts, links, users, tracked, other,
    total: tracked + other, syntaxErrors, pending: links.filter(l => l.state === 'pending').length};
}

export function report(r) {
  return ['Three Table Inspector — original educational schema',
    r.ok ? 'No inconsistencies found in the supplied model.' : `${r.issues.length} issue(s) found.`,
    `Distinct tracked slots: ${r.tracked}; other active allowance: ${r.other}; total: ${r.total}/64.`,
    'Malformed rows are excluded from counts. Pending entries reserve a slot by model choice.',
    ...r.issues.map(i => `[${i.code}] ${i.table}${i.line ? ` line ${i.line}` : ''}: ${i.message}`),
    'This audit does not verify external network state, historical wire compatibility or actual memory layout.',
    'Source: https://www.rfc-editor.org/rfc/rfc9.pdf#page=12'].join('\n');
}

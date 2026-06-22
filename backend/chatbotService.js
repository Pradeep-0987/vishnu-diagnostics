const { intents, fallback } = require('./chatbotIntents');
const tests = require('./tests.json');

function normalize(text) {
  if (!text || typeof text !== 'string') return '';
  let s = text.toLowerCase().trim();
  // replace punctuation with space
  s = s.replace(/[\u2018\u2019\u201c\u201d\p{P}\p{S}]/gu, ' ');
  // replace non-alphanumeric (except space) with space
  s = s.replace(/[^a-z0-9\s]/g, ' ');
  // collapse repeated characters (e.g., 'hiiiii' -> 'hii')
  s = s.replace(/(.)\1{2,}/g, '$1$1');
  // collapse whitespace
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

// New helpers for test search
function normalizeMessage(message) {
  return normalize(message || '');
}

function isTestListIntent(message) {
  if (!message) return false;
  const m = normalizeMessage(message);
  const triggers = [
    'test list', 'tests list', 'show tests', 'show all tests', 'available tests',
    'list tests', 'what tests do you have', 'what tests do you offer', 'all tests'
  ];
  for (const t of triggers) {
    if (m === t) return true;
    if (m.includes(t)) return true;
  }
  return false;
}

function isMoreTestsIntent(message) {
  if (!message) return null;
  const m = normalizeMessage(message);
  // matches: 'more tests', 'next tests', optionally with a page number: 'more tests 3'
  const re = /\b(?:more|next) tests?\b(?:\s+(\d+))?/i;
  const match = m.match(re);
  if (!match) return null;
  const page = match[1] ? Math.max(1, parseInt(match[1], 10)) : 2;
  return page;
}

function getTestsListPage(page = 1, pageSize = 40) {
  const total = (tests || []).length;
  if (total === 0) return 'No tests available at the moment.';
  const start = (page - 1) * pageSize;
  const end = Math.min(total, start + pageSize);
  if (start >= total) return 'No more tests available.';

  const slice = tests.slice(start, end);
  const lines = slice.map((t, i) => `${start + i + 1}. ${t.name} – ₹${t.price}`);
  let out = `Here are the available tests at Vishnu Diagnostics:\n\n${lines.join('\n')}`;
  if (end < total) {
    out += `\n\nThere are more tests available. Type 'more tests' to continue or type a specific test name like CBC, TSH, HbA1c, Vitamin D, Ferritin, Dengue, Thyroid Profile.`;
  }
  return out;
}

function findMatchingTests(message) {
  const m = normalizeMessage(message);
  if (!m) return [];

  const tokens = m.split(' ').filter(Boolean);

  const results = [];
  for (const test of tests) {
    const candidates = [test.name].concat(test.aliases || []);
    let matched = false;
    for (const c of candidates) {
      const cnorm = normalize(c);
      if (!cnorm) continue;
      // exact match
      if (cnorm === m) { matched = true; break; }
      // message contains candidate or candidate contains message (partial)
      if (m.includes(cnorm) || cnorm.includes(m)) { matched = true; break; }
      // token overlap: any token in message matches a token in candidate
      const cTokens = cnorm.split(' ').filter(Boolean);
      for (const t of tokens) {
        if (cTokens.includes(t) && t.length >= 2) { matched = true; break; }
      }
      if (matched) break;
    }
    if (matched) results.push(test);
  }

  return results;
}

function textContainsAny(text, keywords) {
  if (!text) return false;
  // exact phrase or word match
  for (const kw of keywords) {
    const k = kw.toLowerCase().trim();
    // match whole word or phrase
    const re = new RegExp('\\b' + k.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\b', 'i');
    if (re.test(text)) return true;
  }
  return false;
}

async function getReply(message) {
  const norm = normalize(message);
  if (!norm) return fallback[Math.floor(Math.random()*fallback.length)];

  const morePage = isMoreTestsIntent(message);
  if (isTestListIntent(message)) {
    return getTestsListPage(1, 40);
  }
  if (morePage) {
    return getTestsListPage(morePage, 40);
  }

  // Specific test lookup
  const matches = findMatchingTests(message);
  if (matches && matches.length === 1) {
    const t = matches[0];
    return `${t.name}\nPrice: ₹${t.price}\nTAT: ${t.tat}\nSample Type: ${t.sampleType}`;
  }
  if (matches && matches.length > 1) {
    const lines = matches.map((t, i) => `${i+1}. ${t.name} — ₹${t.price}`);
    return `Multiple tests found:\n` + lines.join('\n');
  }

  // Priority-based matching (existing intents)
  // 1. Greeting
  const greetIntent = intents.find(i => i.name === 'GREETING');
  if (greetIntent && textContainsAny(norm, greetIntent.keywords)) return greetIntent.response;

  // 2. Thank you / Bye
  const thanksIntent = intents.find(i => i.name === 'THANKS_BYE');
  if (thanksIntent && textContainsAny(norm, thanksIntent.keywords)) return thanksIntent.response;

  // 3. Booking
  const bookingIntent = intents.find(i => i.name === 'BOOKING');
  if (bookingIntent && textContainsAny(norm, bookingIntent.keywords)) return bookingIntent.response;

  // 4. Tests / Services
  const testsIntent = intents.find(i => i.name === 'TESTS_SERVICES');
  if (testsIntent && textContainsAny(norm, testsIntent.keywords)) return testsIntent.response;

  // 5. Reports
  const reportsIntent = intents.find(i => i.name === 'REPORTS');
  if (reportsIntent && textContainsAny(norm, reportsIntent.keywords)) return reportsIntent.response;

  // 6. Timings
  const timingsIntent = intents.find(i => i.name === 'TIMINGS');
  if (timingsIntent && textContainsAny(norm, timingsIntent.keywords)) return timingsIntent.response;

  // 7. Contact
  const contactIntent = intents.find(i => i.name === 'CONTACT');
  if (contactIntent && textContainsAny(norm, contactIntent.keywords)) return contactIntent.response;

  // 8. Location
  const locationIntent = intents.find(i => i.name === 'LOCATION');
  if (locationIntent && textContainsAny(norm, locationIntent.keywords)) return locationIntent.response;

  // 9. Price
  const priceIntent = intents.find(i => i.name === 'PRICE');
  if (priceIntent && textContainsAny(norm, priceIntent.keywords)) return priceIntent.response;

  // No match -> fallback
  return fallback[Math.floor(Math.random()*fallback.length)];
}

module.exports = { getReply, normalize, normalizeMessage, isTestListIntent, findMatchingTests };

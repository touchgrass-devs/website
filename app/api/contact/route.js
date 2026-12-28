// Turns a contact form submission into one email. Needs RESEND_API_KEY and CONTACT_TO in the environment;
// CONTACT_FROM is optional and must be on a domain verified with Resend.
export const dynamic = 'force-dynamic';

const TYPES = ['Website', 'Web app', 'AI & automation', 'Ongoing support'];
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
const reply = (status, success) => Response.json({ success }, { status });
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// At most five messages per visitor every ten minutes. Kept in memory, so it is a brake on floods, not a guarantee.
const WINDOW = 10 * 60 * 1000;
const seen = new Map();
const flooding = (ip) => {
  const now = Date.now();
  seen.forEach((times, key) => { if (now - times[times.length - 1] > WINDOW) seen.delete(key); });
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= 5) return true;
  seen.set(ip, [...recent, now]);
  return false;
};

export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return reply(400, false);
  if (body.reference) return reply(200, true); // only a bot fills the hidden field: let it think it worked

  const name = text(body.name, 100).replace(/\s+/g, ' ');
  const email = text(body.email, 200);
  const message = text(body.message, 5000);
  const types = Array.isArray(body.projectTypes) ? TYPES.filter((t) => body.projectTypes.includes(t)) : [];
  if (!name || !EMAIL.test(email) || !message) return reply(400, false);
  if (flooding(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return reply(429, false);

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO) {
    console.error('Contact form: RESEND_API_KEY or CONTACT_TO is not set.');
    return reply(503, false);
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM || 'Touchgrass.DEVS <onboarding@resend.dev>',
        to: CONTACT_TO.split(',').map((a) => a.trim()),
        reply_to: email,
        subject: `New project message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nProject type: ${types.join(', ') || 'not given'}\n\n${message}\n`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
    return reply(200, true);
  } catch (e) {
    console.error('Contact form: the email was not sent.', e.message);
    return reply(502, false);
  }
}

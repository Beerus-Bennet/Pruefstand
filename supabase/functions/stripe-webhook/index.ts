// ============================================================
// Prüfstand – Edge Function „stripe-webhook“
// ------------------------------------------------------------
// Stripe meldet hier bezahlte (und erstattete) Käufe. Die Function prüft die Signatur
// und schaltet dann die Vollversion des Spielers frei (Datenbankfunktion kauf_verbuchen).
// Muss OHNE JWT-Prüfung laufen, denn Stripe hat kein Supabase-Login:
//   supabase functions deploy stripe-webhook --no-verify-jwt
// bzw. im Dashboard bei der Function „Enforce JWT verification“ ausschalten.
//
// Secrets:
//   STRIPE_WEBHOOK_SECRET   whsec_… (aus Stripe → Entwickler → Webhooks → Endpunkt)
//   (SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY stellt Supabase automatisch bereit)
// Ereignisse, die Stripe senden soll:
//   checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded
// ============================================================

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
function gleich(a: string, b: string) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
async function signaturOk(roh: string, kopf: string, secret: string) {
  const v1: string[] = [];
  let t = '';
  for (const p of kopf.split(',')) {
    const [k, v] = p.split('=');
    if (k === 't') t = v; else if (k === 'v1') v1.push(v);
  }
  if (!t || !v1.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;   // höchstens 5 Minuten alt
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const soll = hex(await crypto.subtle.sign('HMAC', key, enc.encode(t + '.' + roh)));
  return v1.some((s) => gleich(s, soll));
}

async function rpc(name: string, args: Record<string, unknown>) {
  const url = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
  const r = await fetch(url + '/rest/v1/rpc/' + name, { method: 'POST', headers, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(name + ': HTTP ' + r.status + ' ' + (await r.text()));
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Nur POST', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET') || '';
  const roh = await req.text();
  if (!secret || !(await signaturOk(roh, req.headers.get('stripe-signature') || '', secret))) {
    return new Response('Signatur ungültig', { status: 400 });
  }
  const ev = JSON.parse(roh);
  try {
    if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
      const s = ev.data.object;
      if (s.payment_status === 'paid') {
        const uid = s.client_reference_id || (s.metadata && s.metadata.user_id) || null;
        await rpc('kauf_verbuchen', {
          p_session: s.id,
          p_user: /^[0-9a-f-]{36}$/i.test(uid || '') ? uid : null,
          p_email: (s.customer_details && s.customer_details.email) || s.customer_email || null,
          p_cent: s.amount_total,
          p_waehrung: s.currency,
          p_intent: typeof s.payment_intent === 'string' ? s.payment_intent : null,
          p_daten: { livemode: s.livemode, widerrufsverzicht: s.metadata && s.metadata.widerrufsverzicht, rechnung: s.invoice || null },
        });
      }
    } else if (ev.type === 'charge.refunded') {
      const c = ev.data.object;
      if (c.refunded && typeof c.payment_intent === 'string') await rpc('kauf_erstatten', { p_intent: c.payment_intent });
    }
  } catch (e) {
    console.error(e);
    return new Response('Fehler', { status: 500 });   // Stripe versucht es später erneut
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
});

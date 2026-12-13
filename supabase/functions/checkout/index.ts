// ============================================================
// Prüfstand – Edge Function „checkout“
// ------------------------------------------------------------
// Erstellt für den angemeldeten Spieler eine Stripe-Checkout-Seite für die Vollversion
// und gibt deren Adresse zurück. Die Website leitet dorthin weiter.
// Freigeschaltet wird erst, wenn Stripe die Zahlung an „stripe-webhook“ meldet.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   STRIPE_SECRET_KEY   sk_live_… bzw. zum Testen sk_test_…
//   SEITEN_URL          Adresse der Website, z. B. https://beerus-bennet.github.io/Pruefstand/
//   PREIS_CENT          optional, Standard 499 (= 4,99 €)
//   STRIPE_PRICE_ID     optional: statt PREIS_CENT einen in Stripe angelegten Preis (price_…) verwenden
// ============================================================

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ fehler: 'Nur POST' }, 405);

  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY') || '';
  const seite = (Deno.env.get('SEITEN_URL') || '').trim();
  const supaUrl = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  if (!stripeKey || !/^https:\/\//.test(seite) || !supaUrl) return json({ fehler: 'Bezahlung ist noch nicht eingerichtet.' }, 503);

  // Wer fragt? Wir prüfen die Sitzung des Spielers bei Supabase Auth.
  const auth = req.headers.get('authorization') || '';
  const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!/^Bearer\s+\S+/.test(auth)) return json({ fehler: 'Nicht angemeldet.' }, 401);
  const uRes = await fetch(supaUrl + '/auth/v1/user', { headers: { apikey, Authorization: auth } });
  if (!uRes.ok) return json({ fehler: 'Nicht angemeldet.' }, 401);
  const user = await uRes.json();
  if (!user || !user.id) return json({ fehler: 'Nicht angemeldet.' }, 401);

  // Schon freigeschaltet? Dann nicht noch einmal kassieren.
  const sRes = await fetch(supaUrl + '/rest/v1/rpc/mein_status', {
    method: 'POST', headers: { apikey, Authorization: auth, 'Content-Type': 'application/json' }, body: '{}',
  });
  if (sRes.ok) {
    const st = await sRes.json();
    if (st && st.voll) return json({ fehler: 'Die Vollversion ist bei dir schon freigeschaltet.', schonVoll: true }, 409);
  }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch (_) { /* leer ist ok */ }
  if (body.verzicht !== true) return json({ fehler: 'Bitte bestätige die sofortige Freischaltung (Widerrufsverzicht).' }, 400);

  const zurueck = seite.endsWith('/') ? seite : seite + '/';
  const f = new URLSearchParams();
  f.set('mode', 'payment');
  f.set('locale', 'de');
  f.set('client_reference_id', user.id);
  f.set('metadata[user_id]', user.id);
  f.set('metadata[produkt]', 'vollversion');
  f.set('metadata[widerrufsverzicht]', new Date().toISOString());
  f.set('payment_intent_data[metadata][user_id]', user.id);
  if (user.email) f.set('customer_email', user.email);
  const priceId = (Deno.env.get('STRIPE_PRICE_ID') || '').trim();
  if (priceId) {
    f.set('line_items[0][price]', priceId);
  } else {
    const cent = Math.max(50, Math.round(Number(Deno.env.get('PREIS_CENT') || '499')));
    f.set('line_items[0][price_data][currency]', 'eur');
    f.set('line_items[0][price_data][unit_amount]', String(cent));
    f.set('line_items[0][price_data][product_data][name]', 'Prüfstand Vollversion');
    f.set('line_items[0][price_data][product_data][description]', 'Ausführliche Auswertung aller Tests, zweiter Durchgang im IQ-Test. Einmalzahlung, kein Abo.');
  }
  f.set('line_items[0][quantity]', '1');
  f.set('invoice_creation[enabled]', 'true');   // Stripe schickt eine Rechnung per E-Mail
  f.set('custom_text[submit][message]', 'Du hast der sofortigen Freischaltung zugestimmt und verlierst damit dein Widerrufsrecht.');
  f.set('success_url', zurueck + '?kauf=ok');
  f.set('cancel_url', zurueck + '?kauf=abbruch');

  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + stripeKey, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: f,
  });
  const d = await r.json();
  if (!r.ok || !d.url) {
    console.error('Stripe-Fehler', r.status, JSON.stringify(d));
    return json({ fehler: 'Die Bezahlseite konnte nicht geöffnet werden. Bitte versuche es später noch einmal.' }, 502);
  }
  return json({ url: d.url });
});

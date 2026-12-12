# FELTOM Chatbot – Backend einrichten (ca. 10 Minuten, gratis)

Warum ein Backend? Der API-Key von Claude darf nie im Website-Code stehen (jeder könnte ihn kopieren).
Der kleine Cloudflare Worker hier hält den Key geheim und leitet die Fragen weiter.

1. API-Key holen: https://console.anthropic.com → "API keys" → neuen Key erstellen (Guthaben aufladen, z.B. 5 $ reichen lange).
2. Kostenloses Konto auf https://dash.cloudflare.com erstellen.
3. Node.js installieren (https://nodejs.org), dann im Terminal in diesem Ordner:
       npm install -g wrangler
       wrangler login
       wrangler secret put ANTHROPIC_API_KEY      (Key einfügen)
       wrangler deploy
4. Du bekommst eine URL wie https://feltom-chat.DEINNAME.workers.dev
5. In `../chatbot.js` ganz oben bei `apiUrl` einfügen:
       apiUrl: 'https://feltom-chat.DEINNAME.workers.dev',
6. In `wrangler.toml` bei ALLOWED_ORIGIN deine echte Domain eintragen, danach nochmal `wrangler deploy`.

Tipps
- Kostenkontrolle: In der Anthropic Console ein monatliches Limit setzen.
- Missbrauchsschutz: Cloudflare Dashboard → Security → WAF → Rate limiting (z.B. 20 Anfragen/Minute pro IP).
- Wissen anpassen: Den Text in SYSTEM_PROMPT (worker.js) ändern, dann `wrangler deploy`.

# Cloudflare Worker: YouTube-Feedback & E-Mail-Benachrichtigung

Speichert für jede **Die drei ??? YouTube**-Folge:
- `Funktioniert`-Zähler (`okCount`)
- `Funktioniert nicht`-Zähler (`brokenCount`)
- Nutzer-Notizen (`notes`)

Und schickt automatisch eine E-Mail an **`pdi@tuta.io`** (über [Resend](https://resend.com), kostenloses Kontingent), sobald eine Folge als **nicht funktioniert** markiert wird oder jemand eine **Notiz** abschickt.

## Setup (ca. 2 Minuten)

1. Im Ordner `cloudflare/yt-feedback-worker`:
   ```bash
   npx wrangler login
   npx wrangler kv namespace create YT_FEEDBACK
   ```
2. Die ausgegebene KV-`id` in `wrangler.toml` einkommentieren & eintragen.
3. Resend API-Key als Secret setzen:
   ```bash
   npx wrangler secret put RESEND_API_KEY
   ```
   *(Hinweis: Mit der Standard-Absenderadresse `onboarding@resend.dev` erlaubt Resend Mails nur an die E-Mail-Adresse, mit der das Resend-Konto registriert wurde. Für beliebige Empfänger eine eigene Domain in Resend verifizieren und `FROM_EMAIL` in `wrangler.toml` setzen.)*
4. Worker deployen:
   ```bash
   npx wrangler deploy
   ```
5. Die erzeugte Worker-URL (z. B. `https://archiv-yt-feedback.<dein-name>.workers.dev`) in `ddf/data/youtube.json` bei `"feedbackApi"` eintragen und committen/pushen.

// Cloudflare Worker: YouTube Feedback & Telegram-Benachrichtigung für Hörspielarchiv
// Bindings (in wrangler.toml):
//   - KV Namespace: YT_FEEDBACK
// Secrets (via `wrangler secret put`):
//   - TELEGRAM_BOT_TOKEN  (von @BotFather)
//   - TELEGRAM_CHAT_ID    (deine Chat-ID, z. B. über @userinfobot)

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

async function sendTelegramNotification(env, payload) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { sent: false, reason: 'telegram_not_configured' };

  const isBroken = payload.status === 'broken';
  const header = isBroken
    ? `❌ Defekt gemeldet: ${payload.title}`
    : `💬 Neue Notiz: ${payload.title}`;

  const statusLabel = isBroken
    ? 'Funktioniert nicht'
    : payload.status === 'ok'
      ? 'Funktioniert'
      : 'Notiz';

  const lines = [
    header,
    `Status: ${statusLabel}`,
  ];
  if (payload.note) lines.push(`Notiz: ${payload.note}`);
  if (payload.url) lines.push(`YouTube: ${payload.url}`);
  lines.push(`ID: ${payload.id}`);

  try {
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        disable_web_page_preview: true,
      }),
    });
    if (!resp.ok) {
      return { sent: false, reason: `telegram_http_${resp.status}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: String(err?.message || err) };
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    if (url.pathname !== '/api/feedback' && url.pathname !== '/') {
      return json({ error: 'Not found' }, 404);
    }

    if (!env.YT_FEEDBACK) {
      return json({ error: 'KV binding YT_FEEDBACK missing' }, 500);
    }

    // GET: Alle gespeicherten Status-Meldungen & Notizen abrufen
    if (request.method === 'GET') {
      const raw = await env.YT_FEEDBACK.get('all_feedback', 'json');
      return json({ items: raw || {} });
    }

    // POST: Status ('ok' | 'broken' | 'note') und/oder Notiz speichern
    if (request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Invalid JSON' }, 400);
      }

      const id = String(body?.id || '').trim().slice(0, 80);
      const title = String(body?.title || id).trim().slice(0, 180);
      const ytUrl = String(body?.url || '').trim().slice(0, 300);
      const status = ['ok', 'broken', 'note'].includes(body?.status) ? body.status : 'note';
      const note = String(body?.note || '').trim().slice(0, 500);

      if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
        return json({ error: 'Invalid id' }, 400);
      }
      if (status === 'note' && !note) {
        return json({ error: 'Note cannot be empty' }, 400);
      }

      const all = (await env.YT_FEEDBACK.get('all_feedback', 'json')) || {};
      const entry = all[id] || { okCount: 0, brokenCount: 0, lastStatus: null, notes: [] };

      const createdAt = new Date().toISOString();
      if (status === 'ok') {
        entry.okCount = (entry.okCount || 0) + 1;
        entry.lastStatus = 'ok';
      } else if (status === 'broken') {
        entry.brokenCount = (entry.brokenCount || 0) + 1;
        entry.lastStatus = 'broken';
      }
      if (note) {
        entry.notes = Array.isArray(entry.notes) ? entry.notes : [];
        entry.notes.unshift({ text: note, status, createdAt });
        entry.notes = entry.notes.slice(0, 30);
      }
      entry.updatedAt = createdAt;
      all[id] = entry;

      await env.YT_FEEDBACK.put('all_feedback', JSON.stringify(all));

      let notifyResult = { sent: false, reason: 'not_needed' };
      if (status === 'broken' || note) {
        notifyResult = await sendTelegramNotification(env, {
          id, title, url: ytUrl, status, note, createdAt
        });
      }

      return json({ ok: true, id, item: entry, notified: notifyResult });
    }

    return json({ error: 'Method not allowed' }, 405);
  },
};

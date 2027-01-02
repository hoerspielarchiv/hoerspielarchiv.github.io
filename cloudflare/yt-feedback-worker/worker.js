// Cloudflare Worker: YouTube Feedback & E-Mail-Benachrichtigung für Hörspielarchiv
// Bindings (in wrangler.toml):
//   - KV Namespace: YT_FEEDBACK
// Secrets (via `wrangler secret put`):
//   - RESEND_API_KEY  (https://resend.com — kostenlos bis 3.000 Mails/Monat)
// Optional Vars:
//   - NOTIFY_EMAIL    (Standard: pdi@tuta.io)
//   - FROM_EMAIL      (Standard: Hörspielarchiv <onboarding@resend.dev>)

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

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function sendNotificationEmail(env, payload) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: 'no_api_key' };

  const toEmail = env.NOTIFY_EMAIL || 'pdi@tuta.io';
  const fromEmail = env.FROM_EMAIL || 'Hörspielarchiv <onboarding@resend.dev>';
  const isBroken = payload.status === 'broken';
  const subject = isBroken
    ? `[Hörspielarchiv] Defekt gemeldet: ${payload.title}`
    : `[Hörspielarchiv] Neue Notiz: ${payload.title}`;

  const statusLabel = isBroken
    ? 'Funktioniert nicht'
    : payload.status === 'ok'
      ? 'Funktioniert'
      : 'Notiz';

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111;">
      <h2 style="margin:0 0 12px;">${escapeHtml(subject)}</h2>
      <p><strong>Folge / Hörbuch:</strong> ${escapeHtml(payload.title)}</p>
      <p><strong>Status:</strong> ${escapeHtml(statusLabel)}</p>
      ${payload.url ? `<p><strong>YouTube:</strong> <a href="${escapeHtml(payload.url)}">${escapeHtml(payload.url)}</a></p>` : ''}
      ${payload.note ? `<p><strong>Notiz:</strong><br>${escapeHtml(payload.note).replace(/\n/g, '<br>')}</p>` : ''}
      <p style="color:#666;font-size:12px;margin-top:16px;">ID: ${escapeHtml(payload.id)} · ${escapeHtml(payload.createdAt)}</p>
    </div>
  `;

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        html,
      }),
    });
    if (!resp.ok) {
      return { sent: false, reason: `resend_http_${resp.status}` };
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

      let emailResult = { sent: false, reason: 'not_needed' };
      if (status === 'broken' || note) {
        emailResult = await sendNotificationEmail(env, {
          id, title, url: ytUrl, status, note, createdAt
        });
      }

      return json({ ok: true, id, item: entry, email: emailResult });
    }

    return json({ error: 'Method not allowed' }, 405);
  },
};

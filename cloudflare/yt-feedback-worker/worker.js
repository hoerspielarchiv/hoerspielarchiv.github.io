// Cloudflare Worker: YouTube Feedback & Telegram-Moderation für Hörspielarchiv
// Bindings (in wrangler.toml):
//   - KV Namespace: YT_FEEDBACK
// Secrets (via `wrangler secret put`):
//   - TELEGRAM_BOT_TOKEN  (von @BotFather)
//   - TELEGRAM_CHAT_ID    (deine numerische Chat-ID, z. B. über @userinfobot)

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

function getTelegramConfig(env) {
  const token = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.TELEGRAM_CHAT_ID || '').trim();
  return { token, chatId };
}

async function telegramCall(token, method, body) {
  const resp = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let data = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }
  return { ok: resp.ok && data?.ok !== false, status: resp.status, data };
}

async function sendTelegramNotification(env, payload) {
  const { token, chatId } = getTelegramConfig(env);
  if (!token || !chatId) return { sent: false, reason: 'telegram_not_configured' };

  const isBroken = payload.status === 'broken';
  const hasNote = Boolean(payload.note);
  const header = hasNote
    ? (isBroken ? `❌ Defekt + Notiz (wartet auf Freigabe): ${payload.title}` : `💬 Neue Notiz (wartet auf Freigabe): ${payload.title}`)
    : `❌ Defekt gemeldet: ${payload.title}`;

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

  const body = {
    chat_id: chatId,
    text: lines.join('\n'),
    disable_web_page_preview: true,
  };

  if (payload.noteId) {
    body.reply_markup = {
      inline_keyboard: [[
        { text: '✅ Freigeben', callback_data: `approve:${payload.noteId}` },
        { text: '❌ Ablehnen', callback_data: `reject:${payload.noteId}` },
      ]],
    };
  }

  try {
    const res = await telegramCall(token, 'sendMessage', body);
    if (!res.ok) {
      const desc = res.data?.description ? `: ${res.data.description}` : '';
      return { sent: false, reason: `http_${res.status}${desc}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: String(err?.message || err) };
  }
}

function makeNoteId() {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return 'n_' + [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function handleTelegramWebhook(request, env) {
  const { token, chatId } = getTelegramConfig(env);
  if (!token || !chatId) return json({ ok: true });

  let update;
  try {
    update = await request.json();
  } catch {
    return json({ ok: false }, 400);
  }

  const cb = update?.callback_query;
  if (!cb) return json({ ok: true });

  const fromId = String(cb.from?.id || '').trim();
  if (fromId !== chatId) {
    await telegramCall(token, 'answerCallbackQuery', {
      callback_query_id: cb.id,
      text: 'Nicht autorisiert.',
      show_alert: true,
    });
    return json({ ok: true });
  }

  const rawData = String(cb.data || '');
  const match = rawData.match(/^(approve|reject):(n_[a-f0-9]+)$/);
  if (!match) {
    await telegramCall(token, 'answerCallbackQuery', {
      callback_query_id: cb.id,
      text: 'Unbekannte Aktion.',
    });
    return json({ ok: true });
  }

  const [, action, noteId] = match;
  const pending = (await env.YT_FEEDBACK.get('pending_notes', 'json')) || {};
  const entry = pending[noteId];

  if (!entry) {
    await telegramCall(token, 'answerCallbackQuery', {
      callback_query_id: cb.id,
      text: 'Bereits bearbeitet.',
    });
    return json({ ok: true });
  }

  if (action === 'approve') {
    const all = (await env.YT_FEEDBACK.get('all_feedback', 'json')) || {};
    const item = all[entry.id] || { okCount: 0, brokenCount: 0, lastStatus: null, notes: [] };
    item.notes = Array.isArray(item.notes) ? item.notes : [];
    item.notes.unshift({
      text: entry.note,
      status: entry.status,
      createdAt: entry.createdAt,
      approvedAt: new Date().toISOString(),
    });
    item.notes = item.notes.slice(0, 30);
    item.updatedAt = new Date().toISOString();
    all[entry.id] = item;
    await env.YT_FEEDBACK.put('all_feedback', JSON.stringify(all));
  }

  delete pending[noteId];
  await env.YT_FEEDBACK.put('pending_notes', JSON.stringify(pending));

  const suffix = action === 'approve'
    ? '\n\n✅ Freigegeben & veröffentlicht'
    : '\n\n❌ Abgelehnt';
  const origText = cb.message?.text || '';
  if (cb.message?.chat?.id && cb.message?.message_id) {
    await telegramCall(token, 'editMessageText', {
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: origText + suffix,
      disable_web_page_preview: true,
    });
  }

  await telegramCall(token, 'answerCallbackQuery', {
    callback_query_id: cb.id,
    text: action === 'approve' ? 'Freigegeben!' : 'Abgelehnt.',
  });

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (!env.YT_FEEDBACK) {
      return json({ error: 'KV binding YT_FEEDBACK missing' }, 500);
    }

    // Telegram Webhook für ✅ Freigeben / ❌ Ablehnen Buttons
    if (url.pathname === '/telegram/webhook' && request.method === 'POST') {
      return handleTelegramWebhook(request, env);
    }

    // Einmaliger Helper zum Registrieren des Webhooks (gibt keinen Token zurück)
    if (url.pathname === '/telegram/register' && (request.method === 'GET' || request.method === 'POST')) {
      const { token } = getTelegramConfig(env);
      if (!token) return json({ ok: false, error: 'TELEGRAM_BOT_TOKEN missing' }, 500);
      const webhookUrl = `${url.origin}/telegram/webhook`;
      const res = await telegramCall(token, 'setWebhook', {
        url: webhookUrl,
        allowed_updates: ['callback_query'],
      });
      return json({ ok: res.ok, webhookUrl, description: res.data?.description || null });
    }

    if (url.pathname !== '/api/feedback' && url.pathname !== '/') {
      return json({ error: 'Not found' }, 404);
    }

    // GET: Nur freigegebene Notizen & Zähler ausliefern
    if (request.method === 'GET') {
      const raw = await env.YT_FEEDBACK.get('all_feedback', 'json');
      return json({ items: raw || {} });
    }

    // POST: Votes sofort zählen, Notizen erst in Moderation (pending_notes) ablegen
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

      const createdAt = new Date().toISOString();
      const all = (await env.YT_FEEDBACK.get('all_feedback', 'json')) || {};
      const entry = all[id] || { okCount: 0, brokenCount: 0, lastStatus: null, notes: [] };

      if (status === 'ok') {
        entry.okCount = (entry.okCount || 0) + 1;
        entry.lastStatus = 'ok';
        entry.updatedAt = createdAt;
        all[id] = entry;
        await env.YT_FEEDBACK.put('all_feedback', JSON.stringify(all));
      } else if (status === 'broken') {
        entry.brokenCount = (entry.brokenCount || 0) + 1;
        entry.lastStatus = 'broken';
        entry.updatedAt = createdAt;
        all[id] = entry;
        await env.YT_FEEDBACK.put('all_feedback', JSON.stringify(all));
      }

      let noteId = null;
      let isPending = false;
      if (note) {
        noteId = makeNoteId();
        isPending = true;
        const pending = (await env.YT_FEEDBACK.get('pending_notes', 'json')) || {};
        pending[noteId] = { noteId, id, title, url: ytUrl, status, note, createdAt };
        await env.YT_FEEDBACK.put('pending_notes', JSON.stringify(pending));
      }

      let notifyResult = { sent: false, reason: 'not_needed' };
      if (status === 'broken' || note) {
        notifyResult = await sendTelegramNotification(env, {
          id, title, url: ytUrl, status, note, noteId, createdAt
        });
      }

      return json({ ok: true, id, pending: isPending, item: entry, notified: notifyResult });
    }

    return json({ error: 'Method not allowed' }, 405);
  },
};

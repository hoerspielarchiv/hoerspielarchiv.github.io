/* ==========================================================================
   spotify-home.js — Unified Persistent-Audio SPA for p1di/archiv
   One persistent <audio> element keeps playing seamlessly while navigating
   between Home, Search, Your Library, and all 6 shows (Artist/Album Views).
   ========================================================================== */

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const SHOW_TINTS = {
    ddf: '#1b3146',
    hp: '#2a223d',
    alf: '#472a18',
    greg: '#5c4610',
    kanguru: '#4a242a',
    tkkg: '#1e3a2f',
    alster: '#163b4d'
  };

  const SHOW_TYPES = {
    ddf: 'Hörspiel',
    hp: 'Hörbuch',
    alf: 'Hörspiel',
    greg: 'Hörbuch',
    kanguru: 'Hörbuch',
    tkkg: 'Hörspiel',
    alster: 'Hörspiel'
  };

  const SHOW_SUBTITLES = {
    ddf: 'Justus Jonas, Peter Shaw & Bob Andrews • Archive.org',
    hp: 'J.K. Rowling • gelesen von Rufus Beck',
    alf: '49 Original-Hörspiele • Archive.org',
    greg: 'Jeff Kinney • Nick Romeo Reimann',
    kanguru: 'Marc-Uwe Kling • Komplett',
    tkkg: 'Tim, Karl, Klößchen & Gaby • Archive.org',
    alster: 'Hamburgische Bürgerschaft • 13 Fälle'
  };

  const ICONS = {
    back: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    more: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>`,
    exportFile: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    dlDefault: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM1 12C1 5.925 5.925 1 12 1s11 4.925 11 11-4.925 11-11 11S1 18.075 1 12z"/><path d="M12 6.05a1 1 0 0 1 1 1v7.486l1.793-1.793a1 1 0 1 1 1.414 1.414L12 18.364l-4.207-4.207a1 1 0 1 1 1.414-1.414L11 14.536V7.05a1 1 0 0 1 1-1z"/></svg>`,
    dlSaved: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M1 12C1 5.925 5.925 1 12 1s11 4.925 11 11-4.925 11-11 11S1 18.075 1 12zm12-4.95a1 1 0 1 0-2 0v7.486l-1.793-1.793a1 1 0 1 0-1.414 1.414L12 18.364l4.207-4.207a1 1 0 0 0-1.414-1.414L13 14.536V7.05z"/></svg>`,
    dlLoading: `<svg class="sp-dl-spin-svg" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(30,215,96,0.28)" stroke-width="2"/><path class="sp-dl-arc" d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" fill="none" stroke="#1ed760" stroke-width="2.2" stroke-linecap="round"/><rect x="9" y="9" width="6" height="6" rx="1" fill="#1ed760"/></svg>`,
    chev: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    play: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    playLg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>`,
    pauseLg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    btnSpinner: `<svg class="sp-btn-spinner" viewBox="0 0 24 24" aria-label="Lädt"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.6"/><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    btnSpinnerDark: `<svg class="sp-btn-spinner lg" viewBox="0 0 24 24" aria-label="Lädt"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="2.8"/><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="#000000" stroke-width="2.8" stroke-linecap="round"/></svg>`
  };

  let shows = [];
  let catalog = [];
  const showData = {
    greg: [],
    hp: [],
    tkkg: [],
    ddf: [],
    dr3i: [],
    ddfYoutube: { feedbackApi: '', episodes: [], audiobooks: [] },
    alf: [],
    kanguru: [],
    alster: []
  };

  let activeTab = 'home';
  let homeFilter = 'all';
  let libFilter = 'all';
  let libSort = localStorage.getItem('archiv_lib_sort') || 'recents';
  let libView = localStorage.getItem('archiv_lib_view') || 'list';
  let searchQuery = '';

  // Series / Artist view state
  let activeShowId = null;
  let activeBandId = null;
  let ddfCat = 'serie';
  let seriesSearch = '';
  let bandDownloadAbort = null;

  // Throttled viewport cover loader for DDF (max 5/s)
  let coverObserver = null;
  let coverQueue = [];
  let coverFetchTimes = [];
  let coverTimer = null;

  // Shared persistent audio engine (NEVER destroyed or swapped on view navigation / track change)
  const activeAudio = new Audio();
  activeAudio.preload = 'auto';
  activeAudio.playsInline = true;
  activeAudio.setAttribute('playsinline', '');
  // Silent HTTP cache warmer only — NEVER played or swapped into activeAudio (Android autoplay unlock is per element)
  const preloadAudio = new Audio();
  preloadAudio.preload = 'auto';
  let nextPrepared = null;
  let preloadingKey = null;
  let isAdvancing = false;
  let activeBlobUrl = null;
  let currentTrack = null;
  let currentPlaylist = [];
  let currentIndex = -1;
  let isPlaying = false;
  let isBuffering = false;
  let activeExport = null;
  let shouldBePlaying = false;
  let retryCount = 0;
  let retryTimer = null;
  let toastTimer = null;
  let lastHistorySave = 0;
  let isScrubbing = false;

  const FALLBACK_COVER_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%2318181c'/%3E%3C/svg%3E";

  function showLoading() {
    isBuffering = true;
    syncPlayButtons();
  }

  function hideLoading() {
    isBuffering = false;
    syncPlayButtons();
  }

  function syncPlayButtons() {
    const miniBtn = $('#sp-mini-play-btn');
    if (miniBtn) miniBtn.innerHTML = isBuffering ? ICONS.btnSpinner : (isPlaying ? ICONS.pause : ICONS.play);
    const npBtn = $('#sp-np-play-btn');
    if (npBtn) npBtn.innerHTML = isBuffering ? ICONS.btnSpinnerDark : (isPlaying ? ICONS.pauseLg : ICONS.playLg);
    const fab = $('#sp-series-fab');
    if (fab) {
      const sameShow = currentTrack && currentTrack.showId === activeShowId && (activeBandId === null || currentTrack.bandId === activeBandId);
      fab.innerHTML = sameShow
        ? (isBuffering ? ICONS.btnSpinnerDark : (isPlaying ? ICONS.pauseLg : ICONS.playLg))
        : ICONS.playLg;
    }
  }

  function showToast(msg, duration = 2600) {
    const el = $('#sp-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    if (duration > 0) {
      toastTimer = setTimeout(() => el.classList.remove('visible'), duration);
    }
  }

  function formatTime(sec) {
    if (!sec || isNaN(sec)) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    if (m >= 60) {
      const h = Math.floor(m / 60);
      const rm = m % 60;
      return `${h}:${rm.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function getListeningHistory() {
    try {
      const raw = localStorage.getItem('archiv_listening_history');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function resolveCoverPath(cover, showId, context = 'root') {
    if (!cover) return FALLBACK_COVER_SVG;
    if (/^(https?:|data:)/i.test(cover)) return cover;
    let clean = String(cover).replace(/^(\.\/|\/)/, '');
    if (showId && clean.startsWith(showId + '/')) {
      clean = clean.substring(showId.length + 1);
    }
    if (!showId) return clean;
    if (context === 'root') return `${showId}/${clean}`;
    if (context === showId) return clean;
    return `../${showId}/${clean}`;
  }

  function getShowFallbackCover(showId) {
    const sh = shows.find((s) => s.id === showId);
    if (sh && sh.cover) return sh.cover;
    if (showId === 'ddf') return 'ddf/cover.png';
    return showId ? `${showId}/cover.jpg` : 'assets/icons/icon-192.png';
  }

  function imgFallbackAttr(fallback) {
    return `onerror="this.onerror=null;this.src='${esc(fallback || 'assets/icons/icon-192.png')}';"`;
  }

  function clearRetryTimer() {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  function saveHistory(force = false) {
    if (!currentTrack || !currentTrack.url || !activeAudio.duration || activeAudio.currentTime < 2) return;
    const now = Date.now();
    if (!force && now - lastHistorySave < 4000) return;
    lastHistorySave = now;
    try {
      const cur = Math.floor(activeAudio.currentTime);
      const dur = Math.floor(activeAudio.duration);
      const pct = Math.min(100, Math.max(1, Math.round((cur / dur) * 100)));
      const item = {
        id: currentTrack.url,
        showId: currentTrack.showId || 'ddf',
        showName: currentTrack.showName || 'Hörspielarchiv',
        title: currentTrack.title || 'Unbekannt',
        subtitle: currentTrack.album || currentTrack.artist || '',
        cover: currentTrack.cover || 'assets/icons/icon-192.png',
        url: currentTrack.url,
        currentTime: cur,
        duration: dur,
        progressPct: pct,
        timestamp: now,
        bandId: currentTrack.bandId || null
      };
      let history = [];
      try {
        const raw = localStorage.getItem('archiv_listening_history');
        if (raw) history = JSON.parse(raw) || [];
      } catch (_) {}
      history = history.filter((h) => h.url !== item.url && !(h.showId === item.showId && h.title === item.title));
      history.unshift(item);
      if (history.length > 30) history = history.slice(0, 30);
      localStorage.setItem('archiv_listening_history', JSON.stringify(history));
    } catch (_) {}
  }

  function normalizeCover(raw, showId, fallback) {
    if (!raw) return fallback;
    if (/^(https?:|data:)/i.test(raw)) return raw;
    const clean = raw.replace(/^(\.\/|\/)/, '');
    if (clean.startsWith(showId + '/')) return clean;
    return `${showId}/${clean}`;
  }

  // Data loading (100% real repo JSON & Archive.org)
  async function loadAllData() {
    try {
      const r = await fetch('shows.json?t=' + Date.now());
      if (r.ok) shows = await r.json();
    } catch (_) {}

    const entries = [];

    // Gregs Tagebuch (21 Bände)
    try {
      const r = await fetch('greg/data/books.json');
      if (r.ok) {
        const books = await r.json();
        showData.greg = books.map((b) => ({
          ...b,
          fullCover: normalizeCover(b.cover, 'greg', 'greg/cover.jpg'),
          chapters: (b.chapters || []).map((c) => ({
            ...c,
            artist: b.narrator || 'Nick Romeo Reimann',
            album: b.title,
            cover: normalizeCover(b.cover, 'greg', 'greg/cover.jpg'),
            showId: 'greg',
            showName: 'Gregs Tagebuch',
            bandId: b.id
          }))
        }));
        showData.greg.forEach((b) => {
          entries.push({
            kind: 'book',
            showId: 'greg',
            showName: 'Gregs Tagebuch',
            title: b.title,
            sub: `Hörbuch • ${b.chapterCount} Kapitel`,
            cover: b.fullCover,
            bandId: b.id,
            href: `#show/greg/${b.id}`,
            firstTrack: b.chapters[0] || null,
            playlist: b.chapters
          });
        });
      }
    } catch (_) {}

    // Harry Potter (7 Bände)
    try {
      const r = await fetch('hp/data/books.json');
      if (r.ok) {
        const books = await r.json();
        showData.hp = books.map((b) => ({
          ...b,
          fullCover: normalizeCover(b.cover, 'hp', 'hp/cover.jpg'),
          chapters: (b.chapters || []).map((c) => ({
            ...c,
            artist: b.narrator || 'Rufus Beck',
            album: b.title,
            cover: normalizeCover(b.cover, 'hp', 'hp/cover.jpg'),
            showId: 'hp',
            showName: 'Harry Potter',
            bandId: b.id
          }))
        }));
        showData.hp.forEach((b) => {
          entries.push({
            kind: 'book',
            showId: 'hp',
            showName: 'Harry Potter',
            title: b.title,
            sub: `Hörbuch • Rufus Beck • ${b.chapterCount} Kapitel`,
            cover: b.fullCover,
            bandId: b.id,
            href: `#show/hp/${b.id}`,
            firstTrack: b.chapters[0] || null,
            playlist: b.chapters
          });
        });
      }
    } catch (_) {}

    // TKKG (Folgen & Adventskalender • Archive.org)
    try {
      const r = await fetch('tkkg/data/books.json');
      if (r.ok) {
        const books = await r.json();
        showData.tkkg = books.map((b) => ({
          ...b,
          fullCover: normalizeCover(b.cover, 'tkkg', 'tkkg/cover.jpg'),
          chapters: (b.chapters || []).map((c) => ({
            ...c,
            durationStr: c.duration ? formatTime(c.duration) : (c.durationStr || ''),
            artist: b.narrator || 'TKKG',
            album: b.title,
            cover: normalizeCover(b.cover, 'tkkg', 'tkkg/cover.jpg'),
            showId: 'tkkg',
            showName: 'TKKG',
            bandId: b.id
          }))
        }));
        showData.tkkg.forEach((b) => {
          const catLabel = b.category === 'adventskalender' ? 'Adventskalender' : 'Hörspiel';
          const countLabel = b.chapters.length === 1
            ? (b.duration ? formatTime(b.duration) : '1 Datei')
            : `${b.chapters.length} Kapitel`;
          entries.push({
            kind: 'episode',
            showId: 'tkkg',
            showName: 'TKKG',
            title: b.title,
            sub: `${catLabel} • TKKG • ${countLabel}`,
            cover: b.fullCover,
            bandId: b.id,
            href: `#show/tkkg/${b.id}`,
            firstTrack: b.chapters[0] || null,
            playlist: b.chapters
          });
        });
      }
    } catch (_) {}

    // Känguru Chroniken (4 Hörbücher • Archive.org)
    try {
      const r = await fetch('kanguru/data/tracks.json');
      if (r.ok) {
        const list = await r.json();
        showData.kanguru = list.map((tr, i) => ({
          index: tr.index || i + 1,
          num: tr.num || i + 1,
          title: tr.title,
          artist: tr.artist || 'Marc-Uwe Kling',
          album: tr.album || 'Känguru Chroniken',
          url: tr.url,
          duration: Number(tr.duration) || 0,
          durationStr: tr.duration ? formatTime(tr.duration) : (tr.durationStr || ''),
          size: tr.size,
          description: tr.description || '',
          releaseDate: tr.releaseDate || '',
          year: tr.year || null,
          publisher: tr.publisher || '',
          cover: normalizeCover(tr.cover, 'kanguru', 'kanguru/cover.jpg'),
          showId: 'kanguru',
          showName: 'Känguru Chroniken'
        }));
        showData.kanguru.forEach((tr, idx) => {
          entries.push({
            kind: 'book',
            showId: 'kanguru',
            showName: 'Känguru Chroniken',
            title: tr.title,
            sub: `Hörbuch • ${tr.artist}${tr.durationStr ? ' • ' + tr.durationStr : ''}`,
            cover: tr.cover,
            href: '#show/kanguru',
            firstTrack: tr,
            playlist: showData.kanguru,
            startIndex: idx
          });
        });
      }
    } catch (_) {}

    // ALF (49 Folgen)
    try {
      const r = await fetch('alf/data/tracks.json');
      if (r.ok) {
        const list = await r.json();
        showData.alf = list.map((ep, i) => ({
          num: ep.num || i + 1,
          title: ep.title,
          url: ep.url,
          duration: ep.duration,
          durationStr: ep.duration ? formatTime(ep.duration) : '',
          size: ep.size,
          description: ep.description || '',
          year: ep.year || null,
          originalTitle: ep.originalTitle || '',
          artist: 'ALF',
          album: 'ALF Hörspiele',
          cover: normalizeCover(ep.cover, 'alf', 'alf/cover.jpg'),
          showId: 'alf',
          showName: 'ALF'
        }));
        showData.alf.forEach((tr, idx) => {
          entries.push({
            kind: 'episode',
            showId: 'alf',
            showName: 'ALF',
            title: tr.title,
            sub: 'Hörspiel • ALF',
            cover: tr.cover,
            href: `#show/alf`,
            firstTrack: tr,
            playlist: showData.alf,
            startIndex: idx
          });
        });
      }
    } catch (_) {}

    // Die Alster-Detektive (13 Fälle • alster-detektive.de)
    try {
      const r = await fetch('alster/data/tracks.json');
      if (r.ok) {
        const list = await r.json();
        showData.alster = list.map((ep, i) => ({
          num: ep.num || i + 1,
          numStr: ep.numStr || String(i + 1).padStart(2, '0'),
          title: ep.title,
          url: ep.url,
          size: ep.size,
          duration: ep.duration || 0,
          durationStr: ep.duration ? formatTime(ep.duration) : (ep.size ? `${Math.round(ep.size / 1048576)} MB` : ''),
          description: ep.description || '',
          artist: ep.artist || 'Die Alster-Detektive',
          album: 'Die Alster-Detektive',
          cover: normalizeCover(ep.cover, 'alster', 'alster/cover.png'),
          showId: 'alster',
          showName: 'Die Alster-Detektive'
        }));
        showData.alster.forEach((tr, idx) => {
          entries.push({
            kind: 'episode',
            showId: 'alster',
            showName: 'Die Alster-Detektive',
            title: tr.title,
            sub: 'Hörspiel • Die Alster-Detektive',
            cover: tr.cover,
            href: '#show/alster',
            firstTrack: tr,
            playlist: showData.alster,
            startIndex: idx
          });
        });
      }
    } catch (_) {}

    // Die drei ??? (118 Folgen) + Die dr3i (9 Folgen)
    try {
      const r = await fetch('ddf/data/episodes.json');
      if (r.ok) {
        const list = await r.json();
        showData.ddf = list.map((ep) => ({
          id: `serie_${ep.num}`,
          num: ep.num,
          numStr: ep.numStr,
          title: `${ep.numStr}: ${ep.title}`,
          rawTitle: ep.title,
          url: ep.url,
          duration: ep.duration,
          durationStr: ep.duration ? `${Math.round(ep.duration / 60)} Min.` : '',
          size: ep.size,
          artist: ep.author || 'Die drei ???',
          album: `Folge ${ep.numStr}`,
          cover: normalizeCover(ep.cover, 'ddf', `https://dreimetadaten.de/data/Serie/${ep.numStr}/cover.png`),
          showId: 'ddf',
          showName: 'Die drei ???'
        }));
        showData.ddf.forEach((tr, idx) => {
          entries.push({
            kind: 'episode',
            showId: 'ddf',
            showName: 'Die drei ???',
            title: tr.title,
            sub: 'Hörspiel • Die drei ???',
            cover: tr.cover,
            href: `#show/ddf`,
            firstTrack: tr,
            playlist: showData.ddf,
            startIndex: idx
          });
        });
      }
    } catch (_) {}

    try {
      const r = await fetch('ddf/data/dr3i_episodes.json');
      if (r.ok) {
        const list = await r.json();
        showData.dr3i = list.map((ep) => ({
          id: ep.id,
          num: ep.num,
          numStr: ep.numStr,
          title: `${ep.numStr}: ${ep.title}`,
          rawTitle: ep.title,
          cover: normalizeCover(ep.cover, 'ddf', 'ddf/covers/D_1.jpg'),
          artist: ep.author || 'DiE DR3i',
          tracks: (ep.tracks || []).map((t, idx) => ({
            num: t.num || idx + 1,
            title: `${ep.numStr} • ${t.title}`,
            shortTitle: t.title,
            url: t.url,
            artist: ep.author || 'DiE DR3i',
            album: `${ep.numStr}: ${ep.title}`,
            cover: normalizeCover(ep.cover, 'ddf', 'ddf/covers/D_1.jpg'),
            showId: 'ddf',
            showName: 'Die dr3i'
          }))
        }));
        showData.dr3i.forEach((ep) => {
          if (ep.tracks && ep.tracks.length) {
            entries.push({
              kind: 'episode',
              showId: 'ddf',
              showName: 'Die dr3i',
              title: ep.title,
              sub: `Hörspiel • Die dr3i • ${ep.tracks.length} Teile`,
              cover: ep.cover,
              href: '#show/ddf',
              firstTrack: ep.tracks[0],
              playlist: ep.tracks,
              startIndex: 0
            });
          }
        });
      }
    } catch (_) {}

    // Die drei ??? YouTube uploads (redirect to YouTube + feedback/notes)
    try {
      const r = await fetch('ddf/data/youtube.json');
      if (r.ok) {
        const ytData = await r.json();
        showData.ddfYoutube = {
          feedbackApi: (ytData.feedbackApi || '').trim().replace(/\/+$/, ''),
          episodes: Array.isArray(ytData.episodes) ? ytData.episodes : [],
          audiobooks: Array.isArray(ytData.audiobooks) ? ytData.audiobooks : []
        };
        loadYtFeedbackRemote();
      }
    } catch (_) {}

    catalog = entries;
    renderHome();
    renderLibrary();
    renderSearchBrowse();
    handleRoute();
  }

  // Audio playback helpers
  function setImgWithFallback(imgEl, src, fallback) {
    if (!imgEl) return;
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.src = fallback || 'assets/icons/icon-192.png';
    };
    imgEl.src = src || fallback || 'assets/icons/icon-192.png';
  }

  function syncPlayerUI() {
    if (!currentTrack) return;
    const tint = SHOW_TINTS[currentTrack.showId] || '#264151';
    const fbCover = currentTrack.fallbackCover || getShowFallbackCover(currentTrack.showId);
    const mini = $('#sp-mini-player');
    mini.style.setProperty('--mini-tint', tint);
    mini.classList.add('active');
    setImgWithFallback($('#sp-mini-cover'), currentTrack.cover, fbCover);
    $('#sp-mini-title').textContent = currentTrack.title;
    $('#sp-mini-sub').textContent = currentTrack.album || currentTrack.showName || 'Hörspielarchiv';

    const np = $('#sp-np-overlay');
    np.style.setProperty('--np-tint', tint);
    $('#sp-np-ctx').textContent = currentTrack.album || currentTrack.showName || 'Hörspielarchiv';
    setImgWithFallback($('#sp-np-art'), currentTrack.cover, fbCover);
    $('#sp-np-title').textContent = currentTrack.title;
    $('#sp-np-sub').textContent = `${currentTrack.showName || ''}${currentTrack.artist ? ' • ' + currentTrack.artist : ''}`;
    syncPlayButtons();

    const dlSaved = Boolean(window.ArchivOffline && window.ArchivOffline.isDownloaded(currentTrack.url));
    [$('#sp-mini-dl-btn'), $('#sp-np-dl-btn')].forEach((b) => {
      if (!b) return;
      b.style.visibility = 'visible';
      b.classList.toggle('saved', dlSaved);
      b.innerHTML = dlSaved ? ICONS.dlSaved : ICONS.dlDefault;
    });
    $('#sp-np-device-label').textContent = dlSaved ? 'Offline bereit' : 'Archive.org Stream';

    const knownDur = activeAudio.duration || currentTrack.duration || 0;
    if (knownDur > 0 && isFinite(knownDur)) {
      $('#sp-np-total').textContent = formatTime(knownDur);
    }

    highlightActiveRows();
  }

  function highlightActiveRows() {
    const curTitle = currentTrack?.title || '';
    const curUrl = currentTrack?.url || '';
    document.querySelectorAll('#view-series .sp-chapter-row').forEach((row) => {
      const match = (curUrl && row.dataset.url && row.dataset.url === curUrl) || (curTitle && row.dataset.title === curTitle);
      row.classList.toggle('playing', Boolean(match));
    });
    syncPlayButtons();
  }

  function syncRowDownloadButtons() {
    if (!window.ArchivOffline) return;
    document.querySelectorAll('#view-series .sp-row-dl-btn').forEach((btn) => {
      if (btn.classList.contains('loading')) return;
      const url = btn.dataset.dlUrl;
      const saved = Boolean(url && window.ArchivOffline.isDownloaded(url));
      btn.classList.toggle('saved', saved);
      btn.title = saved ? 'Offline gespeichert (entfernen)' : 'Herunterladen';
      btn.setAttribute('aria-label', saved ? 'Offline gespeichert' : 'Herunterladen');
      btn.innerHTML = saved ? ICONS.dlSaved : ICONS.dlDefault;
    });
  }

  function updateMediaSessionPosition() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if (!activeAudio.duration || !isFinite(activeAudio.duration) || activeAudio.duration <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: activeAudio.duration,
        playbackRate: activeAudio.playbackRate || 1,
        position: Math.max(0, Math.min(activeAudio.duration, activeAudio.currentTime || 0))
      });
    } catch (_) {}
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator) || !currentTrack) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist || currentTrack.showName || 'Hörspielarchiv',
        album: currentTrack.album || currentTrack.showName || 'Hörspielarchiv',
        artwork: [{ src: new URL(currentTrack.cover || 'assets/icons/icon-192.png', location.href).href, sizes: '512x512' }]
      });
      navigator.mediaSession.playbackState = (isPlaying || isAdvancing || shouldBePlaying) ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => {
        shouldBePlaying = false;
        isAdvancing = false;
        activeAudio.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (currentIndex > 0) playFromList(currentPlaylist, currentIndex - 1);
        else seekSafe(0);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (currentIndex < currentPlaylist.length - 1) playFromList(currentPlaylist, currentIndex + 1);
      });
      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        seekSafe((activeAudio.currentTime || 0) - (details.seekOffset || 15));
      });
      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        seekSafe((activeAudio.currentTime || 0) + (details.seekOffset || 15));
      });
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') seekSafe(details.seekTime);
      });
    } catch (_) {}
  }

  function revokeNextPrepared() {
    if (nextPrepared && nextPrepared.isBlob && nextPrepared.src) {
      try { URL.revokeObjectURL(nextPrepared.src); } catch (_) {}
    }
    nextPrepared = null;
    preloadingKey = null;
  }

  function preloadNextTrack() {
    const nextIdx = currentIndex + 1;
    if (!currentPlaylist || nextIdx >= currentPlaylist.length) {
      revokeNextPrepared();
      return;
    }
    const next = currentPlaylist[nextIdx];
    if (!next || !next.url) {
      revokeNextPrepared();
      return;
    }
    const targetUrl = next.url;
    const key = `${nextIdx}:${targetUrl}`;
    if ((nextPrepared && nextPrepared.index === nextIdx && nextPrepared.url === targetUrl) || preloadingKey === key) return;

    revokeNextPrepared();
    preloadingKey = key;

    if (window.ArchivOffline && window.ArchivOffline.isDownloaded(targetUrl)) {
      window.ArchivOffline.getPlaybackUrl(targetUrl).then((res) => {
        if (preloadingKey !== key || currentIndex + 1 !== nextIdx || !currentPlaylist[nextIdx] || currentPlaylist[nextIdx].url !== targetUrl) {
          if (res && res.isBlob && res.src) {
            try { URL.revokeObjectURL(res.src); } catch (_) {}
          }
          return;
        }
        nextPrepared = { index: nextIdx, url: targetUrl, src: res.src, isBlob: Boolean(res.isBlob) };
      }).catch(() => {
        if (preloadingKey === key) preloadingKey = null;
      });
    } else {
      nextPrepared = { index: nextIdx, url: targetUrl, src: targetUrl, isBlob: false };
      try {
        preloadAudio.src = targetUrl;
        preloadAudio.load();
      } catch (_) {}
    }
  }

  function seekSafe(targetSec) {
    if (!currentTrack) return;
    activeAudio.currentTime = Math.max(0, Math.min(activeAudio.duration || Infinity, targetSec));
    updateMediaSessionPosition();
  }

  async function playFromList(list, index = 0, seekTo = 0) {
    if (!list || !list.length || !list[index]) return;
    saveHistory(true);
    clearRetryTimer();
    retryCount = 0;
    shouldBePlaying = true;
    isAdvancing = true;
    currentPlaylist = list;
    currentIndex = index;
    currentTrack = list[index];

    $('#sp-mini-progress-fill').style.width = '0%';
    $('#sp-np-scrub-fill').style.width = '0%';
    $('#sp-np-cur').textContent = seekTo > 0 ? formatTime(seekTo) : '0:00';
    $('#sp-np-total').textContent = currentTrack.duration ? formatTime(currentTrack.duration) : '0:00';
    syncPlayerUI();

    const offline = Boolean(window.ArchivOffline && window.ArchivOffline.isDownloaded(currentTrack.url));
    showLoading(currentTrack, offline ? 'Offline wird geladen…' : 'Kapitel wird geladen…');

    let src = currentTrack.url;
    if (nextPrepared && nextPrepared.index === index && nextPrepared.url === currentTrack.url) {
      const prepared = nextPrepared;
      nextPrepared = null;
      preloadingKey = null;
      if (activeBlobUrl && activeBlobUrl !== prepared.src) {
        try { URL.revokeObjectURL(activeBlobUrl); } catch (_) {}
      }
      activeBlobUrl = prepared.isBlob ? prepared.src : null;
      src = prepared.src;
    } else {
      if (activeBlobUrl) {
        try { URL.revokeObjectURL(activeBlobUrl); } catch (_) {}
        activeBlobUrl = null;
      }
      if (offline) {
        const res = await window.ArchivOffline.getPlaybackUrl(currentTrack.url);
        if (currentPlaylist !== list || currentIndex !== index || currentTrack !== list[index]) {
          if (res && res.isBlob && res.src) {
            try { URL.revokeObjectURL(res.src); } catch (_) {}
          }
          return;
        }
        src = res.src;
        if (res.isBlob) activeBlobUrl = src;
      }
    }

    if (!src) {
      isAdvancing = false;
      shouldBePlaying = false;
      hideLoading();
      return;
    }

    activeAudio.src = src;
    if (seekTo > 0) {
      const onMeta = () => {
        activeAudio.removeEventListener('loadedmetadata', onMeta);
        if (activeAudio.duration && seekTo < activeAudio.duration) {
          try { activeAudio.currentTime = seekTo; } catch (_) {}
        }
      };
      activeAudio.addEventListener('loadedmetadata', onMeta);
    } else {
      try { activeAudio.currentTime = 0; } catch (_) {}
    }

    activeAudio.play().catch((err) => {
      console.warn('Playback blocked:', err);
      if (shouldBePlaying && (!err || err.name !== 'NotAllowedError')) {
        schedulePlaybackRetry();
      } else {
        isAdvancing = false;
        hideLoading();
      }
    });

    updateMediaSession();
    preloadNextTrack();
  }

  function advanceGaplessOrPlay() {
    saveHistory(true);
    const nextIdx = currentIndex + 1;
    if (!currentPlaylist || nextIdx >= currentPlaylist.length) {
      isAdvancing = false;
      shouldBePlaying = false;
      isPlaying = false;
      syncPlayerUI();
      updateMediaSession();
      return;
    }

    const nextTrack = currentPlaylist[nextIdx];
    if (!nextTrack || !nextTrack.url) {
      isAdvancing = false;
      shouldBePlaying = false;
      isPlaying = false;
      syncPlayerUI();
      updateMediaSession();
      return;
    }

    const preparedMatch = nextPrepared && nextPrepared.index === nextIdx && nextPrepared.url === nextTrack.url;
    const offline = Boolean(window.ArchivOffline && window.ArchivOffline.isDownloaded(nextTrack.url));
    if (offline && !preparedMatch) {
      // Only await if offline blob wasn't pre-resolved yet
      playFromList(currentPlaylist, nextIdx);
      return;
    }

    // Synchronous single-element handoff on the user-unlocked activeAudio (critical for Android background playback)
    clearRetryTimer();
    retryCount = 0;
    isAdvancing = true;
    shouldBePlaying = true;
    isPlaying = true;

    let nextSrc = nextTrack.url;
    if (preparedMatch) {
      const prepared = nextPrepared;
      nextPrepared = null;
      preloadingKey = null;
      if (activeBlobUrl && activeBlobUrl !== prepared.src) {
        try { URL.revokeObjectURL(activeBlobUrl); } catch (_) {}
      }
      activeBlobUrl = prepared.isBlob ? prepared.src : null;
      nextSrc = prepared.src;
    } else if (activeBlobUrl) {
      try { URL.revokeObjectURL(activeBlobUrl); } catch (_) {}
      activeBlobUrl = null;
    }

    currentIndex = nextIdx;
    currentTrack = nextTrack;

    $('#sp-mini-progress-fill').style.width = '0%';
    $('#sp-np-scrub-fill').style.width = '0%';
    $('#sp-np-cur').textContent = '0:00';
    $('#sp-np-total').textContent = currentTrack.duration ? formatTime(currentTrack.duration) : '0:00';

    activeAudio.src = nextSrc;
    try { activeAudio.currentTime = 0; } catch (_) {}
    syncPlayerUI();
    updateMediaSession();

    activeAudio.play().catch((err) => {
      console.warn('Next track playback failed:', err);
      if (shouldBePlaying) {
        schedulePlaybackRetry();
      } else {
        isAdvancing = false;
        hideLoading();
      }
    });

    preloadNextTrack();
  }

  function schedulePlaybackRetry() {
    if (!shouldBePlaying || !currentTrack) {
      isAdvancing = false;
      hideLoading();
      return;
    }
    if (retryCount >= 2) {
      isAdvancing = false;
      hideLoading();
      return;
    }
    const attempt = retryCount++;
    const delayMs = attempt === 0 ? 800 : 2000;
    const resumeAt = activeAudio.currentTime || 0;
    clearRetryTimer();
    retryTimer = setTimeout(() => {
      if (!shouldBePlaying || !currentTrack) return;
      if (!currentTrack.url) {
        isAdvancing = false;
        hideLoading();
        return;
      }
      const onReady = () => {
        activeAudio.removeEventListener('loadedmetadata', onReady);
        if (resumeAt > 0 && activeAudio.duration && resumeAt < activeAudio.duration) {
          try { activeAudio.currentTime = resumeAt; } catch (_) {}
        }
      };
      activeAudio.addEventListener('loadedmetadata', onReady);
      activeAudio.src = activeBlobUrl || currentTrack.url;
      activeAudio.play().catch(() => {
        isAdvancing = false;
        hideLoading();
      });
    }, delayMs);
  }

  function attachAudioEvents(audioEl) {
    audioEl.addEventListener('play', () => {
      if (audioEl !== activeAudio) return;
      isPlaying = true;
      shouldBePlaying = true;
      syncPlayerUI();
      updateMediaSession();
    });
    audioEl.addEventListener('playing', () => {
      if (audioEl !== activeAudio) return;
      isAdvancing = false;
      isPlaying = true;
      retryCount = 0;
      clearRetryTimer();
      hideLoading();
      syncPlayerUI();
      updateMediaSession();
      updateMediaSessionPosition();
    });
    audioEl.addEventListener('loadedmetadata', () => {
      if (audioEl !== activeAudio || !activeAudio.duration || !isFinite(activeAudio.duration)) return;
      $('#sp-np-total').textContent = formatTime(activeAudio.duration);
      updateMediaSessionPosition();
    });
    audioEl.addEventListener('pause', () => {
      if (audioEl !== activeAudio) return;
      // Ignore the synthetic pause event fired right before 'ended' or during track handoff
      // so Android does not release audio focus / suspend background playback between chapters.
      if (audioEl.ended || isAdvancing) return;
      isPlaying = false;
      hideLoading();
      syncPlayerUI();
      updateMediaSession();
      saveHistory(true);
    });
    audioEl.addEventListener('canplay', () => {
      if (audioEl !== activeAudio) return;
      hideLoading();
    });
    audioEl.addEventListener('waiting', () => {
      if (audioEl !== activeAudio) return;
      if (shouldBePlaying) showLoading();
    });
    audioEl.addEventListener('error', () => {
      if (audioEl !== activeAudio) return;
      schedulePlaybackRetry();
    });
    audioEl.addEventListener('ended', () => {
      if (audioEl !== activeAudio) return;
      advanceGaplessOrPlay();
    });
    audioEl.addEventListener('timeupdate', () => {
      if (audioEl !== activeAudio || !activeAudio.duration) return;
      if (!isScrubbing) {
        const pct = (activeAudio.currentTime / activeAudio.duration) * 100;
        $('#sp-mini-progress-fill').style.width = `${pct}%`;
        $('#sp-np-scrub-fill').style.width = `${pct}%`;
        $('#sp-np-cur').textContent = formatTime(activeAudio.currentTime);
        $('#sp-np-total').textContent = formatTime(activeAudio.duration);
      }
      saveHistory(false);
    });
  }

  attachAudioEvents(activeAudio);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && shouldBePlaying && currentTrack && activeAudio.paused && !activeAudio.ended && !isAdvancing) {
      activeAudio.play().catch(() => {});
    }
  });
  window.addEventListener('pagehide', () => saveHistory(true));

  async function toggleSingleTrackDownload(track, btn) {
    if (!track || !track.url || !window.ArchivOffline) return;
    if (window.ArchivOffline.isDownloaded(track.url)) {
      await window.ArchivOffline.removeTrack(track.url);
      syncPlayerUI();
      syncRowDownloadButtons();
      renderLibrary();
      return;
    }
    btn.classList.add('loading');
    btn.innerHTML = ICONS.dlLoading;
    try {
      await window.ArchivOffline.downloadTrack(track);
    } catch (_) {
      alert('Download fehlgeschlagen.');
    } finally {
      btn.classList.remove('loading');
      syncPlayerUI();
      syncRowDownloadButtons();
      renderLibrary();
    }
  }

  async function toggleCurrentDownload(btn) {
    if (!currentTrack) return;
    await toggleSingleTrackDownload(currentTrack, btn);
  }

  // Throttled viewport cover loader (max 5/s) for Die drei ???
  function resetCoverLoader() {
    if (coverObserver) { coverObserver.disconnect(); coverObserver = null; }
    if (coverTimer) { clearTimeout(coverTimer); coverTimer = null; }
    coverQueue = [];
  }

  function markCoverLoaded(img) {
    img.classList.add('loaded');
    img.closest('.sp-ep-cover-wrap')?.classList.add('loaded');
  }

  function processCoverQueue() {
    if (coverTimer) { clearTimeout(coverTimer); coverTimer = null; }
    const now = Date.now();
    coverFetchTimes = coverFetchTimes.filter((t) => now - t < 1000);
    while (coverQueue.length > 0 && coverFetchTimes.length < 5) {
      const img = coverQueue.shift();
      if (!img || !img.isConnected || img.dataset.loading === '1') continue;
      img.dataset.loading = '1';
      coverFetchTimes.push(Date.now());
      img.onload = () => markCoverLoaded(img);
      img.onerror = () => {
        if (img.dataset.fb === '1') { markCoverLoaded(img); return; }
        img.dataset.fb = '1';
        img.src = 'ddf/cover.png';
      };
      img.src = img.dataset.src;
    }
    if (coverQueue.length > 0) {
      const wait = Math.max(200, 1000 - (Date.now() - (coverFetchTimes[0] || now)) + 10);
      coverTimer = setTimeout(processCoverQueue, wait);
    }
  }

  function observeDdfCovers(container) {
    resetCoverLoader();
    const imgs = container.querySelectorAll('img[data-src]');
    if (!imgs.length) return;
    if (!('IntersectionObserver' in window)) {
      imgs.forEach((img) => coverQueue.push(img));
      processCoverQueue();
      return;
    }
    coverObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const img = en.target;
        if (en.isIntersecting) {
          if (img.dataset.loading !== '1' && !coverQueue.includes(img)) coverQueue.push(img);
        } else {
          const i = coverQueue.indexOf(img);
          if (i !== -1) coverQueue.splice(i, 1);
        }
      });
      processCoverQueue();
    }, { rootMargin: '140px 0px' });
    imgs.forEach((img) => coverObserver.observe(img));
  }

  // Resume helper for "Weiterhören" history items
  function resumeHistoryItem(item) {
    if (!item) return;
    const targetTime = Number(item.currentTime) || 0;
    const showId = item.showId;

    if ((showId === 'greg' || showId === 'hp' || showId === 'tkkg') && Array.isArray(showData[showId])) {
      const book = item.bandId
        ? showData[showId].find((b) => b.id === Number(item.bandId))
        : showData[showId].find((b) => (b.chapters || []).some((c) => c.url === item.url || c.title === item.title));
      if (book && Array.isArray(book.chapters)) {
        const idx = book.chapters.findIndex((c) => (item.url && c.url === item.url) || c.title === item.title);
        if (idx !== -1) {
          playFromList(book.chapters, idx, targetTime);
          return;
        }
      }
    }

    if (showId === 'ddf' && Array.isArray(showData.dr3i)) {
      for (const ep of showData.dr3i) {
        const idx = (ep.tracks || []).findIndex((t) => (item.url && t.url === item.url) || t.title === item.title);
        if (idx !== -1) {
          playFromList(ep.tracks, idx, targetTime);
          return;
        }
      }
    }

    const list = showData[showId];
    if (Array.isArray(list) && list.length) {
      const idx = list.findIndex((t) => (item.url && t.url === item.url) || t.title === item.title);
      if (idx !== -1) {
        playFromList(list, idx, targetTime);
        return;
      }
    }

    // Fallback: play stored snapshot directly
    playFromList([item], 0, targetTime);
  }

  // Group offline downloads into exact audiobooks & episodes (never just the artist!)
  function getDownloadedDisplayItems() {
    const allDl = window.ArchivOffline ? window.ArchivOffline.getAll() : [];
    if (!allDl.length) return [];

    const groups = new Map();
    for (const d of allDl) {
      const showId = d.showId || 'ddf';
      const isMultiBook = (showId === 'greg' || showId === 'hp' || showId === 'tkkg') && d.bandId != null;
      const key = isMultiBook ? `book:${showId}:${d.bandId}` : `track:${d.url}`;

      if (!groups.has(key)) {
        if (isMultiBook) {
          const books = showData[showId] || [];
          const book = books.find((b) => b.id === Number(d.bandId));
          const title = book ? (book.shortTitle || book.title) : (d.album || d.title);
          const cover = book ? book.fullCover : resolveCoverPath(d.cover, showId, 'root');
          const totalCount = book ? (book.chapters || []).length : 1;
          groups.set(key, {
            kind: 'book',
            id: showId,
            bandId: Number(d.bandId),
            title,
            showName: (shows.find((s) => s.id === showId)?.title) || d.showName || showId.toUpperCase(),
            cover,
            fallbackCover: getShowFallbackCover(showId),
            href: `#show/${showId}/${d.bandId}`,
            type: SHOW_TYPES[showId] === 'Hörbuch' ? 'hoerbuecher' : 'hoerspiele',
            downloadedCount: 0,
            totalCount,
            bytes: 0,
            savedAt: d.savedAt || 0,
            downloaded: true,
            tracks: book ? book.chapters : []
          });
        } else {
          const showObj = shows.find((s) => s.id === showId);
          const list = showData[showId];
          const match = Array.isArray(list) ? list.find((t) => t && t.url === d.url) : null;
          groups.set(key, {
            kind: 'track',
            id: showId,
            title: match ? match.title : d.title,
            showName: (showObj && showObj.title) || d.showName || showId.toUpperCase(),
            cover: match ? match.cover : resolveCoverPath(d.cover, showId, 'root'),
            fallbackCover: getShowFallbackCover(showId),
            href: d.bandId ? `#show/${showId}/${d.bandId}` : `#show/${showId}`,
            type: SHOW_TYPES[showId] === 'Hörbuch' ? 'hoerbuecher' : 'hoerspiele',
            downloadedCount: 1,
            totalCount: 1,
            bytes: Number(d.size) || 0,
            savedAt: d.savedAt || 0,
            downloaded: true,
            track: match || d
          });
        }
      }

      const g = groups.get(key);
      if (isMultiBook) {
        g.downloadedCount++;
        g.bytes += Number(d.size) || 0;
        if ((d.savedAt || 0) > g.savedAt) g.savedAt = d.savedAt || 0;
      }
    }

    return Array.from(groups.values())
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
      .map((g) => {
        const sizeStr = window.ArchivOffline ? window.ArchivOffline.formatBytes(g.bytes) : '';
        if (g.kind === 'book') {
          g.sub = `${g.showName} • ${g.downloadedCount}/${g.totalCount} Kap.${sizeStr ? ' • ' + sizeStr : ''}`;
        } else {
          g.sub = `${g.showName}${sizeStr ? ' • ' + sizeStr : ''}`;
        }
        return g;
      });
  }

  function syncOfflineUI() {
    const isOffline = navigator.onLine === false;
    $('#sp-offline-banner')?.classList.toggle('visible', isOffline);
    const sec = $('#sp-offline-home-section');
    const listEl = $('#sp-offline-home-list');
    if (!sec || !listEl) return;

    if (!isOffline) {
      sec.classList.add('hidden');
      return;
    }

    sec.classList.remove('hidden');
    const dlItems = getDownloadedDisplayItems();
    if (!dlItems.length) {
      listEl.innerHTML = `<div class="sp-coming-soon-card" style="margin:0;">
        <div style="font-weight:700;font-size:0.95rem;margin-bottom:4px;">Keine Offline-Downloads vorhanden</div>
        <div style="font-size:0.86rem;color:var(--sp-sub);line-height:1.45;">Sobald du wieder online bist, kannst du Folgen oder ganze Hörbücher über das runde Download-Symbol speichern.</div>
      </div>`;
      return;
    }

    listEl.innerHTML = dlItems.map((it, i) => `
      <div class="sp-lib-item" data-off-idx="${i}">
        <img src="${esc(it.cover)}" alt="${esc(it.title)}" ${imgFallbackAttr(it.fallbackCover)} />
        <div class="sp-lib-item-meta">
          <div class="sp-lib-item-title">${esc(it.title)}</div>
          <div class="sp-lib-item-sub">
            <span class="sp-dl-badge">${ICONS.dlSaved}</span>
            <span>${esc(it.sub)}</span>
          </div>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-off-idx]').forEach((el) => {
      el.onclick = () => {
        const item = dlItems[Number(el.dataset.offIdx)];
        if (!item) return;
        if (item.kind === 'track' && item.track) playFromList([item.track], 0);
        else location.hash = item.href;
      };
    });
  }

  // Render HOME
  function renderHome() {
    syncOfflineUI();
    const dlItems = getDownloadedDisplayItems();

    if (homeFilter === 'downloads') {
      const quickEl = $('#sp-quick-grid');
      quickEl.innerHTML = dlItems.length
        ? dlItems.slice(0, 8).map((it, i) => `<div class="sp-quick-tile" data-hqdl-idx="${i}" style="cursor:pointer;">
            <img src="${esc(it.cover)}" alt="${esc(it.title)}" loading="lazy" ${imgFallbackAttr(it.fallbackCover)} />
            <span class="sp-quick-tile-title">${esc(it.title)}</span>
          </div>`).join('')
        : '';
      quickEl.querySelectorAll('[data-hqdl-idx]').forEach((el) => {
        el.onclick = () => {
          const it = dlItems[Number(el.dataset.hqdlIdx)];
          if (it && it.kind === 'track' && it.track) playFromList([it.track], 0);
          else if (it) location.hash = it.href;
        };
      });

      const carEl = $('#sp-shows-carousel');
      carEl.innerHTML = dlItems.length
        ? dlItems.map((it, i) => `<div class="sp-show-card" data-hcdl-idx="${i}">
            <img class="sp-show-card-cover" src="${esc(it.cover)}" alt="${esc(it.title)}" loading="lazy" ${imgFallbackAttr(it.fallbackCover)} />
            <div class="sp-show-card-title">${esc(it.title)}</div>
            <div class="sp-show-card-sub">${esc(it.sub)}</div>
          </div>`).join('')
        : `<div style="color:var(--sp-sub);font-size:0.9rem;padding:8px 0;">Noch keine Hörspiele oder Hörbücher heruntergeladen.</div>`;
      carEl.querySelectorAll('[data-hcdl-idx]').forEach((el) => {
        el.onclick = () => {
          const it = dlItems[Number(el.dataset.hcdlIdx)];
          if (it && it.kind === 'track' && it.track) playFromList([it.track], 0);
          else if (it) location.hash = it.href;
        };
      });
    } else {
      const filteredShows = shows.filter((s) => {
        if (homeFilter === 'hoerspiele') return SHOW_TYPES[s.id] === 'Hörspiel';
        if (homeFilter === 'hoerbuecher') return SHOW_TYPES[s.id] === 'Hörbuch';
        return true;
      });

      const quickItems = shows.map((s) => ({ title: s.title, cover: s.cover, href: `#show/${s.id}`, showId: s.id }));
      if (homeFilter === 'all' || homeFilter === 'hoerbuecher') {
        const greg21 = catalog.find((c) => c.showId === 'greg' && c.bandId === 21);
        const hp1 = catalog.find((c) => c.showId === 'hp' && c.bandId === 1);
        [greg21, hp1].forEach((x) => {
          if (x) quickItems.push({ title: x.title.replace(/^\d+\s*-\s*/, ''), cover: x.cover, href: x.href, showId: x.showId });
        });
      }
      const visibleQuick = quickItems
        .filter((q) => {
          if (homeFilter === 'all') return true;
          if (homeFilter === 'hoerspiele') return SHOW_TYPES[q.showId] === 'Hörspiel';
          if (homeFilter === 'hoerbuecher') return SHOW_TYPES[q.showId] === 'Hörbuch';
          return true;
        })
        .slice(0, 8);

      $('#sp-quick-grid').innerHTML = visibleQuick
        .map(
          (q) => `<a href="${q.href}" class="sp-quick-tile">
            <img src="${esc(q.cover)}" alt="${esc(q.title)}" loading="lazy" ${imgFallbackAttr(getShowFallbackCover(q.showId))} />
            <span class="sp-quick-tile-title">${esc(q.title)}</span>
          </a>`
        )
        .join('');

      $('#sp-shows-carousel').innerHTML = filteredShows.length
        ? filteredShows
            .map(
              (s) => `<a href="#show/${s.id}" class="sp-show-card">
                <img class="sp-show-card-cover" src="${esc(s.cover)}" alt="${esc(s.title)}" loading="lazy" ${imgFallbackAttr(getShowFallbackCover(s.id))} />
                <div class="sp-show-card-title">${esc(s.title)}</div>
                <div class="sp-show-card-sub">${esc(s.badge || 'p1di')}</div>
              </a>`
            )
            .join('')
        : `<div style="color:var(--sp-sub);font-size:0.9rem;padding:8px 0;">Keine Treffer für diesen Filter.</div>`;
    }

    const history = getListeningHistory();
    const histSec = $('#sp-history-section');
    if (history.length > 0) {
      histSec.classList.remove('hidden');
      const slice = history.slice(0, 12);
      const histEl = $('#sp-history-carousel');
      histEl.innerHTML = slice
        .map((item, i) => {
          const cover = resolveCoverPath(item.cover, item.showId, 'root');
          return `<button type="button" class="sp-show-card" data-hist-idx="${i}">
            <img class="sp-show-card-cover" src="${esc(cover)}" alt="" loading="lazy" ${imgFallbackAttr(getShowFallbackCover(item.showId))} />
            <div class="sp-show-card-title">${esc(item.title)}</div>
            <div class="sp-show-card-sub num">${esc(item.showName)} • ${formatTime(item.currentTime)}</div>
          </button>`;
        })
        .join('');
      histEl.querySelectorAll('[data-hist-idx]').forEach((el) => {
        el.onclick = () => resumeHistoryItem(slice[Number(el.dataset.histIdx)]);
      });
    } else {
      histSec.classList.add('hidden');
    }
  }

  // Render SEARCH
  function renderSearchBrowse() {
    const tiles = [
      { title: 'Die drei ???', color: '#1E3264', img: 'ddf/cover.png', href: '#show/ddf' },
      { title: 'Harry Potter', color: '#5038A0', img: 'hp/cover.jpg', href: '#show/hp' },
      { title: 'Gregs Tagebuch', color: '#D49A00', img: 'greg/cover.jpg', href: '#show/greg' },
      { title: 'Känguru Chroniken', color: '#7D2232', img: 'kanguru/cover.jpg', href: '#show/kanguru' },
      { title: 'ALF', color: '#B44B1E', img: 'alf/cover.jpg', href: '#show/alf' },
      { title: 'Die Alster-Detektive', color: '#163B4D', img: 'alster/cover.png', href: '#show/alster' },
      { title: 'Hörspiele', color: '#006450', img: 'ddf/cover.png', filter: 'hoerspiele' },
      { title: 'Hörbücher', color: '#E1118C', img: 'greg/covers/21.jpg', filter: 'hoerbuecher' },
      { title: 'TKKG', color: '#1E5E45', img: 'tkkg/cover.jpg', href: '#show/tkkg' }
    ];
    $('#sp-browse-grid').innerHTML = tiles
      .map(
        (t, i) => `<button type="button" class="sp-browse-tile" data-tile="${i}" style="background:${t.color};">
          <div class="sp-browse-tile-title">${esc(t.title)}</div>
          <img class="sp-browse-tile-img" src="${t.img}" alt="" loading="lazy" />
        </button>`
      )
      .join('');

    $('#sp-browse-grid').querySelectorAll('[data-tile]').forEach((el) => {
      el.onclick = () => {
        const t = tiles[Number(el.dataset.tile)];
        if (t.href) location.hash = t.href;
        else if (t.filter) {
          homeFilter = t.filter;
          syncHomeChips();
          location.hash = '#home';
        }
      };
    });
  }

  function renderSearchResults() {
    const q = searchQuery.trim().toLowerCase();
    $('#sp-search-clear').classList.toggle('visible', q.length > 0);
    if (!q) {
      $('#sp-browse-section').classList.remove('hidden');
      $('#sp-results-list').classList.add('hidden');
      return;
    }
    $('#sp-browse-section').classList.add('hidden');
    const listEl = $('#sp-results-list');
    listEl.classList.remove('hidden');

    const matches = catalog.filter(
      (c) => c.title.toLowerCase().includes(q) || c.showName.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q)
    ).slice(0, 40);

    if (!matches.length) {
      listEl.innerHTML = `<div style="padding:28px 16px;text-align:center;color:var(--sp-sub);">Keine Treffer für „${esc(searchQuery)}“.</div>`;
      return;
    }

    listEl.innerHTML = matches
      .map((m, i) => {
        const playing = currentTrack && m.firstTrack && currentTrack.title === m.firstTrack.title;
        return `<div class="sp-track-row ${playing ? 'playing' : ''}" data-res="${i}">
          <img src="${esc(m.cover)}" alt="" loading="lazy" ${imgFallbackAttr(m.fallbackCover || getShowFallbackCover(m.showId))} />
          <div class="sp-track-row-meta">
            <div class="sp-track-row-title">${esc(m.title)}</div>
            <div class="sp-track-row-sub">${esc(m.sub)}</div>
          </div>
          <a href="${m.href}" class="sp-icon-btn" title="Öffnen" onclick="event.stopPropagation();">${ICONS.chev}</a>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-res]').forEach((row) => {
      row.onclick = () => {
        const m = matches[Number(row.dataset.res)];
        if (m && m.playlist && m.playlist.length) playFromList(m.playlist, m.startIndex || 0);
        else if (m && m.href) location.hash = m.href;
      };
    });
  }

  // Render YOUR LIBRARY (nothing pinned! Downloads tab shows exact audiobooks/episodes!)
  function renderLibrary() {
    const container = $('#sp-lib-list');
    container.classList.toggle('grid', libView === 'grid');
    $('#sp-sort-label').textContent = libSort === 'alpha' ? 'Alphabetisch' : 'Zuletzt';

    if (libFilter === 'downloads') {
      const dlItems = getDownloadedDisplayItems();
      if (libSort === 'alpha') dlItems.sort((a, b) => a.title.localeCompare(b.title));
      container.innerHTML = dlItems.length
        ? dlItems.map((i, idx) => `<div class="sp-lib-item" data-libdl-idx="${idx}">
            <img src="${esc(i.cover)}" alt="${esc(i.title)}" loading="lazy" ${imgFallbackAttr(i.fallbackCover)} />
            <div class="sp-lib-item-meta">
              <div class="sp-lib-item-title">${esc(i.title)}</div>
              <div class="sp-lib-item-sub">
                <span class="sp-dl-badge">${ICONS.dlSaved}</span>
                <span>${esc(i.sub)}</span>
              </div>
            </div>
          </div>`).join('')
        : `<div style="padding:28px 16px;text-align:center;color:var(--sp-sub);">Noch keine Hörbücher oder Folgen heruntergeladen.</div>`;
      container.querySelectorAll('[data-libdl-idx]').forEach((el) => {
        el.onclick = () => {
          const it = dlItems[Number(el.dataset.libdlIdx)];
          if (it && it.kind === 'track' && it.track) playFromList([it.track], 0);
          else if (it) location.hash = it.href;
        };
      });
      return;
    }

    const dlAll = window.ArchivOffline ? window.ArchivOffline.getAll() : [];
    const dlShowIds = new Set(dlAll.map((d) => d.showId));

    let items = shows.map((s) => ({
      id: s.id,
      title: s.title,
      sub: `${SHOW_TYPES[s.id] || 'Serie'} • ${s.badge || 'p1di'}`,
      cover: s.cover,
      href: `#show/${s.id}`,
      type: SHOW_TYPES[s.id] === 'Hörbuch' ? 'hoerbuecher' : 'hoerspiele',
      pinned: false,
      downloaded: dlShowIds.has(s.id)
    }));

    if (libFilter === 'hoerspiele') items = items.filter((i) => i.type === 'hoerspiele');
    if (libFilter === 'hoerbuecher') items = items.filter((i) => i.type === 'hoerbuecher');
    if (libSort === 'alpha') items.sort((a, b) => a.title.localeCompare(b.title));

    container.innerHTML = items.length
      ? items
          .map(
            (i) => `<a href="${i.href}" class="sp-lib-item">
              <img src="${esc(i.cover)}" alt="${esc(i.title)}" loading="lazy" ${imgFallbackAttr(getShowFallbackCover(i.id))} />
              <div class="sp-lib-item-meta">
                <div class="sp-lib-item-title">${esc(i.title)}</div>
                <div class="sp-lib-item-sub">
                  ${i.downloaded ? `<span class="sp-dl-badge">${ICONS.dlSaved}</span>` : ''}
                  <span>${esc(i.sub)}</span>
                </div>
              </div>
            </a>`
          )
          .join('')
      : `<div style="padding:28px 16px;text-align:center;color:var(--sp-sub);">Keine Einträge in dieser Ansicht.</div>`;
  }

  // Reusable Action Sheet & Cancellable Export (ZIP / MP3)
  function syncExportModalUI() {
    if (!activeExport) return;
    const { title, mode, done, total, currentTitle } = activeExport;
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    $('#sp-export-title').textContent = mode === 'zip' ? `ZIP-Export: ${title}` : `Audio-Export: ${title}`;
    $('#sp-export-sub').textContent = total > 1 ? `${done} von ${total} Dateien (${pct}%)` : 'Wird heruntergeladen…';
    $('#sp-export-fill').style.width = `${total > 1 ? pct : 35}%`;
    $('#sp-export-status').textContent = currentTitle ? `Aktuell: ${currentTitle}` : 'Bitte geöffnet lassen, bis der Export abgeschlossen ist.';
  }

  async function runExport(mode, target) {
    if (!window.ArchivExporter) {
      showToast('Exporter nicht geladen.');
      return;
    }
    if (activeExport) {
      syncExportModalUI();
      openModal('sp-export-modal');
      return;
    }

    const abort = new AbortController();
    const title = Array.isArray(target)
      ? 'Hörbuch'
      : (target.shortTitle || target.title || 'Audio');
    const total = mode === 'zip'
      ? (Array.isArray(target) ? target.length : (target.chapters?.length || 1))
      : 1;

    activeExport = { abort, title, mode, done: 0, total, currentTitle: 'Wird gestartet…' };
    syncExportModalUI();
    showToast(mode === 'zip' ? `ZIP wird erstellt (0/${total}) • Details` : 'Export läuft… • Details', 0);

    try {
      let name = '';
      if (mode === 'zip') {
        name = await window.ArchivExporter.exportBookAsZip(target, {
          signal: abort.signal,
          onProgress: ({ done, total: t, currentTitle }) => {
            if (!activeExport) return;
            activeExport.done = done;
            activeExport.total = t;
            activeExport.currentTitle = currentTitle || '';
            syncExportModalUI();
            showToast(`ZIP: ${done}/${t} • Details`, 0);
          }
        });
      } else {
        name = await window.ArchivExporter.exportTrackAsMp3(target, {
          signal: abort.signal,
          onProgress: ({ done, total: t, currentTitle }) => {
            if (!activeExport) return;
            activeExport.done = done;
            activeExport.total = t;
            activeExport.currentTitle = currentTitle || '';
            syncExportModalUI();
          }
        });
      }
      activeExport = null;
      closeModal('sp-export-modal');
      showToast(`Gespeichert: ${name}`);
    } catch (err) {
      activeExport = null;
      closeModal('sp-export-modal');
      if (err && err.name === 'AbortError') {
        showToast('Export abgebrochen');
      } else {
        console.warn('Export fehlgeschlagen:', err);
        showToast('Export fehlgeschlagen (Netzwerk/CORS).');
      }
    }
  }

  function openActionSheet({ cover, fallbackCover, title, sub, description, metaLine, track, book }) {
    setImgWithFallback($('#sp-action-cover'), cover, fallbackCover);
    $('#sp-action-title').textContent = title || 'Optionen';
    $('#sp-action-sub').textContent = sub || '';
    const body = $('#sp-action-body');

    let html = '';
    if (description) {
      html += `<div class="sp-action-desc-box">${esc(description)}${metaLine ? `<div style="margin-top:8px;font-size:0.78rem;color:var(--sp-dim);">${esc(metaLine)}</div>` : ''}</div>`;
    }
    if (track && track.url) {
      const saved = Boolean(window.ArchivOffline && window.ArchivOffline.isDownloaded(track.url));
      html += `<button type="button" class="sp-action-item" id="sp-act-dl">${saved ? ICONS.dlSaved : ICONS.dlDefault}<span>${saved ? 'Aus Offline-Downloads entfernen' : 'Offline speichern'}</span></button>`;
      html += `<button type="button" class="sp-action-item" id="sp-act-mp3">${ICONS.exportFile}<span>Als MP3 / Audio exportieren</span></button>`;
    }
    if (book && Array.isArray(book.chapters) && book.chapters.length) {
      html += `<button type="button" class="sp-action-item" id="sp-act-zip">${ICONS.exportFile}<span>Als ZIP exportieren (${book.chapters.length} Dateien)</span></button>`;
    }
    body.innerHTML = html || `<div style="color:var(--sp-sub);font-size:0.88rem;padding:8px 0;">Keine weiteren Aktionen verfügbar.</div>`;

    $('#sp-act-dl')?.addEventListener('click', async () => {
      closeModal('sp-action-modal');
      if (window.ArchivOffline.isDownloaded(track.url)) {
        await window.ArchivOffline.removeTrack(track.url);
        showToast('Aus Downloads entfernt');
      } else {
        showToast('Wird heruntergeladen…', 0);
        try {
          await window.ArchivOffline.downloadTrack(track);
          showToast('Offline gespeichert');
        } catch (_) {
          showToast('Download fehlgeschlagen');
        }
      }
      syncPlayerUI();
      syncRowDownloadButtons();
      renderLibrary();
      syncOfflineUI();
    });
    $('#sp-act-mp3')?.addEventListener('click', () => {
      closeModal('sp-action-modal');
      runExport('mp3', track);
    });
    $('#sp-act-zip')?.addEventListener('click', () => {
      closeModal('sp-action-modal');
      runExport('zip', book);
    });

    openModal('sp-action-modal');
  }

  // Unified ARTIST VIEW & ALBUM VIEW for ALL 6 shows (1:1 Spotify Artist layout)
  function renderRowDlBtn(track) {
    if (!track || !track.url) return '';
    const saved = Boolean(window.ArchivOffline && window.ArchivOffline.isDownloaded(track.url));
    return `<button type="button" class="sp-dl-btn sp-row-dl-btn ${saved ? 'saved' : ''}" data-dl-url="${esc(track.url)}" aria-label="${saved ? 'Offline gespeichert' : 'Herunterladen'}" title="${saved ? 'Offline gespeichert (entfernen)' : 'Herunterladen'}">${saved ? ICONS.dlSaved : ICONS.dlDefault}</button>`;
  }

  function renderRowMoreBtn(idx) {
    return `<button type="button" class="sp-icon-btn sp-row-more-btn" data-more-idx="${idx}" aria-label="Optionen" style="width:32px;height:32px;">${ICONS.more}</button>`;
  }

  function buildBandTracksHTML(tracks, filtered) {
    if (!tracks.length) {
      return `<div style="padding:24px 16px;text-align:center;color:var(--sp-sub);">Wird noch auf Archive.org hochgeladen bzw. indiziert — bald abspielbar.</div>`;
    }
    if (!filtered.length) {
      return `<div style="padding:24px 16px;text-align:center;color:var(--sp-sub);">Keine Kapitel für „${esc(seriesSearch)}“ gefunden.</div>`;
    }
    return filtered.map((t, i) => {
      const idx = tracks.indexOf(t);
      const playing = currentTrack && currentTrack.url === t.url;
      return `<div class="sp-chapter-row ${playing ? 'playing' : ''}" data-play-idx="${idx}" data-url="${esc(t.url)}" data-title="${esc(t.title)}" style="grid-template-columns:28px 1fr auto auto auto;">
        <div class="sp-chapter-num num">${t.num || i + 1}</div>
        <div style="min-width:0;">
          <div class="sp-chapter-title">${esc(t.title)}</div>
          <div class="sp-chapter-sub">${esc(t.artist)}${t.durationStr ? ' • ' + esc(t.durationStr) : ''}</div>
        </div>
        ${renderRowDlBtn(t)}
        ${renderRowMoreBtn(idx)}
      </div>`;
    }).join('');
  }

  function buildEpisodeTracksHTML(tracks, filtered, subLabel) {
    if (!filtered.length) {
      return `<div style="padding:24px 16px;text-align:center;color:var(--sp-sub);">Keine Folgen für „${esc(seriesSearch)}“ gefunden.</div>`;
    }
    return filtered.map((t) => {
      const idx = tracks.indexOf(t);
      const playing = currentTrack && currentTrack.url === t.url;
      return `<div class="sp-chapter-row ${playing ? 'playing' : ''}" data-play-idx="${idx}" data-url="${esc(t.url)}" data-title="${esc(t.title)}" style="grid-template-columns:24px 48px 1fr auto auto;">
        <div class="sp-chapter-num num">${idx + 1}</div>
        <img src="${esc(t.cover)}" alt="" style="width:48px;height:48px;border-radius:4px;object-fit:cover;background:#242424;" loading="lazy" ${imgFallbackAttr(getShowFallbackCover(t.showId))} />
        <div style="min-width:0;">
          <div class="sp-chapter-title">${esc(t.title)}</div>
          <div class="sp-chapter-sub num">${esc(t.year ? `${t.year}` : subLabel)}${t.durationStr ? ' • ' + esc(t.durationStr) : ''}</div>
        </div>
        ${renderRowDlBtn(t)}
        ${renderRowMoreBtn(idx)}
      </div>`;
    }).join('');
  }

  function buildAlfTracksHTML(tracks, filtered) {
    return buildEpisodeTracksHTML(tracks, filtered, 'ALF');
  }

  function buildDdfTracksHTML(list, filtered) {
    if (!filtered.length) {
      return `<div style="padding:24px 16px;text-align:center;color:var(--sp-sub);">Keine Folgen für „${esc(seriesSearch)}“ gefunden.</div>`;
    }
    const isDr3i = ddfCat === 'dr3i';
    return filtered.map((ep) => {
      const idx = list.indexOf(ep);
      const playing = currentTrack && ep.url && currentTrack.url === ep.url;
      return `<div class="sp-chapter-row ${playing ? 'playing' : ''}" data-ddf-idx="${idx}" data-url="${esc(ep.url || '')}" data-title="${esc(ep.title)}" style="grid-template-columns:${isDr3i ? '24px 48px 1fr auto' : '24px 48px 1fr auto auto'};">
        <div class="sp-chapter-num num">${idx + 1}</div>
        <div class="sp-ep-cover-wrap" style="width:48px;height:48px;"><img data-src="${esc(ep.cover)}" alt="" decoding="async" /></div>
        <div style="min-width:0;">
          <div class="sp-chapter-title">${esc(ep.title)}</div>
          <div class="sp-chapter-sub">${isDr3i ? `${ep.tracks?.length || 0} Teile` : esc(ep.durationStr || ep.artist)}</div>
        </div>
        ${isDr3i ? ICONS.chev : `${renderRowDlBtn(ep)}${renderRowMoreBtn(idx)}`}
      </div>`;
    }).join('');
  }

  function bindRowDownloadHandlers(container, list) {
    container.querySelectorAll('.sp-row-dl-btn').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const url = btn.dataset.dlUrl;
        const track = (list || []).find((t) => t && t.url === url);
        if (track) toggleSingleTrackDownload(track, btn);
      };
    });
  }

  function bindRowMoreHandlers(container, list, showId) {
    container.querySelectorAll('.sp-row-more-btn').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const track = (list || [])[Number(btn.dataset.moreIdx)];
        if (!track) return;
        const metaParts = [];
        if (track.year) metaParts.push(String(track.year));
        if (track.publisher) metaParts.push(track.publisher);
        openActionSheet({
          cover: track.cover,
          fallbackCover: getShowFallbackCover(showId),
          title: track.title,
          sub: `${track.showName || ''}${track.year ? ' • ' + track.year : ''}${track.durationStr ? ' • ' + track.durationStr : ''}`,
          description: track.description || '',
          metaLine: metaParts.join(' • '),
          track
        });
      };
    });
  }

  const YT_FEEDBACK_STORE_KEY = 'archiv_yt_feedback_v1';
  let ytFeedback = {};
  let ytModalItem = null;
  let ytModalStatus = 'note';

  try {
    ytFeedback = JSON.parse(localStorage.getItem(YT_FEEDBACK_STORE_KEY) || '{}') || {};
  } catch (_) {
    ytFeedback = {};
  }

  function saveYtFeedbackLocal() {
    try { localStorage.setItem(YT_FEEDBACK_STORE_KEY, JSON.stringify(ytFeedback)); } catch (_) {}
  }

  function getYtFeedback(id) {
    return ytFeedback[id] || { okCount: 0, brokenCount: 0, lastStatus: null, notes: [] };
  }

  async function loadYtFeedbackRemote() {
    const api = showData.ddfYoutube?.feedbackApi;
    if (!api) return;
    try {
      const r = await fetch(`${api}/api/feedback`, { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.items && typeof d.items === 'object') {
        ytFeedback = d.items;
        saveYtFeedbackLocal();
        if (activeShowId === 'ddf' && ddfCat === 'youtube') {
          const tracksEl = $('#sp-series-tracks');
          if (tracksEl) {
            tracksEl.innerHTML = buildDdfYoutubeHTML(seriesSearch);
            bindDdfYoutubeEvents(tracksEl);
          }
        }
      }
    } catch (_) {}
  }

  async function submitYtFeedback(item, status, noteText = '') {
    if (!item || !item.id) return false;
    const note = String(noteText || '').trim().slice(0, 500);
    const createdAt = new Date().toISOString();
    const api = showData.ddfYoutube?.feedbackApi;

    const cur = getYtFeedback(item.id);
    const next = {
      okCount: cur.okCount || 0,
      brokenCount: cur.brokenCount || 0,
      lastStatus: cur.lastStatus || null,
      notes: Array.isArray(cur.notes) ? cur.notes.slice() : [],
      updatedAt: createdAt
    };
    if (status === 'ok') { next.okCount += 1; next.lastStatus = 'ok'; }
    else if (status === 'broken') { next.brokenCount += 1; next.lastStatus = 'broken'; }
    // Only add notes immediately when no moderation Worker is configured
    if (note && !api) {
      next.notes.unshift({ text: note, status, createdAt });
      next.notes = next.notes.slice(0, 30);
    }
    ytFeedback[item.id] = next;
    saveYtFeedbackLocal();

    const tracksEl = $('#sp-series-tracks');
    if (tracksEl && activeShowId === 'ddf' && ddfCat === 'youtube') {
      tracksEl.innerHTML = buildDdfYoutubeHTML(seriesSearch);
      bindDdfYoutubeEvents(tracksEl);
    }

    if (!api) {
      showToast(status === 'broken' || note ? 'Lokal gespeichert (Worker-URL noch nicht gesetzt)' : 'Lokal als funktioniert markiert');
      return true;
    }

    try {
      const r = await fetch(`${api}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, title: item.title, url: item.url, status, note })
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.item) {
          ytFeedback[item.id] = d.item;
          saveYtFeedbackLocal();
          if (tracksEl && activeShowId === 'ddf' && ddfCat === 'youtube') {
            tracksEl.innerHTML = buildDdfYoutubeHTML(seriesSearch);
            bindDdfYoutubeEvents(tracksEl);
          }
        }
        const notified = Boolean(d?.notified?.sent || d?.email?.sent);
        if (d?.pending) {
          showToast(notified ? 'Notiz eingereicht – wartet auf Freigabe' : 'Notiz eingereicht (Telegram nicht erreicht)');
        } else if (status === 'broken') {
          showToast(notified ? 'Gemeldet & per Telegram gesendet' : 'Feedback gespeichert');
        } else {
          showToast('Als funktioniert markiert');
        }
        return true;
      }
      showToast('Lokal gespeichert (Server nicht erreichbar)');
      return false;
    } catch (_) {
      showToast('Lokal gespeichert (offline)');
      return false;
    }
  }

  function findYtItemById(id) {
    const yt = showData.ddfYoutube || { episodes: [], audiobooks: [] };
    return yt.episodes.find((x) => x.id === id) || yt.audiobooks.find((x) => x.id === id) || null;
  }

  function renderYtCardHTML(item) {
    const fb = getYtFeedback(item.id);
    const ytThumb = `https://i.ytimg.com/vi/${esc(item.youtubeId)}/hqdefault.jpg`;
    const noteCount = Array.isArray(fb.notes) ? fb.notes.length : 0;
    const okCls = fb.lastStatus === 'ok' ? 'is-ok' : '';
    const brokenCls = fb.lastStatus === 'broken' ? 'is-broken' : '';
    const mirrorsHTML = Array.isArray(item.mirrors) && item.mirrors.length
      ? `<div class="sp-yt-mirrors">${item.mirrors.map((m) => `<a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" class="sp-yt-mirror-chip">↗ ${esc(m.label || 'Mirror')}</a>`).join('')}</div>`
      : '';
    const inlineNoteHTML = item.note ? `<div class="sp-yt-note-inline">${esc(item.note)}</div>` : '';
    const latestNoteHTML = noteCount
      ? `<div class="sp-yt-note-inline" style="background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.12);color:var(--sp-sub);">💬 ${esc(fb.notes[0].text)}${noteCount > 1 ? ` <span style="opacity:0.75;">(+${noteCount - 1})</span>` : ''}</div>`
      : '';

    return `<div class="sp-yt-card" data-yt-id="${esc(item.id)}">
      <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="sp-yt-main">
        <img class="sp-yt-cover" src="${esc(item.cover || ytThumb)}" alt="${esc(item.title)}" loading="lazy" ${imgFallbackAttr(ytThumb)} />
        <div class="sp-yt-meta">
          <div class="sp-yt-title">${esc(item.title)}</div>
          <div class="sp-yt-sub">
            <span>YouTube</span>
            ${item.channel ? `<span>• ${esc(item.channel)}</span>` : ''}
          </div>
        </div>
        <span class="sp-yt-ext" title="Auf YouTube öffnen" aria-label="Auf YouTube öffnen">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </span>
      </a>
      ${inlineNoteHTML}
      ${mirrorsHTML}
      ${latestNoteHTML}
      <div class="sp-yt-actions">
        <button type="button" class="sp-yt-btn ${okCls}" data-yt-vote="ok" data-yt-id="${esc(item.id)}">✓ Funktioniert${fb.okCount ? ` <span class="num">${fb.okCount}</span>` : ''}</button>
        <button type="button" class="sp-yt-btn ${brokenCls}" data-yt-vote="broken" data-yt-id="${esc(item.id)}">✕ Geht nicht${fb.brokenCount ? ` <span class="num">${fb.brokenCount}</span>` : ''}</button>
        <button type="button" class="sp-yt-btn" data-yt-open-note="${esc(item.id)}">💬 Notiz${noteCount ? ` <span class="num">${noteCount}</span>` : ''}</button>
      </div>
    </div>`;
  }

  function buildDdfYoutubeHTML(query = '') {
    const yt = showData.ddfYoutube || { episodes: [], audiobooks: [] };
    const q = String(query || '').trim().toLowerCase();
    const match = (x) => !q || x.title.toLowerCase().includes(q) || (x.note || '').toLowerCase().includes(q) || (x.channel || '').toLowerCase().includes(q);
    const eps = yt.episodes.filter(match);
    const abs = yt.audiobooks.filter(match);
    const workerHint = yt.feedbackApi
      ? 'Klicke auf einen Eintrag, um ihn direkt auf YouTube zu öffnen. Status &amp; Notizen werden zentral gespeichert.'
      : 'Klicke auf einen Eintrag, um ihn direkt auf YouTube zu öffnen. Feedback wird aktuell lokal gespeichert (Cloudflare-Worker-URL noch nicht in <code>ddf/data/youtube.json</code> hinterlegt).';

    if (!eps.length && !abs.length) {
      return `<div class="sp-yt-banner">${workerHint}</div><div style="padding:24px 16px;color:var(--sp-sub);font-size:0.9rem;">Keine YouTube-Einträge gefunden.</div>`;
    }

    return `
      <div class="sp-yt-banner">${workerHint}</div>
      ${eps.length ? `
        <section class="sp-section" style="padding-top:4px;padding-bottom:6px;">
          <h2 class="sp-section-title">Offizielle Folgen &amp; Specials <span class="num" style="color:var(--sp-sub);font-size:0.85rem;font-weight:500;">(${eps.length})</span></h2>
        </section>
        <div class="sp-yt-list">${eps.map(renderYtCardHTML).join('')}</div>
      ` : ''}
      ${abs.length ? `
        <section class="sp-section" style="padding-top:10px;padding-bottom:6px;">
          <h2 class="sp-section-title">Hörbücher (inoffiziell) <span class="num" style="color:var(--sp-sub);font-size:0.85rem;font-weight:500;">(${abs.length})</span></h2>
        </section>
        <div class="sp-yt-list">${abs.map(renderYtCardHTML).join('')}</div>
      ` : ''}
    `;
  }

  function renderYtNotesList(itemId) {
    const listEl = $('#sp-yt-notes-list');
    if (!listEl) return;
    const fb = getYtFeedback(itemId);
    const notes = Array.isArray(fb.notes) ? fb.notes : [];
    if (!notes.length) {
      listEl.innerHTML = `<div style="font-size:0.8rem;color:var(--sp-sub);">Noch keine Notizen vorhanden.</div>`;
      return;
    }
    listEl.innerHTML = notes.map((n) => {
      const label = n.status === 'broken' ? '✕ Geht nicht' : n.status === 'ok' ? '✓ Funktioniert' : '💬 Notiz';
      let dateStr = '';
      try { dateStr = new Date(n.createdAt).toLocaleDateString('de-DE'); } catch (_) {}
      return `<div class="sp-yt-note-entry">
        <div class="sp-yt-note-entry-meta">${label}${dateStr ? ` • ${esc(dateStr)}` : ''}</div>
        <div>${esc(n.text)}</div>
      </div>`;
    }).join('');
  }

  function openYtNoteModal(item) {
    if (!item) return;
    ytModalItem = item;
    ytModalStatus = 'note';
    $('#sp-yt-note-title').textContent = item.title;
    $('#sp-yt-note-sub').textContent = item.channel ? `YouTube • ${item.channel}` : 'YouTube • Status & Notizen';
    $('#sp-yt-note-input').value = '';
    document.querySelectorAll('[data-yt-modal-status]').forEach((b) => {
      b.classList.toggle('active', b.dataset.ytModalStatus === 'note');
    });
    renderYtNotesList(item.id);
    openModal('sp-yt-note-modal');
  }

  function bindDdfYoutubeEvents(container) {
    if (!container) return;
    container.querySelectorAll('[data-yt-vote]').forEach((btn) => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const item = findYtItemById(btn.dataset.ytId);
        if (item) submitYtFeedback(item, btn.dataset.ytVote, '');
      };
    });
    container.querySelectorAll('[data-yt-open-note]').forEach((btn) => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const item = findYtItemById(btn.dataset.ytOpenNote);
        if (item) openYtNoteModal(item);
      };
    });
  }

  function bindSeriesTrackEvents(container, showId, list) {
    if (!container) return;
    if (showId === 'ddf') {
      container.querySelectorAll('[data-ddf-idx]').forEach((row) => {
        row.onclick = () => {
          const ep = list[Number(row.dataset.ddfIdx)];
          if (!ep) return;
          if (ddfCat === 'dr3i' && ep.tracks?.length) openPartsModal(ep);
          else playFromList(list, Number(row.dataset.ddfIdx));
        };
      });
      if (ddfCat !== 'dr3i') {
        bindRowDownloadHandlers(container, list);
        bindRowMoreHandlers(container, list, showId);
      }
      observeDdfCovers(container);
    } else {
      container.querySelectorAll('[data-play-idx]').forEach((row) => {
        row.onclick = () => playFromList(list, Number(row.dataset.playIdx));
      });
      bindRowDownloadHandlers(container, list);
      bindRowMoreHandlers(container, list, showId);
    }
  }

  function renderHeroHTML(show, statsLine, heroCover, showDdfTabs = false) {
    const followKey = `archiv_follow_${show.id}`;
    const isFollowing = localStorage.getItem(followKey) === '1';
    const sameShowPlaying = currentTrack && currentTrack.showId === show.id && isPlaying;
    const tabsHTML = showDdfTabs ? `
      <div class="sp-artist-tabs" role="tablist">
        <button type="button" class="sp-artist-tab ${ddfCat === 'serie' ? 'active' : ''}" data-ddf-cat="serie" role="tab">Die drei ???</button>
        <button type="button" class="sp-artist-tab ${ddfCat === 'dr3i' ? 'active' : ''}" data-ddf-cat="dr3i" role="tab">DiE DR3i</button>
        <button type="button" class="sp-artist-tab ${ddfCat === 'youtube' ? 'active' : ''}" data-ddf-cat="youtube" role="tab">YouTube</button>
      </div>
    ` : '';
    return `
      <header class="sp-artist-hero">
        <div class="sp-artist-hero-bg" style="background-image:url('${esc(heroCover)}')"></div>
        <div class="sp-artist-hero-top">
          <button type="button" class="sp-hero-circle-btn" id="sp-series-back" aria-label="Zurück">${ICONS.back}</button>
          <button type="button" class="sp-hero-circle-btn" id="sp-series-more" aria-label="Optionen">${ICONS.more}</button>
        </div>
        <div class="sp-artist-hero-bottom">
          <h1 class="sp-artist-hero-name">${esc(show.title)}</h1>
        </div>
      </header>
      <div class="sp-artist-strip">
        <div class="sp-artist-stats num">${esc(statsLine)}</div>
        <div class="sp-action-row">
          <div class="sp-action-left">
            <button type="button" id="sp-series-follow" class="sp-follow-pill ${isFollowing ? 'active' : ''}">${isFollowing ? 'Gefolgt' : 'Folgen'}</button>
          </div>
          <div class="sp-action-right">
            ${show.status !== 'coming_soon' ? `<button type="button" id="sp-series-fab" class="sp-play-fab" aria-label="Abspielen">${sameShowPlaying ? (isBuffering ? ICONS.btnSpinnerDark : ICONS.pauseLg) : ICONS.playLg}</button>` : ''}
          </div>
        </div>
      </div>
      ${tabsHTML}
    `;
  }

  function renderSeriesView(showId, bandId = null) {
    resetCoverLoader();
    activeShowId = showId;
    activeBandId = bandId;
    const root = $('#view-series');
    const show = shows.find((s) => s.id === showId) || { id: showId, title: showId.toUpperCase(), cover: `${showId}/cover.jpg`, badge: '' };
    const tint = SHOW_TINTS[showId] || '#1b2833';

    // Multi-book ALBUM VIEW (Gregs Tagebuch / Harry Potter / TKKG)
    if ((showId === 'greg' || showId === 'hp' || showId === 'tkkg') && bandId !== null) {
      const books = showData[showId] || [];
      const book = books.find((b) => b.id === Number(bandId)) || books[0];
      if (!book) {
        root.innerHTML = `<div style="padding:48px 20px;text-align:center;color:var(--sp-sub);">Lade Daten…</div>`;
        return;
      }
      const tracks = book.chapters || [];
      const q = seriesSearch.trim().toLowerCase();
      const filtered = q ? tracks.filter((t) => t.title.toLowerCase().includes(q)) : tracks;
      const urls = tracks.map((t) => t.url);
      const dlCount = window.ArchivOffline ? window.ArchivOffline.getDownloadedCount(urls) : 0;
      const allDl = tracks.length > 0 && dlCount === tracks.length;
      const isPlayingBook = currentTrack && currentTrack.showId === showId && currentTrack.bandId === book.id && isPlaying;
      const isTkkg = showId === 'tkkg';
      const topLabel = isTkkg
        ? (book.category === 'adventskalender' ? 'Adventskalender' : 'Folge')
        : `Band ${book.id}`;
      const metaLabel = isTkkg
        ? `Hörspiel${book.year ? ` • ${book.year}` : ''} • ${tracks.length === 1 ? '1 Datei' : `${tracks.length} Kapitel`}${book.duration ? ` • ${formatTime(book.duration)}` : ''}`
        : `Hörbuch${book.year ? ` • ${book.year}` : ''} • ${tracks.length} Kapitel`;
      const descHTML = book.description ? `
        <div class="sp-desc-card">
          <div id="sp-album-desc" class="sp-desc-text">${esc(book.description)}</div>
          <button type="button" id="sp-album-desc-toggle" class="sp-desc-toggle">Mehr anzeigen</button>
          ${book.publisher ? `<div style="margin-top:6px;font-size:0.76rem;color:var(--sp-dim);">${esc(book.publisher)}</div>` : ''}
        </div>
      ` : '';

      root.innerHTML = `
        <div style="--hero-tint:${tint}">
          <header class="sp-album-header">
            <div class="sp-hero-top">
              <button type="button" class="sp-circle-back" id="sp-album-back" aria-label="Zurück">${ICONS.back}</button>
              <span style="font-size:0.78rem;color:rgba(255,255,255,0.8);font-weight:600;">${esc(topLabel)}</span>
            </div>
            <div class="sp-album-cover-wrap">
              <img class="sp-album-cover-big" src="${esc(book.fullCover)}" alt="${esc(book.shortTitle || book.title)}" ${imgFallbackAttr(show.cover)} />
            </div>
            <h1 class="sp-album-title">${esc(book.shortTitle || book.title)}</h1>
            <a href="#show/${showId}" class="sp-album-artist-link">
              <img src="${esc(show.cover)}" alt="" />
              <span>${esc(show.title)}</span>
            </a>
            <div class="sp-album-meta num">${esc(metaLabel)}</div>
            <div class="sp-action-row">
              <div class="sp-action-left sp-album-actions-row">
                <button type="button" id="sp-band-dl-btn" class="sp-dl-btn ${allDl ? 'saved' : ''}" aria-label="${allDl ? 'Offline gespeichert' : 'Band herunterladen'}" title="${allDl ? 'Offline gespeichert (entfernen)' : 'Band herunterladen'}">
                  ${allDl ? ICONS.dlSaved : ICONS.dlDefault}
                </button>
                ${tracks.length ? `<button type="button" id="sp-band-export-btn" class="sp-export-pill" title="Als ZIP exportieren">${ICONS.exportFile}<span>ZIP</span></button>` : ''}
              </div>
              <div class="sp-action-right">
                <button type="button" id="sp-series-fab" class="sp-play-fab" aria-label="Abspielen">${isPlayingBook ? (isBuffering ? ICONS.btnSpinnerDark : ICONS.pauseLg) : ICONS.playLg}</button>
              </div>
            </div>
          </header>
          ${descHTML}
          <div class="sp-series-search-wrap">
            <input type="search" id="sp-series-search" class="sp-series-search" placeholder="Kapitel suchen…" value="${esc(seriesSearch)}" />
          </div>
          <div id="sp-series-tracks" style="padding:0 8px;">${buildBandTracksHTML(tracks, filtered)}</div>
        </div>
      `;

      $('#sp-album-back').onclick = () => { seriesSearch = ''; location.hash = `#show/${showId}`; };
      $('#sp-album-desc-toggle')?.addEventListener('click', (e) => {
        const dEl = $('#sp-album-desc');
        if (!dEl) return;
        const expanded = dEl.classList.toggle('expanded');
        e.currentTarget.textContent = expanded ? 'Weniger anzeigen' : 'Mehr anzeigen';
      });
      $('#sp-band-export-btn')?.addEventListener('click', () => {
        runExport(tracks.length === 1 ? 'mp3' : 'zip', tracks.length === 1 ? tracks[0] : book);
      });
      $('#sp-series-fab').onclick = () => {
        if (currentTrack && currentTrack.showId === showId && currentTrack.bandId === book.id) togglePlay();
        else if (tracks.length) playFromList(tracks, 0);
      };
      $('#sp-band-dl-btn').onclick = async (e) => {
        if (!window.ArchivOffline || !tracks.length) return;
        const btn = e.currentTarget;
        if (bandDownloadAbort) { bandDownloadAbort.abort(); bandDownloadAbort = null; renderSeriesView(showId, bandId); return; }
        if (allDl) {
          if (confirm('Offline-Kapitel dieses Bands entfernen?')) {
            await window.ArchivOffline.removeGroup(urls);
            renderSeriesView(showId, bandId);
            renderLibrary();
          }
          return;
        }
        bandDownloadAbort = new AbortController();
        btn.classList.add('loading');
        btn.innerHTML = `${ICONS.dlLoading}<span class="sp-dl-progress-txt">0/${tracks.length}</span>`;
        try {
          await window.ArchivOffline.downloadGroup(tracks, {
            signal: bandDownloadAbort.signal,
            onProgress: ({ done, total }) => {
              const txt = btn.querySelector('.sp-dl-progress-txt');
              if (txt) txt.textContent = `${done}/${total}`;
            }
          });
        } catch (_) {} finally {
          bandDownloadAbort = null;
          renderSeriesView(showId, bandId);
          renderLibrary();
        }
      };

      const tracksEl = $('#sp-series-tracks');
      bindSeriesTrackEvents(tracksEl, showId, tracks);
      $('#sp-series-search').oninput = (e) => {
        seriesSearch = e.target.value;
        const nq = seriesSearch.trim().toLowerCase();
        const nf = nq ? tracks.filter((t) => t.title.toLowerCase().includes(nq)) : tracks;
        tracksEl.innerHTML = buildBandTracksHTML(tracks, nf);
        bindSeriesTrackEvents(tracksEl, showId, tracks);
      };
      return;
    }

    // ARTIST VIEW (identical unified layout for ALL 6 shows)
    let bodyHTML = '';
    let statsLine = SHOW_SUBTITLES[showId] || show.badge || '';
    let defaultPlayAction = () => {};
    let trackListForBinding = [];

    if (showId === 'greg' || showId === 'hp') {
      const books = showData[showId] || [];
      const totalCh = books.reduce((s, b) => s + (b.chapters?.length || b.chapterCount || 0), 0);
      statsLine = `${books.length} Bände • ${totalCh} Kapitel`;
      defaultPlayAction = () => {
        if (books[0] && books[0].chapters.length) playFromList(books[0].chapters, 0);
      };
      bodyHTML = `
        <section class="sp-section" style="padding-top:8px;"><h2 class="sp-section-title">Bände</h2></section>
        <div class="sp-album-list">
          ${books.map((b) => {
            const urls = b.chapters.map((c) => c.url);
            const dlCount = window.ArchivOffline ? window.ArchivOffline.getDownloadedCount(urls) : 0;
            const allDl = b.chapters.length > 0 && dlCount === b.chapters.length;
            return `<a href="#show/${showId}/${b.id}" class="sp-album-row">
              <img src="${esc(b.fullCover)}" alt="${esc(b.shortTitle)}" loading="lazy" />
              <div class="sp-album-row-meta">
                <div class="sp-album-row-title">${esc(b.shortTitle || b.title)}</div>
                <div class="sp-album-row-sub num">
                  ${allDl ? `<span class="sp-dl-badge">${ICONS.dlSaved}</span>` : ''}
                  <span>Band ${b.id} • ${b.chapters.length} Kapitel</span>
                </div>
              </div>
              <span style="color:var(--sp-sub);">${ICONS.chev}</span>
            </a>`;
          }).join('')}
        </div>
      `;
    } else if (showId === 'kanguru') {
      const tracks = showData.kanguru || [];
      trackListForBinding = tracks;
      const totalSec = tracks.reduce((s, t) => s + (t.duration || 0), 0);
      statsLine = `${tracks.length} Hörbücher • ${Math.floor(totalSec / 3600)} Std. ${Math.round((totalSec % 3600) / 60)} Min.`;
      defaultPlayAction = () => { if (tracks.length) playFromList(tracks, 0); };
      bodyHTML = `
        <section class="sp-section" style="padding-top:8px;"><h2 class="sp-section-title">Popular</h2></section>
        <div id="sp-series-tracks" style="padding:0 8px;">
          ${tracks.map((t, i) => {
            const playing = currentTrack && currentTrack.url === t.url;
            return `<div class="sp-chapter-row ${playing ? 'playing' : ''}" data-play-idx="${i}" data-url="${esc(t.url)}" data-title="${esc(t.title)}" style="grid-template-columns:24px 48px 1fr auto auto;">
              <div class="sp-chapter-num num">${i + 1}</div>
              <img src="${esc(t.cover)}" alt="" style="width:48px;height:48px;border-radius:4px;object-fit:cover;background:#242424;" loading="lazy" ${imgFallbackAttr(show.cover)} />
              <div style="min-width:0;">
                <div class="sp-chapter-title">${esc(t.title)}</div>
                <div class="sp-chapter-sub num">${t.year ? t.year + ' • ' : ''}${esc(t.durationStr || '')}</div>
              </div>
              ${renderRowDlBtn(t)}
              ${renderRowMoreBtn(i)}
            </div>`;
          }).join('')}
        </div>
      `;
    } else if (showId === 'alf') {
      const tracks = showData.alf || [];
      trackListForBinding = tracks;
      const q = seriesSearch.trim().toLowerCase();
      const filtered = q ? tracks.filter((t) => t.title.toLowerCase().includes(q)) : tracks;
      statsLine = `${tracks.length} Folgen • Archive.org`;
      defaultPlayAction = () => { if (tracks.length) playFromList(tracks, 0); };
      bodyHTML = `
        <div class="sp-series-search-wrap">
          <input type="search" id="sp-series-search" class="sp-series-search" placeholder="Folge suchen…" value="${esc(seriesSearch)}" />
        </div>
        <div id="sp-series-tracks" style="padding:0 8px;">${buildAlfTracksHTML(tracks, filtered)}</div>
      `;
    } else if (showId === 'alster') {
      const tracks = showData.alster || [];
      trackListForBinding = tracks;
      const q = seriesSearch.trim().toLowerCase();
      const filtered = q ? tracks.filter((t) => t.title.toLowerCase().includes(q)) : tracks;
      statsLine = `${tracks.length} Fälle • alster-detektive.de`;
      defaultPlayAction = () => { if (tracks.length) playFromList(tracks, 0); };
      bodyHTML = `
        <div class="sp-series-search-wrap">
          <input type="search" id="sp-series-search" class="sp-series-search" placeholder="Fall suchen…" value="${esc(seriesSearch)}" />
        </div>
        <div id="sp-series-tracks" style="padding:0 8px;">${buildEpisodeTracksHTML(tracks, filtered, 'Die Alster-Detektive')}</div>
      `;
    } else if (showId === 'ddf') {
      if (ddfCat === 'youtube') {
        const yt = showData.ddfYoutube || { episodes: [], audiobooks: [] };
        statsLine = `${yt.episodes.length} Folgen • ${yt.audiobooks.length} Hörbücher • YouTube`;
        defaultPlayAction = () => {
          const first = yt.episodes[0] || yt.audiobooks[0];
          if (first && first.url) window.open(first.url, '_blank', 'noopener,noreferrer');
        };
        bodyHTML = `
          <div class="sp-series-search-wrap">
            <input type="search" id="sp-series-search" class="sp-series-search" placeholder="YouTube-Folge oder Hörbuch suchen…" value="${esc(seriesSearch)}" />
          </div>
          <div id="sp-series-tracks">${buildDdfYoutubeHTML(seriesSearch)}</div>
        `;
      } else {
        const list = ddfCat === 'dr3i' ? (showData.dr3i || []) : (showData.ddf || []);
        trackListForBinding = list;
        const q = seriesSearch.trim().toLowerCase();
        const filtered = q ? list.filter((ep) => ep.title.toLowerCase().includes(q)) : list;
        statsLine = ddfCat === 'dr3i' ? `DiE DR3i • ${list.length} Folgen` : `${list.length} Folgen • Archive.org`;
        defaultPlayAction = () => {
          if (!list.length) return;
          if (ddfCat === 'dr3i' && list[0].tracks?.length) playFromList(list[0].tracks, 0);
          else playFromList(list, 0);
        };
        bodyHTML = `
          <div class="sp-series-search-wrap">
            <input type="search" id="sp-series-search" class="sp-series-search" placeholder="Folge oder Nummer suchen…" value="${esc(seriesSearch)}" />
          </div>
          <div id="sp-series-tracks" style="padding:0 8px;">${buildDdfTracksHTML(list, filtered)}</div>
        `;
      }
    } else if (showId === 'tkkg') {
      const books = showData.tkkg || [];
      const totalCh = books.reduce((s, b) => s + (b.chapters?.length || b.chapterCount || 0), 0);
      statsLine = `${books.length} Folgen & Specials • ${totalCh} Kapitel`;
      defaultPlayAction = () => {
        const firstPlayable = books.find((b) => b.chapters && b.chapters.length);
        if (firstPlayable) playFromList(firstPlayable.chapters, 0);
      };
      bodyHTML = `
        <section class="sp-section" style="padding-top:8px;"><h2 class="sp-section-title">Folgen &amp; Adventskalender</h2></section>
        <div class="sp-album-list">
          ${books.map((b) => {
            const urls = (b.chapters || []).map((c) => c.url);
            const dlCount = window.ArchivOffline ? window.ArchivOffline.getDownloadedCount(urls) : 0;
            const allDl = b.chapters.length > 0 && dlCount === b.chapters.length;
            const catLabel = b.category === 'adventskalender' ? 'Adventskalender' : 'Hörspiel';
            const detailLabel = b.chapters.length === 0
              ? 'Wird noch indiziert'
              : b.chapters.length === 1
                ? (b.duration ? formatTime(b.duration) : '1 Datei')
                : `${b.chapters.length} Kapitel`;
            return `<a href="#show/tkkg/${b.id}" class="sp-album-row">
              <img src="${esc(b.fullCover)}" alt="${esc(b.shortTitle)}" loading="lazy" ${imgFallbackAttr(show.cover)} />
              <div class="sp-album-row-meta">
                <div class="sp-album-row-title">${esc(b.shortTitle || b.title)}</div>
                <div class="sp-album-row-sub num">
                  ${allDl ? `<span class="sp-dl-badge">${ICONS.dlSaved}</span>` : ''}
                  <span>${b.year ? b.year + ' • ' : ''}${esc(catLabel)} • ${esc(detailLabel)}</span>
                </div>
              </div>
              <span style="color:var(--sp-sub);">${ICONS.chev}</span>
            </a>`;
          }).join('')}
        </div>
      `;
    }

    root.innerHTML = `<div style="--hero-tint:${tint}">${renderHeroHTML(show, statsLine, show.cover, showId === 'ddf')}${bodyHTML}</div>`;

    $('#sp-series-back')?.addEventListener('click', () => { seriesSearch = ''; location.hash = '#home'; });
    $('#sp-series-more')?.addEventListener('click', () => {
      openActionSheet({
        cover: show.cover,
        fallbackCover: show.cover,
        title: show.title,
        sub: statsLine,
        description: SHOW_SUBTITLES[showId] || '',
        metaLine: show.badge || ''
      });
    });
    $('#sp-series-follow')?.addEventListener('click', () => {
      const k = `archiv_follow_${show.id}`;
      localStorage.setItem(k, localStorage.getItem(k) === '1' ? '0' : '1');
      renderSeriesView(showId, bandId);
    });
    $('#sp-series-fab')?.addEventListener('click', () => {
      if (currentTrack && currentTrack.showId === showId) togglePlay();
      else defaultPlayAction();
    });

    const tracksEl = $('#sp-series-tracks');
    const sInput = $('#sp-series-search');
    if (sInput && tracksEl) {
      sInput.oninput = (e) => {
        seriesSearch = e.target.value;
        const nq = seriesSearch.trim().toLowerCase();
        if (showId === 'alf') {
          const nf = nq ? trackListForBinding.filter((t) => t.title.toLowerCase().includes(nq)) : trackListForBinding;
          tracksEl.innerHTML = buildAlfTracksHTML(trackListForBinding, nf);
          bindSeriesTrackEvents(tracksEl, 'alf', trackListForBinding);
        } else if (showId === 'alster') {
          const nf = nq ? trackListForBinding.filter((t) => t.title.toLowerCase().includes(nq)) : trackListForBinding;
          tracksEl.innerHTML = buildEpisodeTracksHTML(trackListForBinding, nf, 'Die Alster-Detektive');
          bindSeriesTrackEvents(tracksEl, 'alster', trackListForBinding);
        } else if (showId === 'ddf') {
          if (ddfCat === 'youtube') {
            tracksEl.innerHTML = buildDdfYoutubeHTML(seriesSearch);
            bindDdfYoutubeEvents(tracksEl);
          } else {
            const nf = nq ? trackListForBinding.filter((ep) => ep.title.toLowerCase().includes(nq)) : trackListForBinding;
            tracksEl.innerHTML = buildDdfTracksHTML(trackListForBinding, nf);
            bindSeriesTrackEvents(tracksEl, 'ddf', trackListForBinding);
          }
        }
      };
    }

    if (showId === 'kanguru' || showId === 'alf' || showId === 'alster') {
      bindSeriesTrackEvents(tracksEl, showId, trackListForBinding);
    } else if (showId === 'ddf') {
      root.querySelectorAll('[data-ddf-cat]').forEach((btn) => {
        btn.onclick = () => { ddfCat = btn.dataset.ddfCat; seriesSearch = ''; renderSeriesView('ddf'); };
      });
      if (ddfCat === 'youtube') bindDdfYoutubeEvents(tracksEl);
      else bindSeriesTrackEvents(tracksEl, 'ddf', trackListForBinding);
    }
  }

  function openPartsModal(ep) {
    $('#sp-parts-title').textContent = ep.title;
    $('#sp-parts-sub').textContent = `${ep.tracks.length} Teile • DiE DR3i`;
    const body = $('#sp-parts-body');
    body.innerHTML = ep.tracks
      .map(
        (t, i) => `<div class="sp-chapter-row" data-part="${i}" style="grid-template-columns:28px 1fr;">
          <div class="sp-chapter-num num">${i + 1}</div>
          <div class="sp-chapter-title">${esc(t.shortTitle || t.title)}</div>
        </div>`
      )
      .join('');
    body.querySelectorAll('[data-part]').forEach((row) => {
      row.onclick = () => {
        closeModal('sp-parts-modal');
        playFromList(ep.tracks, Number(row.dataset.part));
      };
    });
    openModal('sp-parts-modal');
  }

  // SPA Hash Router (NEVER reloads page -> audio keeps playing!)
  function showView(viewId, tabHighlight = null) {
    document.querySelectorAll('.sp-view').forEach((v) => v.classList.toggle('active', v.id === viewId));
    document.querySelectorAll('.sp-tab').forEach((t) => t.classList.toggle('active', tabHighlight && t.dataset.tab === tabHighlight));
    window.scrollTo({ top: 0 });
  }

  function handleRoute() {
    const hash = (location.hash || '#home').replace(/^#/, '');
    if (hash.startsWith('show/')) {
      const parts = hash.split('/');
      const showId = parts[1];
      const bandId = parts[2] ? Number(parts[2]) : null;
      if (showId !== activeShowId || bandId !== activeBandId) {
        seriesSearch = '';
      }
      showView('view-series', null);
      renderSeriesView(showId, bandId);
      return;
    }
    resetCoverLoader();
    seriesSearch = '';
    activeShowId = null;
    activeBandId = null;
    if (hash === 'search') {
      activeTab = 'search';
      showView('view-search', 'search');
    } else if (hash === 'library') {
      activeTab = 'library';
      showView('view-library', 'library');
      renderLibrary();
    } else {
      activeTab = 'home';
      showView('view-home', 'home');
      renderHome();
    }
  }

  window.addEventListener('hashchange', handleRoute);

  function switchTab(tab) {
    location.hash = `#${tab}`;
  }

  function syncHomeChips() {
    document.querySelectorAll('[data-home-filter]').forEach((c) => c.classList.toggle('active', c.dataset.homeFilter === homeFilter));
  }

  function openDrawer() {
    $('#sp-drawer-backdrop').classList.add('open');
    $('#sp-drawer').classList.add('open');
  }

  function closeDrawer() {
    $('#sp-drawer-backdrop').classList.remove('open');
    $('#sp-drawer').classList.remove('open');
  }

  function openModal(id) { document.getElementById(id)?.classList.add('open'); }
  function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

  function openDownloadsModal() {
    const body = $('#sp-dl-modal-body');
    const info = $('#sp-dl-modal-info');
    const clearBtn = $('#sp-dl-clear-all');
    const all = window.ArchivOffline ? window.ArchivOffline.getAll() : [];
    const totalBytes = window.ArchivOffline ? window.ArchivOffline.getTotalSize() : 0;
    info.textContent = all.length ? `${all.length} Titel • ${window.ArchivOffline.formatBytes(totalBytes)} offline gespeichert` : 'Noch nichts heruntergeladen';
    clearBtn.style.display = all.length ? 'inline-flex' : 'none';

    if (!all.length) {
      body.innerHTML = `<p style="color:var(--sp-sub);font-size:0.9rem;line-height:1.5;">Tippe in einem Hörbuch oder im Player auf das runde Download-Symbol, um Kapitel offline zu speichern.</p>`;
    } else {
      body.innerHTML = all.slice(0, 60).map((item, i) => `<div class="sp-track-row" data-dl-idx="${i}">
        <img src="${esc(resolveCoverPath(item.cover, item.showId, 'root'))}" alt="" ${imgFallbackAttr(getShowFallbackCover(item.showId))} />
        <div class="sp-track-row-meta">
          <div class="sp-track-row-title">${esc(item.title)}</div>
          <div class="sp-track-row-sub">${esc(item.showName || '')} • ${window.ArchivOffline.formatBytes(item.size)}</div>
        </div>
        <button type="button" class="sp-icon-btn" data-dl-del="${i}" title="Löschen">✕</button>
      </div>`).join('');
      body.querySelectorAll('[data-dl-idx]').forEach((row) => {
        row.onclick = () => {
          const item = all[Number(row.dataset.dlIdx)];
          closeModal('sp-downloads-modal');
          playFromList([item], 0);
        };
      });
      body.querySelectorAll('[data-dl-del]').forEach((b) => {
        b.onclick = async (e) => {
          e.stopPropagation();
          await window.ArchivOffline.removeTrack(all[Number(b.dataset.dlDel)].url);
          openDownloadsModal();
          renderLibrary();
        };
      });
    }
    openModal('sp-downloads-modal');
  }

  // Bind UI controls
  document.querySelectorAll('.sp-tab').forEach((t) => { t.onclick = () => switchTab(t.dataset.tab); });
  document.querySelectorAll('[data-home-filter]').forEach((c) => {
    c.onclick = () => { homeFilter = c.dataset.homeFilter; syncHomeChips(); renderHome(); };
  });
  document.querySelectorAll('[data-lib-filter]').forEach((c) => {
    c.onclick = () => {
      libFilter = libFilter === c.dataset.libFilter ? 'all' : c.dataset.libFilter;
      document.querySelectorAll('[data-lib-filter]').forEach((x) => x.classList.toggle('active', x.dataset.libFilter === libFilter));
      renderLibrary();
    };
  });
  $('#sp-lib-sort-btn').onclick = () => {
    libSort = libSort === 'recents' ? 'alpha' : 'recents';
    localStorage.setItem('archiv_lib_sort', libSort);
    renderLibrary();
  };
  $('#sp-lib-view-btn').onclick = () => {
    libView = libView === 'list' ? 'grid' : 'list';
    localStorage.setItem('archiv_lib_view', libView);
    renderLibrary();
  };
  $('#sp-lib-search-btn').onclick = () => {
    switchTab('search');
    setTimeout(() => $('#sp-search-input')?.focus(), 80);
  };
  $('#sp-lib-dl-btn').onclick = openDownloadsModal;

  $('#sp-search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderSearchResults();
  });
  $('#sp-search-clear').onclick = () => {
    searchQuery = '';
    $('#sp-search-input').value = '';
    renderSearchResults();
    $('#sp-search-input').focus();
  };

  document.querySelectorAll('[data-open-drawer]').forEach((b) => (b.onclick = openDrawer));
  $('#sp-drawer-backdrop').onclick = closeDrawer;
  $('#sp-drawer-downloads').onclick = () => { closeDrawer(); openDownloadsModal(); };
  $('#sp-drawer-install').onclick = () => { closeDrawer(); openModal('sp-install-modal'); };
  $('#sp-drawer-updates').onclick = () => { closeDrawer(); openModal('sp-info-modal'); };
  $('#sp-drawer-history').onclick = () => { closeDrawer(); switchTab('home'); };
  $('#sp-search-install-btn').onclick = () => openModal('sp-install-modal');

  document.querySelectorAll('[data-close-modal]').forEach((b) => { b.onclick = () => closeModal(b.dataset.closeModal); });
  document.querySelectorAll('.sp-modal').forEach((m) => { m.onclick = (e) => { if (e.target === m) m.classList.remove('open'); }; });
  $('#sp-dl-clear-all').onclick = async () => {
    if (confirm('Alle Downloads löschen?')) {
      await window.ArchivOffline.clearAll();
      openDownloadsModal();
      renderLibrary();
    }
  };

  // New update modal key
  const INFO_KEY = 'archiv_info_update_v5_dismissed';
  try {
    if (localStorage.getItem(INFO_KEY) !== '1') openModal('sp-info-modal');
  } catch (_) {}
  $('#sp-info-ok').onclick = () => closeModal('sp-info-modal');
  $('#sp-info-dismiss').onclick = () => {
    try { localStorage.setItem(INFO_KEY, '1'); } catch (_) {}
    closeModal('sp-info-modal');
  };

  // Tappable toast opens live export details modal; cancel button aborts ZIP/MP3 export
  $('#sp-toast')?.addEventListener('click', () => {
    if (activeExport) {
      syncExportModalUI();
      openModal('sp-export-modal');
    }
  });
  $('#sp-export-cancel')?.addEventListener('click', () => {
    if (activeExport) {
      activeExport.abort.abort();
    } else {
      closeModal('sp-export-modal');
    }
  });

  const tabA = $('#sp-inst-tab-a');
  const tabI = $('#sp-inst-tab-i');
  const setInst = (ios) => {
    tabA.classList.toggle('active', !ios);
    tabI.classList.toggle('active', ios);
    $('#sp-inst-android').classList.toggle('hidden', ios);
    $('#sp-inst-ios').classList.toggle('hidden', !ios);
  };
  setInst(/iphone|ipad|ipod/i.test(navigator.userAgent));
  tabA.onclick = () => setInst(false);
  tabI.onclick = () => setInst(true);
  const syncNativeBtn = () => {
    const b = $('#sp-inst-native');
    if (b) b.classList.toggle('hidden', !(window.ArchivPWA && window.ArchivPWA.canPrompt() && !window.ArchivPWA.isStandalone()));
  };
  window.addEventListener('archiv_install_available', syncNativeBtn);
  $('#sp-inst-native').onclick = async () => {
    if (window.ArchivPWA && (await window.ArchivPWA.promptInstall())) closeModal('sp-install-modal');
  };

  // Mini player & Fullscreen Now Playing controls
  $('#sp-mini-open-np').onclick = () => $('#sp-np-overlay').classList.add('open');
  $('#sp-np-close').onclick = () => $('#sp-np-overlay').classList.remove('open');
  const togglePlay = () => {
    if (!currentTrack) return;
    if (activeAudio.paused) {
      shouldBePlaying = true;
      activeAudio.play().catch(() => {});
    } else {
      shouldBePlaying = false;
      isAdvancing = false;
      activeAudio.pause();
    }
  };
  $('#sp-mini-play-btn').onclick = (e) => { e.stopPropagation(); togglePlay(); };
  $('#sp-np-play-btn').onclick = togglePlay;
  $('#sp-np-prev').onclick = () => { if (currentIndex > 0) playFromList(currentPlaylist, currentIndex - 1); else seekSafe(0); };
  $('#sp-np-next').onclick = () => { if (currentIndex < currentPlaylist.length - 1) playFromList(currentPlaylist, currentIndex + 1); };
  $('#sp-np-back15').onclick = () => seekSafe(Math.max(0, activeAudio.currentTime - 15));
  $('#sp-np-fwd15').onclick = () => seekSafe(Math.min(activeAudio.duration || 0, activeAudio.currentTime + 15));
  $('#sp-mini-dl-btn').onclick = (e) => { e.stopPropagation(); toggleCurrentDownload(e.currentTarget); };
  $('#sp-np-dl-btn').onclick = (e) => toggleCurrentDownload(e.currentTarget);

  // Pointer scrubbing (touch & mouse drag)
  const scrubWrap = $('#sp-np-scrub-wrap');
  const getScrubPct = (clientX) => {
    const r = scrubWrap.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
  };
  const previewScrub = (pct) => {
    $('#sp-np-scrub-fill').style.width = `${pct * 100}%`;
    if (activeAudio.duration) $('#sp-np-cur').textContent = formatTime(pct * activeAudio.duration);
  };
  scrubWrap.addEventListener('pointerdown', (e) => {
    if (!activeAudio.duration) return;
    isScrubbing = true;
    try { scrubWrap.setPointerCapture(e.pointerId); } catch (_) {}
    previewScrub(getScrubPct(e.clientX));
  });
  scrubWrap.addEventListener('pointermove', (e) => {
    if (!isScrubbing) return;
    previewScrub(getScrubPct(e.clientX));
  });
  const finishScrub = (e) => {
    if (!isScrubbing) return;
    isScrubbing = false;
    try { scrubWrap.releasePointerCapture(e.pointerId); } catch (_) {}
    if (activeAudio.duration) seekSafe(getScrubPct(e.clientX) * activeAudio.duration);
  };
  scrubWrap.addEventListener('pointerup', finishScrub);
  scrubWrap.addEventListener('pointercancel', finishScrub);

  $('#sp-np-open-show').onclick = () => {
    $('#sp-np-overlay').classList.remove('open');
    if (currentTrack && currentTrack.showId) {
      location.hash = currentTrack.bandId ? `#show/${currentTrack.showId}/${currentTrack.bandId}` : `#show/${currentTrack.showId}`;
    }
  };
  $('#sp-offline-jump-dl')?.addEventListener('click', () => {
    libFilter = 'downloads';
    document.querySelectorAll('[data-lib-filter]').forEach((x) => x.classList.toggle('active', x.dataset.libFilter === libFilter));
    switchTab('library');
  });

  window.addEventListener('offline', () => { syncOfflineUI(); renderLibrary(); });
  window.addEventListener('online', () => { syncOfflineUI(); renderHome(); renderLibrary(); });

  // Global keyboard shortcuts (laptop / desktop)
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      const openModals = document.querySelectorAll('.sp-modal.open');
      if (openModals.length) {
        openModals.forEach((m) => m.classList.remove('open'));
        return;
      }
      if ($('#sp-drawer')?.classList.contains('open')) {
        closeDrawer();
        return;
      }
      if ($('#sp-np-overlay')?.classList.contains('open')) {
        $('#sp-np-overlay').classList.remove('open');
        return;
      }
    }

    if (isTyping) return;

    if (e.key === ' ' && currentTrack) {
      e.preventDefault();
      togglePlay();
    } else if ($('#sp-np-overlay')?.classList.contains('open') && currentTrack) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekSafe(Math.max(0, activeAudio.currentTime - 15));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekSafe(Math.min(activeAudio.duration || 0, activeAudio.currentTime + 15));
      }
    }
  });

  window.addEventListener('archiv_offline_updated', () => {
    renderLibrary();
    syncOfflineUI();
    syncPlayerUI();
    syncRowDownloadButtons();
  });

  document.querySelectorAll('[data-yt-modal-status]').forEach((b) => {
    b.onclick = () => {
      ytModalStatus = b.dataset.ytModalStatus || 'note';
      document.querySelectorAll('[data-yt-modal-status]').forEach((x) => {
        x.classList.toggle('active', x === b);
      });
    };
  });
  $('#sp-yt-note-submit')?.addEventListener('click', async () => {
    if (!ytModalItem) return;
    const note = ($('#sp-yt-note-input')?.value || '').trim();
    if (ytModalStatus === 'note' && !note) {
      showToast('Bitte gib eine Notiz ein');
      return;
    }
    const item = ytModalItem;
    const status = ytModalStatus;
    $('#sp-yt-note-input').value = '';
    await submitYtFeedback(item, status, note);
    renderYtNotesList(item.id);
    if (note || status !== 'note') closeModal('sp-yt-note-modal');
  });

  syncOfflineUI();
  loadAllData();
})();

/* api.js — klien REST untuk GAS: dedupe, batch otomatis, SWR (localStorage), epoch tulis, warmup. */
const API = (() => {
  const cfg = window.APP_CONFIG;
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  let token = LS.get('sj_token') || '';
  let userKey = LS.get('sj_uk') || 'anon';
  let epoch = 0;
  const mem = new Map();            // key -> {t, epoch, data}
  const inflight = new Map();       // key -> Promise
  let queue = [], timer = null;
  const listeners = { auth: [] };

  function key(action, data) { return action + '|' + JSON.stringify(data || {}); }
  function lsKey(k) { return 'sj_c_' + userKey + '_' + k.length + '_' + hash(k); }
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  /* Bedakan "internet mati" dari "server Apps Script menolak/galat" (mode no-cors tetap berhasil bila server terjangkau). */
  async function diagnosaJaringan() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'Perangkat ini sedang tidak terhubung ke internet.';
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
      await fetch(cfg.GAS_URL + (cfg.GAS_URL.indexOf('?') < 0 ? '?ping=1' : '&ping=1'), { mode: 'no-cors', signal: c.signal });
      clearTimeout(t);
      return 'Server terjangkau tetapi tidak memberi jawaban yang benar (bukan masalah internet Anda). Admin: pastikan deployment Apps Script sudah diperbarui ke "Versi baru", akses "Siapa saja", dan semua berkas .gs terpasang lengkap. Uji dengan membuka alamat /exec?ping di browser.';
    } catch (e) { return 'Tidak ada koneksi ke server. Periksa internet Anda.'; }
  }
  async function raw(action, data) {
    if (!cfg.GAS_URL) throw mkErr('GAS_URL belum diisi di js/config.js', 'CONFIG');
    let res;
    try {
      res = await fetch(cfg.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data: data || {}, token }) });
    } catch (e) { throw mkErr(await diagnosaJaringan(), 'NET'); }
    let j; try { j = await res.json(); } catch (e) { throw mkErr('Respons server tidak valid.', 'BAD'); }
    return j;
  }
  function mkErr(msg, code) { const e = new Error(msg); e.code = code; return e; }
  function unwrap(j) {
    if (j && j.success) return j.data;
    const e = mkErr((j && j.message) || 'Terjadi kesalahan.', (j && j.code) || 'ERR');
    if (e.code === 'AUTH') listeners.auth.forEach(f => f());
    throw e;
  }

  /* batch otomatis: semua baca dalam jendela 12ms digabung jadi satu permintaan */
  function enqueue(action, data) {
    return new Promise((resolve, reject) => {
      queue.push({ action, data, resolve, reject });
      if (!timer) timer = setTimeout(flush, 12);
    });
  }
  async function flush() {
    const q = queue; queue = []; timer = null;
    if (q.length === 1 || !token) {
      q.forEach(it => raw(it.action, it.data).then(j => it.resolve(j), e => it.reject(e)));
      return;
    }
    for (let i = 0; i < q.length; i += 10) {
      const part = q.slice(i, i + 10);
      try {
        const j = await raw('batch', { calls: part.map(p => ({ action: p.action, data: p.data })) });
        if (!j.success) throw mkErr(j.message, j.code);
        part.forEach((p, n) => p.resolve(j.data[n] || { success: false, message: 'Kosong' }));
      } catch (e) { part.forEach(p => p.reject(e)); }
    }
  }

  /** Baca (GET semantik): dedupe + cache memori singkat. opsi: {ttl detik (default 15), fresh} */
  function get(action, data, opsi) {
    opsi = opsi || {};
    const k = key(action, data), ttl = (opsi.ttl == null ? 15 : opsi.ttl) * 1000;
    const hit = mem.get(k);
    if (!opsi.fresh && hit && hit.epoch === epoch && Date.now() - hit.t < ttl) return Promise.resolve(hit.data);
    const ik = k + '#' + epoch;
    if (inflight.has(ik)) return inflight.get(ik);
    const p = enqueue(action, data).then(unwrap).then(d => {
      mem.set(k, { t: Date.now(), epoch, data: d });
      if (opsi.persist !== false) { try { const s = JSON.stringify(d); if (s.length < 250000) LS.set(lsKey(k), s); } catch (e) { } }
      return d;
    }).finally(() => inflight.delete(ik));
    inflight.set(ik, p);
    return p;
  }

  /** SWR: panggil cb(data, dariCache) segera dari cache (jika ada), lalu lagi dengan data segar. */
  function swr(action, data, cb, opsi) {
    const k = key(action, data);
    let had = false;
    const m = mem.get(k);
    if (m) { had = true; cb(m.data, true); }
    else { const s = LS.get(lsKey(k)); if (s) { try { cb(JSON.parse(s), true); had = true; } catch (e) { } } }
    return get(action, data, Object.assign({ fresh: true }, opsi)).then(d => { cb(d, false); return d; }).catch(e => { if (!had) throw e; return null; });
  }

  /** Tulis (POST mutasi): tidak di-cache, menaikkan epoch sehingga bacaan berikutnya segar. */
  async function write(action, data) {
    const j = await raw(action, data);
    epoch++; mem.clear();
    return unwrap(j);
  }
  /** Panggilan sekali (login dsb.) tanpa batch/cache. */
  async function call(action, data) { return unwrap(await raw(action, data)); }

  function setSession(t, uk) { token = t || ''; userKey = uk || 'anon'; if (t) { LS.set('sj_token', t); LS.set('sj_uk', userKey); } else { LS.del('sj_token'); LS.del('sj_uk'); } epoch++; mem.clear(); }
  function clearCache() { try { Object.keys(localStorage).filter(k => k.indexOf('sj_c_') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { } mem.clear(); epoch++; }

  /* pemanasan server agar eksekusi pertama tidak lambat */
  function warm() { if (!cfg.GAS_URL) return; try { fetch(cfg.GAS_URL + '?w=' + Math.floor(Date.now() / 240000), { mode: 'no-cors' }).catch(() => { }); } catch (e) { } }
  warm();
  setInterval(() => { if (!document.hidden) warm(); }, 4 * 60 * 1000);

  /** Konfigurasi publik (tanpa token), dicache 5 menit di localStorage. */
  async function publicConfig() {
    const k = 'sj_pubcfg', s = LS.get(k);
    if (s) { try { const o = JSON.parse(s); if (Date.now() - o.t < 300000) return o.d; } catch (e) { } }
    const d = await call('auth.config', {}); LS.set(k, JSON.stringify({ t: Date.now(), d })); return d;
  }
  /** Amplop mentah {success,data,message} tanpa melempar error (untuk komponen yang mengelola pesannya sendiri). */
  async function envelope(action, data) { try { const j = await raw(action, data); epoch++; mem.clear(); if (j && !j.success && j.code === 'AUTH') listeners.auth.forEach(f => f()); return j; } catch (e) { return { success: false, message: e.message, code: e.code }; } }
  return { get, swr, write, call, envelope, setSession, clearCache, publicConfig, hasToken: () => !!token, onAuthError: f => listeners.auth.push(f), LS };
})();

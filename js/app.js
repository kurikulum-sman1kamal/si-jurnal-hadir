/* app.js — login (Google Identity Services), shell responsif, router hash. */
const App = (() => {
  const $app = document.getElementById('app'), cfg = window.APP_CONFIG;
  let me = null, current = null, dispose = null, pub = {};
  const ROLE_NAMA = { SISWA: 'Siswa', GURU: 'Guru Mapel', WALI: 'Wali Kelas', BK: 'Guru BK', WAKA: 'Waka Kurikulum', KEPSEK: 'Kepala Sekolah', ADMIN: 'Administrator' };

  function parseHash() { const h = location.hash.replace(/^#\/?/, ''), [p, q] = h.split('?'); const params = {}; (q || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); }); return { id: p || '', params }; }
  const go = (id, params) => { const q = params ? '?' + Object.keys(params).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&') : ''; location.hash = '#/' + id + q; };
  const pagesOf = () => Pages.reg[me.role] || [];

  /* ---------- LOGIN ---------- */
  async function showLogin(pesan) {
    $app.innerHTML = `<div class="login"><div class="box"><img src="assets/logo.png" alt="Logo"><h1>SiJurnal-Hadir</h1><p class="muted">${UI.esc(cfg.SEKOLAH)}<br>Sistem Absensi Terpadu & Jurnal Mengajar</p>
      <div id="gbtn" style="display:flex;justify-content:center;margin:20px 0 8px;min-height:44px"></div>
      <div id="lmsg" class="small" style="color:var(--bad);min-height:18px">${UI.esc(pesan || '')}</div>
      <a href="#/darurat" class="small muted" id="lDar">Akses darurat administrator</a></div></div>`;
    if (!cfg.GAS_URL) { document.getElementById('lmsg').textContent = 'Aplikasi belum dihubungkan ke server (isi GAS_URL di js/config.js).'; return; }
    try { pub = await API.publicConfig(); } catch (e) { document.getElementById('lmsg').textContent = e.message; return; }
    if (!pub.googleClientId) { document.getElementById('gbtn').innerHTML = '<span class="muted small">Login Google belum disiapkan. Gunakan akses darurat admin lalu isi Client ID di Pengaturan.</span>'; return; }
    try { await UI.loadScript('https://accounts.google.com/gsi/client'); } catch (e) { document.getElementById('lmsg').textContent = e.message; return; }
    google.accounts.id.initialize({ client_id: pub.googleClientId, callback: async r => { const m = document.getElementById('lmsg'); m.style.color = 'var(--muted)'; m.textContent = 'Memverifikasi akun…'; try { const d = await API.call('auth.google', { idToken: r.credential }); masuk(d); } catch (e) { m.style.color = 'var(--bad)'; m.textContent = e.message; } }, auto_select: false });
    google.accounts.id.renderButton(document.getElementById('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', width: 300, locale: 'id' });
  }
  function showDarurat() {
    $app.innerHTML = `<div class="login"><div class="box"><img src="assets/logo.png" alt=""><h2>Akses Darurat Admin</h2><p class="muted small">Hanya jika login Google belum bisa dipakai. Sandi tercetak sekali di log Apps Script saat setup.</p>
      <form id="fd" style="text-align:left;margin-top:12px">${UI.field({ label: 'Sandi darurat', name: 'sandi', type: 'password', required: true })}<button class="btn pri block" type="submit">Masuk</button></form><div id="lmsg" class="small" style="color:var(--bad);margin-top:8px"></div><p><a href="#/" class="small">← Kembali</a></p></div></div>`;
    document.getElementById('fd').onsubmit = async e => { e.preventDefault(); const b = e.target.querySelector('button'); const d = await UI.busy(b, API.call('auth.darurat', { sandi: e.target.sandi.value })); if (d) masuk(d); };
  }
  function masuk(d) { API.clearCache(); API.setSession(d.token, d.me.email); me = d.me; location.hash = '#/beranda'; shell(); }
  function keluar() { try { API.call('auth.keluar', {}); } catch (e) { } API.setSession(''); API.clearCache(); me = null; location.hash = '#/'; showLogin(); }
  API.onAuthError(() => { if (me) { me = null; API.setSession(''); showLogin('Sesi berakhir. Silakan masuk lagi.'); } });

  /* ---------- SHELL ---------- */
  function shell() {
    const list = pagesOf(), brand = `<img src="assets/logo.png" alt=""><div><b>SiJurnal-Hadir</b><span>${UI.esc(cfg.SEKOLAH)}</span></div>`;
    const side = list.filter(p => !p.sembunyi).map(p => `<a data-p="${p.id}">${UI.ic(p.icon || 'circle')}<span>${UI.esc(p.title)}</span></a>`).join('');
    const bottom = list.filter(p => p.bottom).slice(0, 4);
    const bn = bottom.map(p => `<a data-p="${p.id}">${UI.ic(p.icon)}<span>${UI.esc(p.short || p.title)}</span></a>`).join('') + `<a id="bnMore">${UI.ic('menu')}<span>Menu</span></a>`;
    const rolesSel = me.roles.length > 1 ? `<select id="roleSel">${me.roles.map(r => `<option value="${r}"${r === me.role ? ' selected' : ''}>${ROLE_NAMA[r] || r}</option>`).join('')}</select>` : '';
    $app.innerHTML = `<aside class="sidebar"><div class="sb-brand">${brand}</div><nav class="sb-nav">${side}</nav><div class="sb-foot"><b>${UI.esc(me.nama)}</b><div style="opacity:.8">${ROLE_NAMA[me.role] || me.role}</div>${rolesSel}<a id="lOut" style="cursor:pointer;display:flex;gap:6px;align-items:center;margin-top:6px">${UI.ic('logout', 'ic-sm')} Keluar</a></div></aside>
      <main class="content"><header class="m-head"><button id="mBack" class="hide" aria-label="Kembali">${UI.ic('arrow_back')}</button><h2 id="mTitle"></h2>${rolesSel ? `<button id="mRole" aria-label="Ganti peran">${UI.ic('swap_horiz')}</button>` : ''}<button id="mOut" aria-label="Keluar">${UI.ic('logout')}</button></header>
      <div class="d-top"><h1 id="dTitle"></h1><div class="row small muted">${UI.esc(UI.tgl(UI.today(), 'hari'))}</div></div><div class="page" id="page"></div></main><nav class="bottom-nav">${bn}</nav>`;
    $app.addEventListener('click', onNav);
    document.getElementById('lOut').onclick = keluar; document.getElementById('mOut').onclick = keluar;
    document.getElementById('mBack').onclick = () => history.back();
    const rs = document.getElementById('roleSel'); if (rs) rs.onchange = () => gantiRole(rs.value);
    const mr = document.getElementById('mRole'); if (mr) mr.onclick = () => { const m = UI.modal({ judul: 'Ganti peran', isi: me.roles.map(r => `<button class="btn block mb8 ${r === me.role ? 'pri' : ''}" data-r="${r}">${ROLE_NAMA[r] || r}</button>`).join('') }); UI.on(m.body, 'click', '[data-r]', b => { m.tutup(); gantiRole(b.dataset.r); }); };
    document.getElementById('bnMore').onclick = menuSheet;
    route();
  }
  function onNav(e) { const a = e.target.closest('[data-p]'); if (a) { go(a.dataset.p); return; } const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); }
  function menuSheet() { const m = UI.modal({ judul: 'Menu', isi: `<div class="list">${pagesOf().filter(p => !p.sembunyi).map(p => `<div class="li click" data-p="${p.id}">${UI.ic(p.icon)}<b class="grow">${UI.esc(p.title)}</b>${UI.ic('chevron_right')}</div>`).join('')}</div>` }); m.body.addEventListener('click', e => { const a = e.target.closest('[data-p]'); if (a) go(a.dataset.p); setTimeout(m.tutup, 0); }); }
  async function gantiRole(r) { try { const d = await API.call('auth.role', { role: r }); API.setSession(d.token, d.me.email); me = d.me; location.hash = '#/beranda'; shell(); } catch (e) { UI.toast(e.message, 'err'); } }

  function route() {
    if (!me) return;
    const { id, params } = parseHash(), list = pagesOf();
    const p = list.find(x => x.id === (id || 'beranda')) || list.find(x => x.id === 'beranda') || list[0];
    if (!p) { document.getElementById('page').innerHTML = UI.empty('construction', 'Halaman belum tersedia', 'Peran ini belum memiliki menu.'); return; }
    if (typeof dispose === 'function') { try { dispose(); } catch (e) { } } dispose = null;
    current = p;
    document.querySelectorAll('[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p === p.id));
    document.getElementById('mTitle').textContent = p.title; document.getElementById('dTitle').textContent = p.title;
    const head = document.querySelector('.m-head'); head.style.display = p.hero ? 'none' : '';
    document.getElementById('mBack').classList.toggle('hide', !!p.bottom || p.id === 'beranda');
    const el = document.getElementById('page'); el.innerHTML = ''; window.scrollTo(0, 0);
    try { const r = p.render(el, params, { me, go, refresh: route }); if (r && r.then) r.then(f => { dispose = typeof f === 'function' ? f : null; }).catch(err => el.innerHTML = UI.empty('error', 'Gagal memuat', err.message)); else dispose = r; }
    catch (err) { el.innerHTML = UI.empty('error', 'Gagal memuat halaman', err.message); console.error(err); }
  }
  window.addEventListener('hashchange', () => { const h = location.hash; if (h === '#/darurat') return showDarurat(); if (me) route(); else if (h !== '#/darurat') showLogin(); });

  async function start() {
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(() => { });
    if (location.hash === '#/darurat') return showDarurat();
    if (API.hasToken() && cfg.GAS_URL) {
      try { me = await API.get('auth.me', {}, { ttl: 0, persist: false }); shell(); return; } catch (e) { API.setSession(''); }
    }
    showLogin();
  }
  start();
  return { get me() { return me; }, go, keluar, ROLE_NAMA };
})();

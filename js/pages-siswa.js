/* pages-siswa.js — Portal Siswa: beranda, scan QR, izin, riwayat, perangkat, nilai, jadwal, profil. */
(() => {
  const { esc, ic, badge } = UI;
  if (!document.getElementById('sw-css')) {
    const s = document.createElement('style'); s.id = 'sw-css';
    s.textContent = `.sw-cam{position:relative;background:#0f172a;border-radius:16px;overflow:hidden;aspect-ratio:1/1;max-width:420px;margin:0 auto}
.sw-cam video{width:100%;height:100%;object-fit:cover}
.sw-frame{position:absolute;inset:18%;border:3px solid #fff;border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}
.sw-frame:after{content:'';position:absolute;left:6%;right:6%;top:50%;height:2px;background:#4C9A1F;animation:swl 1.6s infinite alternate}
@keyframes swl{from{top:12%}to{top:88%}}
.sw-pill{display:flex;gap:8px;align-items:center;padding:10px 14px;border-radius:12px;font-weight:600;font-size:13px}
.sw-clock{font-family:var(--fh);font-size:34px;font-weight:800;text-align:center}
.sw-res{text-align:center;padding:22px 16px;border-radius:16px}
.sw-res .material-symbols-outlined{font-size:56px}
.sw-day{border-left:4px solid var(--primary);padding:8px 12px;background:#fff;border-radius:10px;border:1px solid var(--border);border-left:4px solid var(--primary)}
.sw-cal{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid var(--border)}
.sw-cal:first-child{border-top:0}`;
    document.head.appendChild(s);
  }
  const first = n => String(n || '').split(' ')[0];
  const devId = () => {
    // ID perangkat disimpan di 2 tempat (localStorage + cookie 2 tahun) agar tidak hilang saat salah satunya dibersihkan.
    const ck = () => { const m = document.cookie.match(/(?:^|; )sj_dev=([^;]+)/); return m ? decodeURIComponent(m[1]) : null; };
    let d = API.LS.get('sj_dev') || ck();
    if (!d) d = 'DV-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
    if (API.LS.get('sj_dev') !== d) API.LS.set('sj_dev', d);
    if (ck() !== d) { try { document.cookie = 'sj_dev=' + encodeURIComponent(d) + ';max-age=63072000;path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : ''); } catch (e) { } }
    return d;
  };
  function devName() {
    const u = navigator.userAgent; let os = /Android ([\d.]+)/.exec(u); os = os ? 'Android ' + os[1] : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'macOS' : 'Perangkat';
    const br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'Browser';
    const m = /;\s*([^;)]+)\s+Build/.exec(u); return (m ? m[1].trim() + ' · ' : '') + os + ' · ' + br;
  }
  const TONE = { Hadir: 'ok', Terlambat: 'warn', Izin: 'info', Sakit: 'info', Alpa: 'bad' };
  const stBadge = s => s ? badge(s, TONE[s]) : badge('Belum scan', 'mut');
  const skelPage = () => UI.skel(1, true) + UI.skel(3);

  /* ---------------- BERANDA ---------------- */
  function beranda(el, params, ctx) {
    el.innerHTML = skelPage();
    let timer;
    const draw = d => {
      const p = d.profil, st = d.statistik, h = d.hariIni, jd = d.jadwal;
      const tone = h.status === 'Hadir' ? 'ok' : h.status === 'Terlambat' ? 'warn' : h.status ? 'info' : 'warn';
      el.innerHTML = `${UI.hero('Halo, ' + first(p.nama) + '! 👋', 'TA ' + d.ta.tahun + ' · Semester ' + d.ta.semester)}
      <div class="pcard">${UI.avatar(p.nama, p.foto)}<div class="grow"><b>${esc(p.nama)}</b><div class="small muted">${esc(p.kelas)} · NISN ${esc(p.nisn)}</div>${p.wali ? `<div class="small muted">Wali kelas: ${esc(p.wali)}</div>` : ''}</div></div>
      ${d.notif.length ? `<div class="list mb16">${d.notif.map(n => `<div class="li click" data-go="${n.ke}"><span class="badge b-${n.tone}">${ic(n.ikon, 'ic-sm')}</span><span class="grow">${esc(n.teks)}</span>${ic('chevron_right')}</div>`).join('')}</div>` : ''}
      <div class="row between mb8"><h3>Ringkasan Bulan Ini</h3><span class="small muted">${UI.BLN[Number(d.bulan.slice(5)) - 1]} ${d.bulan.slice(0, 4)}</span></div>
      <div class="stats mb16">${UI.stat(st.hadirTotal + '/' + st.hariEfektif, 'Hadir (' + st.persen + '%)', 'mint')}${UI.stat(st.terlambat + 'x', 'Terlambat', 'peach')}${UI.stat(st.alpa + 'x', 'Alpa', 'rose')}</div>
      <h3 class="mb8">Layanan Siswa</h3>
      <div class="tiles mb16">${UI.tile('qr_code_scanner', 'Scan Absen', 'mint', 'scan')}${UI.tile('edit_calendar', 'Ajukan Izin', 'sky', 'izin')}${UI.tile('fact_check', 'Riwayat Kehadiran', 'peach', 'riwayat')}${UI.tile('menu_book', 'Jadwal & Nilai', 'lav', 'nilai')}</div>
      <div class="row between mb8"><h3>Agenda KBM Hari Ini</h3><a class="small" data-go="jadwal" style="cursor:pointer">Lihat Semua</a></div>
      <div class="list mb16">${jd.items.length ? jd.items.map(i => { const aktif = jd.berikut && jd.berikut.jam === i.jam; return `<div class="li" ${aktif ? 'style="border-color:var(--primary);background:var(--tint)"' : ''}>${ic(aktif ? 'play_circle' : 'schedule')}<div class="grow"><b>Jam ${esc(i.jam)} (${esc(UI.jam(i.mulai))} - ${esc(UI.jam(i.selesai))})</b><div class="small">${esc(i.mapel)}</div><div class="small muted">${esc(i.guru)}${i.ruang ? ' · ' + esc(i.ruang) : ''}</div></div>${aktif ? badge('Berikutnya', 'ok') : ''}</div>`; }).join('') : UI.empty('event_busy', 'Tidak ada jadwal', h.efektif ? 'Belum ada jadwal untuk hari ini.' : 'Hari ini bukan hari efektif.')}</div>
      <div class="infobar"><div class="grow"><div class="small" style="opacity:.8">Masuk</div><b style="font-size:18px">${h.waktu ? esc(UI.jam(h.waktu)) : '--:--'}</b> <span class="small">WIB</span></div><div style="text-align:right"><div class="small" style="opacity:.8">Status Kehadiran</div><span class="badge b-${tone}">${esc(h.status || (h.efektif ? 'Belum scan' : 'Libur'))}</span></div></div>
      ${h.bisaScan ? `<button class="fab" data-go="scan" aria-label="Scan absen">${ic('qr_code_scanner', 'ic-lg')}</button>` : ''}`;
    };
    API.swr('siswa.beranda', {}, d => draw(d)).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
    timer = setInterval(() => { if (!document.hidden) API.swr('siswa.beranda', {}, (d, c) => { if (!c) draw(d); }); }, 60000);
    return () => clearInterval(timer);
  }

  /* ---------------- SCAN ---------------- */
  async function scan(el, params, ctx) {
    el.innerHTML = UI.skel(1, true) + UI.skel(2);
    let stream = null, raf = 0, aktif = true, busy = false, geo = null, watch = null, facing = 'environment', clock = null;
    let petunjuk = 0; const cleanup = () => { aktif = false; clearTimeout(petunjuk); cancelAnimationFrame(raf); clearInterval(clock); if (stream) stream.getTracks().forEach(t => t.stop()); if (watch != null) navigator.geolocation.clearWatch(watch); };
    let st; try { st = await API.get('absen.status', {}, { ttl: 0, persist: false }); } catch (e) { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); return; }
    const hasil = (ok, judul, teks, d) => { el.querySelector('#swCam').classList.add('hide'); const r = el.querySelector('#swRes'); r.classList.remove('hide'); r.className = 'sw-res t-' + (ok ? 'mint' : 'rose'); r.innerHTML = `${ic(ok ? 'check_circle' : 'error', 'ic-fill')}<h2>${esc(judul)}</h2><p>${esc(teks)}</p>${ok && d ? `<div class="kv" style="text-align:left;max-width:320px;margin:12px auto"><dt>Nama</dt><dd>${esc(d.nama)}</dd><dt>Kelas</dt><dd>${esc(d.kelas)}</dd><dt>Waktu</dt><dd>${esc(UI.jam(d.waktu))} WIB</dd><dt>Status</dt><dd>${esc(d.status)}</dd>${d.jarak != null ? `<dt>Jarak</dt><dd>${d.jarak} m dari sekolah</dd>` : ''}</div>` : ''}<div class="row" style="justify-content:center">${ok ? '<button class="btn pri" data-go="beranda">Selesai & Kembali</button>' : '<button class="btn pri" id="swUlang">Coba lagi</button>'}</div>`; const u = r.querySelector('#swUlang'); if (u) u.onclick = () => { r.classList.add('hide'); el.querySelector('#swCam').classList.remove('hide'); busy = false; loop(); }; };
    const kirim = async kode => {
      if (busy) return; busy = true; cancelAnimationFrame(raf);
      try {
        const g = geo || await ambilGeo(5000);
        const d = await API.write('absen.scan', { kode, deviceId: devId(), namaPerangkat: devName(), lat: g ? g.lat : null, lng: g ? g.lng : null, akurasi: g ? g.akurasi : null });
        navigator.vibrate && navigator.vibrate(120); hasil(true, 'Presensi Berhasil Dicatat!', d.status === 'Hadir' ? 'Tepat waktu. Selamat belajar!' : 'Tercatat terlambat. Besok lebih awal ya.', d);
        if (el.isConnected) setTimeout(() => API.get('siswa.beranda', {}, { fresh: true }).catch(() => { }), 50);
      } catch (e) { hasil(false, e.code === 'SUDAH_SCAN' ? 'Sudah Absen' : 'Scan Ditolak', e.message); if (/\bHP\b|perangkat/i.test(e.message || '')) { const r = el.querySelector('#swRes .row'); if (r) r.insertAdjacentHTML('afterbegin', '<button class="btn" data-go="perangkat">Lihat status perangkat</button>'); } }
    };
    const ambilGeo = ms => new Promise(res => { if (!navigator.geolocation) return res(null); navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, akurasi: Math.round(p.coords.accuracy) }), () => res(null), { enableHighAccuracy: true, timeout: ms, maximumAge: 10000 }); });
    const tick = () => { const n = new Date(), p = x => ('0' + x).slice(-2), c = el.querySelector('#swClock'); if (c) c.textContent = p(n.getHours()) + ':' + p(n.getMinutes()) + ':' + p(n.getSeconds()); };
    const status = st.status ? `<div class="sw-res t-mint">${ic('verified', 'ic-fill')}<h2>Anda sudah tercatat ${esc(st.status)}</h2><p class="muted">${st.waktu ? 'Pukul ' + esc(UI.jam(st.waktu)) + ' WIB' : ''}</p><button class="btn pri" data-go="beranda">Kembali ke Beranda</button></div>` : '';
    el.innerHTML = `<div class="col" style="max-width:520px;margin:0 auto">
      <div class="card"><div class="sw-clock" id="swClock">--:--:--</div><div class="center small muted">${esc(UI.tgl(st.tanggal, 'hari'))} · Jendela scan ${esc(st.jendela.mulai)} - ${esc(st.jendela.selesai)} WIB</div></div>
      ${status}
      ${!st.status && !st.bisaScan ? `<div class="sw-pill t-peach">${ic('info')}<span>${esc(st.pesan || 'Scan tidak tersedia saat ini.')}</span></div>` : ''}
      ${!st.status ? `<div id="swGeo" class="sw-pill t-sky">${ic('my_location')}<span>Mendeteksi lokasi…</span></div>
      <div id="swCam" class="col"><div class="sw-cam"><video id="swVid" playsinline muted></video><div class="sw-frame"></div></div>
        <div class="center small muted" id="swHint">Arahkan kamera ke QR di kartu pelajar Anda sendiri</div>
        <div class="row" style="justify-content:center"><button class="btn sm" id="swFlip">${ic('flip_camera_ios', 'ic-sm')} Balik kamera</button></div>
        <form id="swForm" class="row"><input class="inp" name="kode" placeholder="Atau ketik kode kartu (cadangan)" autocomplete="off"><button class="btn pri" type="submit">Kirim</button></form></div>
      <div id="swRes" class="hide"></div>` : ''}</div>`;
    tick(); clock = setInterval(tick, 1000);
    if (st.status) return cleanup;
    const geoEl = el.querySelector('#swGeo');
    if (navigator.geolocation) watch = navigator.geolocation.watchPosition(p => { geo = { lat: p.coords.latitude, lng: p.coords.longitude, akurasi: Math.round(p.coords.accuracy) }; geoEl.className = 'sw-pill t-mint'; geoEl.innerHTML = `${ic('location_on', 'ic-fill')}<span>Lokasi terdeteksi (±${geo.akurasi} m)</span>`; }, e => { geoEl.className = 'sw-pill t-rose'; geoEl.innerHTML = `${ic('location_off')}<span>Lokasi tidak aktif. Izinkan akses lokasi di browser.</span>`; }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    else { geoEl.className = 'sw-pill t-rose'; geoEl.innerHTML = `${ic('location_off')}<span>Perangkat tidak mendukung lokasi.</span>`; }
    el.querySelector('#swForm').onsubmit = e => { e.preventDefault(); const k = e.target.kode.value.trim(); if (k) kirim(k); };
    const video = el.querySelector('#swVid'), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    let last = 0, frame = 0, detSibuk = false, det = null;
    if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
    /* Pemindaian: (1) pendeteksi bawaan peramban bila ada (cepat & tahan buram), (2) jsQR dengan tiga strategi bergantian:
       seluruh bingkai, potongan tengah 60%, potongan tengah 40% (resolusi asli) + coba warna terbalik. */
    const loop = () => {
      if (!aktif || busy) return; raf = requestAnimationFrame(loop);
      const now = performance.now(); if (now - last < 90 || video.readyState < 2) return; last = now;
      const w = video.videoWidth, h = video.videoHeight; if (!w) return; frame++;
      if (det && !detSibuk) { detSibuk = true; det.detect(video).then(r => { if (r && r[0] && r[0].rawValue) kirim(r[0].rawValue); }).catch(() => { }).finally(() => { detSibuk = false; }); }
      if (!window.jsQR) return;
      const m = frame % 3, f = m === 0 ? 1 : m === 1 ? .6 : .4, sw = Math.round(w * f), sh = Math.round(h * f), sx = Math.round((w - sw) / 2), sy = Math.round((h - sh) / 2), sc = Math.min(1, (m === 0 ? 800 : 640) / sw);
      cv.width = Math.round(sw * sc); cv.height = Math.round(sh * sc);
      cx.drawImage(video, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      const im = cx.getImageData(0, 0, cv.width, cv.height), q = jsQR(im.data, im.width, im.height, { inversionAttempts: m === 2 ? 'attemptBoth' : 'dontInvert' });
      if (q && q.data) kirim(q.data);
    };
    const mulaiKamera = async () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        try { const tr = stream.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.focusMode && cap.focusMode.indexOf('continuous') >= 0) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) { }
        video.srcObject = stream; await video.play(); loop();
      }
      catch (e) { el.querySelector('.sw-cam').innerHTML = `<div class="empty" style="color:#fff">${ic('videocam_off')}<b style="color:#fff">Kamera tidak bisa dibuka</b><div>Izinkan akses kamera, atau gunakan kolom kode di bawah.</div></div>`; }
    };
    el.querySelector('#swFlip').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; mulaiKamera(); };
    UI.loadScript('js/jsQR.min.js').catch(() => UI.loadScript('https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js')).catch(() => UI.toast('Pemindai QR gagal dimuat; gunakan kode manual.', 'warn'));
    petunjuk = setTimeout(() => { const h = el.querySelector('#swHint'); if (h && aktif && !busy) h.textContent = 'QR belum terbaca? Dekatkan/jauhkan HP sampai fokus, hindari pantulan cahaya, naikkan kecerahan bila kartu di layar — atau ketik kode di bawah.'; }, 8000);
    mulaiKamera();
    return cleanup;
  }

  /* ---------------- IZIN ---------------- */
  function kompres(file, maks) {
    return new Promise(res => {
      if (!/^image\//.test(file.type)) return res(file);
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob(b => { URL.revokeObjectURL(u); res(b || file); }, 'image/jpeg', .8); };
      img.onerror = () => res(file); img.src = u;
    });
  }
  function izin(el, params, ctx) {
    const t = UI.today();
    el.innerHTML = `<div class="col" style="max-width:640px;margin:0 auto"><div class="tabs" id="izTab"></div><div id="izBody"></div></div>`;
    const body = el.querySelector('#izBody'); let tab = params.tab || 'form';
    const form = () => {
      body.innerHTML = `<form class="card" id="izForm">${UI.fields([{ label: 'Jenis', name: 'jenis', type: 'select', options: ['Sakit', 'Izin'], required: true }, { label: 'Mulai', name: 'mulai', type: 'date', value: t, required: true }, { label: 'Sampai', name: 'selesai', type: 'date', value: t, required: true }, { label: 'Alasan / keterangan', name: 'alasan', type: 'textarea', required: true, placeholder: 'Contoh: demam, istirahat sesuai anjuran dokter' }])}
        <div class="field"><label>Lampiran (surat dokter/izin, opsional)</label><input type="file" id="izFile" accept="image/*,application/pdf"><div class="hint">JPG/PNG/PDF, maks ± 3 MB. Foto akan dikecilkan otomatis.</div></div>
        <button class="btn pri block" type="submit">${ic('send', 'ic-sm')} Kirim ke Wali Kelas</button></form>`;
      body.querySelector('[name=mulai]').onchange = e => { const s = body.querySelector('[name=selesai]'); if (s.value < e.target.value) s.value = e.target.value; };
      body.querySelector('#izForm').onsubmit = async e => {
        e.preventDefault(); const f = UI.formData(e.target), file = body.querySelector('#izFile').files[0], btn = e.target.querySelector('button');
        const r = await UI.busy(btn, (async () => { if (file) { const b = await kompres(file, 1400); if (b.size > 2800000) throw new Error('Lampiran terlalu besar (maks ± 3 MB).'); f.lampiranB64 = await UI.fileB64(b); f.lampiranMime = b.type || file.type; } return API.write('izin.ajukan', f); })());
        if (r) { UI.toast('Pengajuan terkirim ke wali kelas.'); tab = 'daftar'; render(); }
      };
    };
    const daftar = () => {
      body.innerHTML = UI.skel(3);
      API.swr('izin.saya', {}, d => {
        body.innerHTML = d.daftar.length ? `<div class="list">${d.daftar.map(r => `<div class="card flat"><div class="row between"><b>${esc(r.jenis)}</b>${badge(r.status)}</div><div class="small muted mt8">${UI.tgl(r.mulai, 'pendek')}${r.selesai !== r.mulai ? ' – ' + UI.tgl(r.selesai, 'pendek') : ''}</div><div class="mt8">${esc(r.alasan)}</div>${r.lampiran ? `<a class="small" href="${esc(r.lampiran)}" target="_blank" rel="noopener">${ic('attachment', 'ic-sm')} Lihat lampiran</a>` : ''}${r.catatan ? `<div class="small mt8" style="color:var(--${r.status === 'Ditolak' ? 'bad' : 'muted'})">Catatan wali: ${esc(r.catatan)}</div>` : ''}</div>`).join('')}</div>${d.wali ? `<p class="small muted center mt16">Diproses oleh wali kelas: ${esc(d.wali)}</p>` : ''}` : UI.empty('event_available', 'Belum ada pengajuan', 'Ajukan izin/sakit lewat tab "Ajukan".');
      }).catch(e => body.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
    };
    const render = () => { UI.tabs(el.querySelector('#izTab'), [{ id: 'form', label: 'Ajukan' }, { id: 'daftar', label: 'Riwayat Pengajuan' }], tab, x => { tab = x; render(); }); tab === 'form' ? form() : daftar(); };
    render();
  }

  /* ---------------- RIWAYAT ---------------- */
  function riwayat(el) {
    let bln = UI.today().slice(0, 7);
    el.innerHTML = `<div class="col" style="max-width:720px;margin:0 auto"><div class="row between"><h3>Presensi Bulanan</h3><input type="month" class="inp" id="rwBln" value="${bln}" style="width:auto"></div><div id="rwBody">${skelPage()}</div></div>`;
    const body = el.querySelector('#rwBody');
    const muat = () => API.swr('absen.riwayat', { bulan: bln }, d => {
      const s = d.statistik;
      body.innerHTML = `<div class="stats s4 mb16">${UI.stat(s.hadirTotal + '/' + s.hariEfektif, 'Hadir (' + s.persen + '%)', 'mint')}${UI.stat(s.terlambat, 'Terlambat', 'peach')}${UI.stat(s.izin + s.sakit, 'Izin/Sakit', 'sky')}${UI.stat(s.alpa, 'Alpa', 'rose')}</div>
      ${d.daftar.length ? `<div class="card">${d.daftar.map(r => `<div class="sw-cal"><div><b>${esc(UI.tgl(r.tanggal, 'hari'))}</b>${r.catatan ? `<div class="small muted">${esc(r.catatan)}</div>` : ''}</div><div class="right">${stBadge(r.status)}${r.waktu ? `<div class="small muted">${esc(r.waktu)} WIB${r.sumber === 'Otomatis' ? ' · otomatis' : ''}</div>` : ''}</div></div>`).join('')}</div>` : UI.empty('event_note', 'Belum ada catatan', 'Belum ada presensi pada bulan ini.')}`;
    }).catch(e => body.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
    el.querySelector('#rwBln').onchange = e => { bln = e.target.value || bln; body.innerHTML = skelPage(); muat(); };
    muat();
  }

  /* ---------------- PERANGKAT ---------------- */
  function perangkat(el) {
    el.innerHTML = `<div class="col" style="max-width:560px;margin:0 auto" id="pgBody">${skelPage()}</div>`;
    const body = el.querySelector('#pgBody'), id = devId();
    const draw = d => {
      const cocok = d.daftar.find(x => x.cocok && x.status !== 'Ditolak'), disetujui = d.daftar.some(x => x.status === 'Disetujui');
      body.innerHTML = `<div class="card"><h3>${ic('phonelink_lock')} Keamanan Perangkat</h3><p class="muted">Kebijakan 1 siswa 1 perangkat untuk mencegah titip absen. Scan hanya bisa dari perangkat yang disetujui wali kelas${d.wali ? ' (' + esc(d.wali) + ')' : ''}.</p></div>
      <div class="card"><h3>Perangkat ini</h3><dl class="kv"><dt>Nama</dt><dd>${esc(devName())}</dd><dt>ID</dt><dd>…${esc(id.slice(-4))}</dd><dt>Status</dt><dd>${cocok ? badge(cocok.status) : badge('Belum didaftarkan', 'mut')}</dd></dl>
        ${cocok ? '' : `<button class="btn pri block mt16" id="pgDaftar">${ic('how_to_reg', 'ic-sm')} Ajukan Persetujuan Perangkat</button>`}
        ${cocok && cocok.status === 'Menunggu' ? `<button class="btn block mt16" id="pgCek">${ic('refresh', 'ic-sm')} Periksa Status Sekarang</button>` : ''}
        ${!disetujui && !cocok ? '<p class="small muted mt8">Pengajuan diteruskan ke wali kelas. Scan aktif otomatis setelah disetujui.</p>' : ''}</div>
      <div class="card"><h3>Perangkat terdaftar</h3>${d.daftar.length ? d.daftar.map(x => `<div class="sw-cal"><div><b>${esc(x.nama)}</b><div class="small muted">…${esc(x.deviceId.replace('…', ''))}${x.cocok ? ' · perangkat ini' : ''}</div></div>${badge(x.status)}</div>`).join('') : '<p class="muted">Belum ada.</p>'}</div>`;
      const b = body.querySelector('#pgDaftar'); if (b) b.onclick = async () => { const r = await UI.busy(b, API.write('perangkat.daftar', { deviceId: id, nama: devName() })); if (r) { UI.toast('Pengajuan terkirim.'); muat(true); } };
      const c = body.querySelector('#pgCek'); if (c) c.onclick = () => UI.busy(c, muat(true));
    };
    const muat = fresh => API.swr('perangkat.saya', { deviceId: id }, (d, cache) => draw(d)).catch(e => body.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
    muat();
  }

  /* ---------------- NILAI ---------------- */
  function nilai(el) {
    el.innerHTML = `<div class="col" style="max-width:720px;margin:0 auto" id="nlBody">${skelPage()}</div>`;
    const body = el.querySelector('#nlBody');
    API.swr('siswa.nilai', {}, d => {
      body.innerHTML = `<div class="row between"><h3>Nilai Asesmen</h3><span class="small muted">Semester ${esc(d.semester)} · ${esc(d.ta)}</span></div><p class="small muted">Menampilkan nilai mentah per asesmen dan KKM tiap mata pelajaran.</p>` +
        (d.mapel.length ? d.mapel.map(m => `<div class="card"><div class="row between"><h3>${esc(m.mapel)}</h3><span class="small muted">KKM ${m.kkm}</span></div>
        <div class="tbl-wrap mt8"><table class="tbl" style="min-width:0"><thead><tr><th>Asesmen</th><th>Tanggal</th><th class="right">Nilai</th><th>Ket</th></tr></thead><tbody>${m.items.map(i => `<tr><td>${esc(i.jenis)}</td><td>${esc(UI.tgl(i.tanggal, 'pendek'))}</td><td class="right"><b style="color:var(--${i.nilai !== null && i.nilai < m.kkm ? 'bad' : 'text'})">${i.nilai === null ? '-' : i.nilai}</b>${i.remedial !== null ? `<div class="small muted">Remedial ${i.remedial}</div>` : ''}</td><td>${i.keikutsertaan && i.keikutsertaan !== 'Ikut' ? esc(i.keikutsertaan) : i.tuntas === null ? '' : badge(i.tuntas ? 'Tuntas' : 'Belum tuntas', i.tuntas ? 'ok' : 'warn')}</td></tr>`).join('')}</tbody></table></div>
        ${m.rata !== null ? `<div class="small muted mt8">Rata-rata: <b>${m.rata}</b></div>` : ''}</div>`).join('') : UI.empty('grading', 'Belum ada nilai', 'Nilai akan tampil setelah guru menginput asesmen.'));
    }).catch(e => body.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
  }

  /* ---------------- JADWAL ---------------- */
  function jadwal(el) {
    el.innerHTML = `<div class="col" style="max-width:720px;margin:0 auto"><div class="tabs" id="jdTab"></div><div id="jdBody">${skelPage()}</div></div>`;
    API.swr('siswa.jadwal', {}, d => {
      let aktif = (d.hari.find(h => h.hari === d.hariIni) || d.hari[0]).hari;
      const draw = () => { const h = d.hari.find(x => x.hari === aktif); el.querySelector('#jdBody').innerHTML = h.items.length ? `<div class="list">${h.items.map(i => `<div class="li"><div class="badge b-ok">Jam ${esc(i.jam)}</div><div class="grow"><b>${esc(i.mapel)}</b><div class="small muted">${esc(UI.jam(i.mulai))} - ${esc(UI.jam(i.selesai))} · ${esc(i.guru)}${i.ruang ? ' · ' + esc(i.ruang) : ''}</div></div></div>`).join('')}</div>` : UI.empty('event_busy', 'Tidak ada jadwal', 'Belum ada jadwal pada hari ' + aktif + '.'); };
      UI.tabs(el.querySelector('#jdTab'), d.hari.map(h => ({ id: h.hari, label: h.hari })), aktif, x => { aktif = x; draw(); }); draw();
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
  }

  /* ---------------- PROFIL ---------------- */
  function profil(el, params, ctx) {
    el.innerHTML = `<div class="col" style="max-width:560px;margin:0 auto" id="prBody">${skelPage()}</div>`;
    API.swr('siswa.profil', {}, d => {
      el.querySelector('#prBody').innerHTML = `<div class="card center">${UI.avatar(d.nama, d.foto, '')}<style>#prBody .avatar{margin:0 auto 8px;width:72px;height:72px;font-size:24px}</style><h2>${esc(d.nama)}</h2><div class="muted">${esc(d.kelas)} · NISN ${esc(d.nisn)}</div></div>
      <div class="card"><dl class="kv"><dt>Jenis kelamin</dt><dd>${esc(d.jk || '-')}</dd><dt>Email Google</dt><dd>${esc(d.email || '-')}</dd><dt>Wali kelas</dt><dd>${esc(d.wali || '-')}</dd><dt>Orang tua/wali</dt><dd>${esc(d.namaOrtu || '-')}</dd><dt>WA orang tua</dt><dd>${esc(d.waOrtu || '-')}</dd><dt>Tahun ajaran</dt><dd>${esc(d.ta)}</dd></dl><p class="small muted mt16">Data diperbarui oleh admin sekolah. Hubungi wali kelas bila ada yang keliru.</p></div>
      <div class="list"><div class="li click" data-go="perangkat">${ic('phonelink_lock')}<span class="grow">Perangkat terdaftar</span>${ic('chevron_right')}</div><div class="li click" data-go="nilai">${ic('grading')}<span class="grow">Nilai saya</span>${ic('chevron_right')}</div><div class="li click" data-go="jadwal">${ic('calendar_month')}<span class="grow">Jadwal pelajaran</span>${ic('chevron_right')}</div></div>
      <button class="btn dng block" id="prOut">${ic('logout', 'ic-sm')} Keluar</button>`;
      el.querySelector('#prOut').onclick = () => App.keluar();
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
  }

  Pages.register('SISWA', [
    { id: 'beranda', title: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'scan', title: 'Scan Absen', short: 'Scan', icon: 'qr_code_scanner', bottom: true, render: scan },
    { id: 'izin', title: 'Pengajuan Izin', short: 'Izin', icon: 'edit_calendar', bottom: true, render: izin },
    { id: 'riwayat', title: 'Riwayat Kehadiran', short: 'Riwayat', icon: 'event_available', bottom: true, render: riwayat },
    { id: 'nilai', title: 'Nilai Saya', icon: 'grading', render: nilai },
    { id: 'jadwal', title: 'Jadwal Pelajaran', icon: 'calendar_month', render: jadwal },
    { id: 'perangkat', title: 'Perangkat Saya', icon: 'phonelink_lock', render: perangkat },
    { id: 'profil', title: 'Profil', icon: 'account_circle', render: profil }
  ]);
})();

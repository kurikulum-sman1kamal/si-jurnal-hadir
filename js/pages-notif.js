/* pages-notif.js — Kirim Pesan WA/Email (BK, Guru, Wali, Admin) + Pengaturan WA (Admin). */
(() => {
  const { esc, ic } = UI;

  /* ---------- Kirim pesan ---------- */
  function kirim(el, p, ctx) {
    const adm = ctx.me.role === 'ADMIN';
    el.innerHTML = UI.skel(3, true);
    API.get('notif.opsi', {}).then(o => {
      const st = { jenis: 'kelas', untuk: 'ortu', kanal: 'WA', ids: [], kelasId: (o.kelas[0] || {}).KelasID || '' };
      el.innerHTML = `
      ${!o.waAktif ? `<div class="infobar mb16">${ic('info')}<div>WhatsApp belum aktif. Minta Admin mengisi token Fonnte & mengaktifkan saklar WA di Pengaturan WA.</div></div>` : ''}
      <div class="grid g2" style="align-items:start"><div class="card"><h3>1. Penerima</h3>
        <div class="chips mb8" id="nfJenis"><span class="chip on" data-j="kelas">Satu kelas</span><span class="chip" data-j="siswa">Pilih siswa</span>${adm ? '<span class="chip" data-j="guru">Semua guru</span>' : ''}</div>
        <div id="nfSas"></div>
        <div class="field"><label>Kirim melalui</label><div class="chips" id="nfKanal"><span class="chip on" data-k="WA">WhatsApp</span><span class="chip ${o.emailAktif ? '' : 'hide'}" data-k="EMAIL">Email</span></div></div>
        <div class="field" id="nfUntukBox"><label>Tujuan</label><div class="chips" id="nfUntuk"><span class="chip on" data-u="ortu">Orang tua/wali</span><span class="chip" data-u="siswa">Siswa</span></div></div></div>
      <div class="card"><h3>2. Isi pesan</h3>
        ${UI.field({ label: 'Templat', name: 'tpl', type: 'select', options: [{ v: '', t: '— Tulis sendiri —' }].concat(o.templat.map(t => ({ v: t.Jenis, t: t.Jenis.replace(/_/g, ' ') }))) })}
        ${UI.field({ label: 'Pesan', name: 'pesan', type: 'textarea', required: true, hint: 'Variabel: ' + o.placeholder.join(' ') + ' · maks. 1500 karakter' })}
        <div class="row"><button class="btn" id="nfPrev">${ic('visibility')} Pratinjau</button><button class="btn pri grow" id="nfKirim" disabled>${ic('send')} Kirim</button></div>
        <div id="nfHasil" class="mt16"></div></div></div>
      <h3 class="mt16 mb8">Riwayat pengiriman</h3><div id="nfRiw">${UI.skel(2)}</div>`;
      const sas = el.querySelector('#nfSas');
      const gambarSas = () => {
        if (st.jenis === 'kelas') sas.innerHTML = UI.field({ label: 'Kelas', name: 'kelas', type: 'select', value: st.kelasId, options: o.kelas.map(k => ({ v: k.KelasID, t: k.nama })) });
        else if (st.jenis === 'siswa') { sas.innerHTML = UI.field({ label: 'Cari siswa (nama/NISN)', name: 'q', placeholder: 'min. 2 huruf' }) + '<div id="nfCari" class="list mb8"></div><div id="nfPilih" class="chips" style="flex-wrap:wrap"></div>'; gambarPilih(); }
        else sas.innerHTML = '<div class="muted small">Pesan akan dikirim ke seluruh guru aktif.</div>';
        el.querySelector('#nfUntukBox').classList.toggle('hide', st.jenis === 'guru');
        reset();
      };
      const gambarPilih = () => { const b = el.querySelector('#nfPilih'); if (b) b.innerHTML = st.ids.map(s => `<span class="chip on" data-rm="${s.SiswaID}">${esc(s.nama)} ✕</span>`).join(''); };
      const reset = () => { el.querySelector('#nfKirim').disabled = true; el.querySelector('#nfHasil').innerHTML = ''; };
      const sasaran = () => st.jenis === 'kelas' ? { jenis: 'kelas', kelasId: (el.querySelector('[name=kelas]') || {}).value || st.kelasId, untuk: st.untuk } : st.jenis === 'siswa' ? { jenis: 'siswa', ids: st.ids.map(s => s.SiswaID), untuk: st.untuk } : { jenis: 'guru', semua: true };
      const payload = mode => ({ mode, kanal: st.kanal, sasaran: sasaran(), pesan: el.querySelector('[name=pesan]').value.trim(), judul: 'Pesan ' + ctx.me.nama });
      UI.on(el, 'click', '#nfJenis .chip', c => { st.jenis = c.dataset.j; el.querySelectorAll('#nfJenis .chip').forEach(x => x.classList.toggle('on', x === c)); gambarSas(); });
      UI.on(el, 'click', '#nfKanal .chip', c => { st.kanal = c.dataset.k; el.querySelectorAll('#nfKanal .chip').forEach(x => x.classList.toggle('on', x === c)); reset(); });
      UI.on(el, 'click', '#nfUntuk .chip', c => { st.untuk = c.dataset.u; el.querySelectorAll('#nfUntuk .chip').forEach(x => x.classList.toggle('on', x === c)); reset(); });
      UI.on(el, 'click', '[data-rm]', c => { st.ids = st.ids.filter(s => s.SiswaID !== c.dataset.rm); gambarPilih(); reset(); });
      UI.on(el, 'click', '[data-add]', c => { const s = JSON.parse(c.dataset.add); if (!st.ids.some(x => x.SiswaID === s.SiswaID)) st.ids.push(s); gambarPilih(); reset(); });
      el.addEventListener('change', e => { if (e.target.name === 'tpl') { const t = o.templat.find(x => x.Jenis === e.target.value); if (t) el.querySelector('[name=pesan]').value = t.Isi; reset(); } if (e.target.name === 'kelas') reset(); });
      el.addEventListener('input', UI.debounce(e => {
        if (e.target.name === 'pesan') reset();
        if (e.target.name === 'q') { const q = e.target.value.trim(); if (q.length < 2) return; API.get('notif.siswa.cari', { q }).then(r => { const b = el.querySelector('#nfCari'); if (b) b.innerHTML = r.map(s => `<div class="li click" data-add='${esc(JSON.stringify({ SiswaID: s.SiswaID, nama: s.nama }))}'>${ic('add_circle')}<div class="grow"><b>${esc(s.nama)}</b><div class="small muted">${esc(s.kelas)} · ${esc(s.nisn)}</div></div></div>`).join('') || '<div class="muted small">Tidak ditemukan.</div>'; }).catch(() => { }); }
      }, 300));
      el.querySelector('#nfPrev').onclick = async e => {
        if (!el.querySelector('[name=pesan]').value.trim()) return UI.toast('Isi pesan dulu.', 'warn');
        const r = await UI.busy(e.currentTarget, API.write('notif.kirim', payload('preview'))); if (!r) return;
        el.querySelector('#nfHasil').innerHTML = `<div class="card flat"><b>${r.total} penerima</b>${r.tanpaNomor ? ` · ${r.tanpaNomor} tanpa kontak valid` : ''}${r.optout ? ` · ${r.optout} berhenti berlangganan` : ''}<div class="small muted">Perkiraan selesai ±${r.perkiraanMenit} menit</div>${r.contoh.map(c => `<div class="li mt8"><div class="grow"><div class="small muted">${esc(c.untuk)} · ${esc(c.kelas)} · ${esc(c.tujuan)}</div><div style="white-space:pre-wrap">${esc(c.pesan)}</div></div></div>`).join('')}</div>`;
        el.querySelector('#nfKirim').disabled = !r.total;
      };
      el.querySelector('#nfKirim').onclick = async e => {
        if (!await UI.confirm('Kirim pesan ini? Pesan masuk antrean dan dikirim bertahap.', { ok: 'Kirim' })) return;
        const r = await UI.busy(e.currentTarget, API.write('notif.kirim', payload('kirim'))); if (!r) return;
        UI.toast(r.total + ' pesan masuk antrean.'); reset(); muatRiw();
      };
      const muatRiw = () => API.swr('notif.blast.riwayat', {}, d => { el.querySelector('#nfRiw').innerHTML = d.length ? UI.table({ kolom: [{ l: 'Tanggal', r: r => UI.tgl(r.Tanggal, 'pendek') }, { l: 'Judul', k: 'Judul' }, { l: 'Total', k: 'Total' }, { l: 'Terkirim', k: 'Terkirim' }, { l: 'Gagal', k: 'Gagal' }, { l: 'Status', r: r => UI.badge(r.Status === 'Selesai' ? 'Terkirim' : r.Status === 'Berjalan' ? 'Diproses' : r.Status) }], baris: d }) : UI.empty('forum', 'Belum ada pengiriman'); });
      gambarSas(); muatRiw();
    }).catch(e => { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
  }

  /* ---------- Pengaturan WA (Admin) ---------- */
  function pengaturan(el, p, ctx) {
    el.innerHTML = UI.skel(4, true);
    const muat = () => Promise.all([API.get('notif.pengaturan.baca', {}, { ttl: 0 }), API.get('rahasia.status', {}, { ttl: 0 }), API.get('notif.antrian', {}, { ttl: 0 }), API.get('notif.templat.daftar', {}, { ttl: 0 })]).then(([s, rh, an, tp]) => {
      el.innerHTML = `
      <div class="grid g2" style="align-items:start">
      <div class="card"><h3>Koneksi Fonnte</h3>
        <div class="row mb8">${s.tokenTerisi ? UI.badge('Token tersimpan: ' + s.tokenTampil, 'ok') : UI.badge('Token belum diisi', 'warn')}</div>
        ${UI.field({ label: 'Token Fonnte', name: 'tok', type: 'password', placeholder: s.tokenTerisi ? 'Biarkan kosong bila tidak diganti' : 'Tempel token', hint: 'Disimpan aman di Script Properties, tidak pernah tampil lagi.' })}
        <div class="row wrap"><button class="btn pri" id="tokSimpan">Simpan token</button><button class="btn" id="devUji">${ic('smartphone')} Cek perangkat</button>${s.tokenTerisi ? '<button class="btn dng" id="tokHapus">Hapus</button>' : ''}</div>
        <div id="devHasil" class="small muted mt8"></div>
        <hr style="border:0;border-top:1px solid var(--border);margin:16px 0">
        ${UI.field({ label: 'Uji kirim ke nomor', name: 'ujiNo', placeholder: '08xxxxxxxxxx' })}<button class="btn" id="ujiKirim">${ic('send')} Kirim pesan uji</button></div>
      <div class="card"><h3>Saklar & pengiriman</h3>
        <label class="row mb8"><input type="checkbox" id="swWA" ${s.waAktif ? 'checked' : ''}> <b>WhatsApp aktif</b></label>
        <label class="row mb8"><input type="checkbox" id="swEm" ${s.emailAktif ? 'checked' : ''}> <b>Email aktif</b>${s.kuotaEmail != null ? `<span class="small muted">(sisa kuota ${s.kuotaEmail}/hari)</span>` : ''}</label>
        <label class="row mb16"><input type="checkbox" id="swOrtu" ${s.ortuOtomatis ? 'checked' : ''}> Kirim info otomatis ke orang tua</label>
        ${UI.field({ label: 'Ukuran batch', name: 'batch', type: 'select', value: s.batch, options: s.batchPilihan })}${UI.field({ label: 'Jeda antar pesan (detik)', name: 'jeda', value: s.jeda, hint: 'Contoh 5 atau 3-8 (acak) agar aman dari pemblokiran.' })}
        <button class="btn pri" id="swSimpan">Simpan pengaturan</button></div></div>
      <div class="card mt16"><h3>Matriks event otomatis</h3>${UI.table({ kolom: [{ l: 'Event', r: e => esc(e.label) }, { l: 'WA', r: e => `<input type="checkbox" data-ev="${e.kode}" data-k="wa" ${e.wa ? 'checked' : ''}>` }, { l: 'Email', r: e => `<input type="checkbox" data-ev="${e.kode}" data-k="email" ${e.email ? 'checked' : ''}>` }], baris: s.events })}<button class="btn pri mt8" id="evSimpan">Simpan matriks</button></div>
      <div class="card mt16"><div class="row between"><h3>Antrean pesan</h3><div class="row"><button class="btn sm" data-aksi="proses">Proses sekarang</button><button class="btn sm" data-aksi="ulang">Ulangi gagal</button><button class="btn sm" data-aksi="bersihkan">Bersihkan</button></div></div>
        <div class="stats s4"><div class="stat t-peach"><b>${an.hitung.Antri}</b><span>Antri</span></div><div class="stat t-mint"><b>${an.hitung.Terkirim}</b><span>Terkirim</span></div><div class="stat t-rose"><b>${an.hitung.Gagal}</b><span>Gagal</span></div><div class="stat t-sky"><b>${an.hitung.Dilewati}</b><span>Dilewati</span></div></div>
        ${an.gagal.length ? `<div class="small mt8"><b>Gagal terakhir</b>${an.gagal.map(g => `<div class="muted">${esc(g.Tujuan)} — ${esc(g.Respon || g.Event || '')}</div>`).join('')}</div>` : ''}</div>
      <div class="card mt16"><div class="row between"><h3>Templat pesan</h3><button class="btn sm pri" id="tpBaru">${ic('add')} Baru</button></div><div class="list mt8">${tp.map(t => `<div class="li click" data-tp="${esc(t.Jenis)}">${ic('chat')}<div class="grow"><b>${esc(t.Jenis)}</b><div class="small muted ellipsis">${esc(t.Isi)}</div></div></div>`).join('')}</div></div>`;
      const sim = (b, f, ok) => UI.busy(b, f().then(() => { UI.toast(ok || 'Tersimpan.'); return muat(); }));
      el.querySelector('#tokSimpan').onclick = e => { const v = el.querySelector('[name=tok]').value.trim(); if (!v) return UI.toast('Isi token dulu.', 'warn'); sim(e.currentTarget, () => API.write('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: v }), 'Token tersimpan.'); };
      const th = el.querySelector('#tokHapus'); if (th) th.onclick = async e => { if (await UI.confirm('Hapus token Fonnte? WhatsApp akan nonaktif.', { bahaya: true, ok: 'Hapus' })) sim(e.currentTarget, () => API.write('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: '' }), 'Token dihapus.'); };
      el.querySelector('#devUji').onclick = async e => { const r = await UI.busy(e.currentTarget, API.write('notif.uji', { aksi: 'device' })); if (r) el.querySelector('#devHasil').textContent = JSON.stringify(r).slice(0, 220); };
      el.querySelector('#ujiKirim').onclick = async e => { const no = el.querySelector('[name=ujiNo]').value.trim(); const r = await UI.busy(e.currentTarget, API.write('notif.uji', { aksi: 'kirim', nomor: no })); if (r) UI.toast('Pesan uji terkirim.'); };
      el.querySelector('#swSimpan').onclick = e => sim(e.currentTarget, () => API.write('notif.pengaturan.simpan', { waAktif: el.querySelector('#swWA').checked, emailAktif: el.querySelector('#swEm').checked, ortuOtomatis: el.querySelector('#swOrtu').checked, batch: Number(el.querySelector('[name=batch]').value), jeda: el.querySelector('[name=jeda]').value.trim() }));
      el.querySelector('#evSimpan').onclick = e => { const ev = {}; el.querySelectorAll('[data-ev]').forEach(c => { (ev[c.dataset.ev] = ev[c.dataset.ev] || {})[c.dataset.k] = c.checked; }); sim(e.currentTarget, () => API.write('notif.pengaturan.simpan', { events: ev })); };
      UI.on(el, 'click', '[data-aksi]', b => sim(b, () => API.write('notif.antrian.aksi', { aksi: b.dataset.aksi }), 'Selesai.'));
      const edit = t => { const m = UI.modal({ judul: t ? 'Ubah templat' : 'Templat baru', isi: UI.field({ label: 'Nama (huruf/angka/_)', name: 'jenis', value: t ? t.Jenis : 'WA_', readonly: !!t }) + UI.field({ label: 'Isi', name: 'isi', type: 'textarea', value: t ? t.Isi : '' }) + UI.field({ label: 'Keterangan', name: 'ket', value: t ? t.Ket : '' }), aksi: [{ label: 'Batal' }].concat(t ? [{ label: 'Hapus/Reset', kelas: 'dng', klik: async () => { await API.write('notif.templat.hapus', { jenis: t.Jenis }); UI.toast('Selesai.'); muat(); } }] : []).concat([{ label: 'Simpan', kelas: 'pri', klik: async () => { const d = UI.formData(m.body); await API.write('notif.templat.simpan', d); UI.toast('Templat tersimpan.'); muat(); } }]) }); };
      UI.on(el, 'click', '[data-tp]', li => edit(tp.find(x => x.Jenis === li.dataset.tp)));
      el.querySelector('#tpBaru').onclick = () => edit(null);
    }).catch(e => { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
    muat();
  }

  const kirimPg = { id: 'kirim-pesan', title: 'Kirim Pesan', short: 'Pesan', icon: 'chat', render: kirim };
  ['BK', 'GURU', 'WALI'].forEach(r => Pages.register(r, [kirimPg]));
  Pages.register('ADMIN', [kirimPg, { id: 'wa-setting', title: 'Pengaturan WA', icon: 'settings_phone', render: pengaturan }]);
})();

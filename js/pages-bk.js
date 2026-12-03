/* pages-bk.js — Portal Guru BK: beranda, kasus, detail (eskalasi, status, layanan, pemanggilan+surat PDF), layanan, kegiatan. */
(() => {
  const { esc, ic, badge, tgl, jam } = UI;
  if (!document.getElementById('bk-css')) {
    const s = document.createElement('style'); s.id = 'bk-css';
    s.textContent = `.bk-case{display:flex;gap:12px;align-items:center}.bk-case .grow b{display:block}.bk-meter{height:6px;background:#E5E7EB;border-radius:9px;overflow:hidden;margin-top:6px}.bk-meter i{display:block;height:100%;background:var(--warn)}
.bk-steps{display:flex;gap:4px;margin:8px 0}.bk-steps span{flex:1;text-align:center;font-size:11px;padding:6px 2px;border-radius:8px;background:#F1F5F9;color:var(--muted);font-weight:600}.bk-steps span.on{background:var(--primary);color:#fff}.bk-steps span.done{background:var(--tint);color:var(--primary-dark)}
.bk-sec{border-left:3px solid var(--primary);padding-left:10px;margin:8px 0}.bk-lock{background:var(--infobar);color:#fff;border-radius:12px;padding:10px 12px;font-size:12px;display:flex;gap:8px;align-items:center}
.bk-cal{display:flex;gap:3px;flex-wrap:wrap}.bk-cal i{width:14px;height:14px;border-radius:4px;background:#E5E7EB}.bk-cal i.Hadir{background:var(--primary)}.bk-cal i.Terlambat{background:var(--warn)}.bk-cal i.Alpa{background:var(--bad)}.bk-cal i.Izin,.bk-cal i.Sakit{background:var(--gxi)}`;
    document.head.appendChild(s);
  }
  const STAT = ['Baru', 'Dalam Pembinaan', 'Dipantau', 'Selesai'];
  const skel = () => UI.skel(4, true);
  const statusBadge = k => badge(k.Status) + (k.Eskalasi === 'Disarankan' ? ' <span class="badge b-warn">Disarankan eskalasi</span>' : k.Eskalasi === 'Dieskalasi' ? ' <span class="badge b-bad">Dieskalasi</span>' : k.Eskalasi === 'Ditanggapi' ? ' <span class="badge b-ok">Ditanggapi Kepsek</span>' : '');
  const caseItem = k => `<div class="li click bk-case" data-k="${esc(k.KasusID)}">${UI.avatar(k.nama)}<div class="grow"><b class="ellipsis">${esc(k.nama)}</b><div class="small muted">${esc(k.kelas)} · ${esc(k.Pemicu)} ×${esc(k.Jumlah)} · ${k.hari} hari</div><div class="mt8">${statusBadge(k)}</div></div>${ic('chevron_right')}</div>`;
  const openCase = (el, go) => UI.on(el, 'click', '[data-k]', t => go('kasus-detail', { id: t.dataset.k }));

  /* ---------- beranda ---------- */
  function beranda(el, p, ctx) {
    el.innerHTML = UI.hero('Halo, ' + ctx.me.nama.split(' ')[0], 'Guru BK · memuat…') + UI.profileCard(ctx.me, 'Guru Bimbingan Konseling') + skel();
    API.swr('bk.beranda', {}, (d, cache) => {
      const r = d.ringkas;
      el.innerHTML = UI.hero('Halo, ' + ctx.me.nama.split(' ')[0], 'Binaan: ' + (d.kelasBinaan.map(k => k.nama).join(', ') || 'belum ada kelas binaan')) + UI.profileCard(ctx.me, 'Guru Bimbingan Konseling') +
        `<div class="stats s4 mb16">${UI.stat(r.baru, 'Kasus baru', 'rose')}${UI.stat(r.pembinaan, 'Dalam pembinaan', 'peach')}${UI.stat(r.dipantau, 'Dipantau', 'sky')}${UI.stat(r.selesaiBulanIni, 'Selesai bulan ini', 'mint')}</div>
        <div class="tiles mb16">${UI.tile('folder_shared', 'Daftar Kasus', 'mint', 'kasus')}${UI.tile('psychology', 'Catat Layanan', 'sky', 'layanan')}${UI.tile('event', 'Kegiatan', 'peach', 'kegiatan')}${UI.tile('notifications_active', r.saranEskalasi + ' Saran Eskalasi', 'rose', 'kasus')}</div>
        <div class="grid g2">
          <div class="card"><h3>Kasus prioritas</h3><div class="list">${d.prioritas.length ? d.prioritas.map(caseItem).join('') : UI.empty('task_alt', 'Tidak ada kasus aktif')}</div></div>
          <div class="col">
            <div class="card"><h3>Perlu perhatian <span class="small muted">(ambang ${d.ambang.terlambat} terlambat / ${d.ambang.alpa} alpa)</span></h3>${d.perhatian.length ? d.perhatian.map(x => `<div class="row between mb8"><div><b>${esc(x.nama)}</b><div class="small muted">${esc(x.kelas)}</div></div><div class="small">${badge(x.terlambat + ' telat', 'warn')} ${badge(x.alpa + ' alpa', 'bad')}</div></div>`).join('') : '<div class="muted small">Belum ada siswa mendekati ambang.</div>'}</div>
            <div class="card"><h3>Pemanggilan mendatang</h3>${d.panggilan.length ? d.panggilan.map(x => `<div class="li click mb8" data-k="${esc(x.KasusID)}">${ic('event')}<div class="grow"><b>${esc(x.nama)}</b><div class="small muted">${esc(x.Waktu.replace('T', ' ').slice(0, 16))} · ${esc(x.Tempat)}</div></div>${badge(x.StatusWA)}</div>`).join('') : '<div class="muted small">Tidak ada jadwal pemanggilan.</div>'}</div>
          </div></div>`;
      openCase(el, ctx.go);
    });
  }

  /* ---------- daftar kasus ---------- */
  function kasus(el, p, ctx) {
    let f = { status: 'Aktif', q: '', tingkat: '' };
    el.innerHTML = `<div class="row wrap mb8"><input class="inp grow" id="bkq" placeholder="Cari nama / NISN…" style="min-width:160px"><select class="inp" id="bkt" style="width:auto"><option value="">Semua tingkat</option><option>X</option><option>XI</option><option>XII</option></select><button class="btn pri" id="bkNew">${ic('add')} Kasus</button></div>
      <div class="chips mb8" id="bkc"></div><div id="bkl">${skel()}</div>`;
    const chips = h => { const L = [['Aktif', 'Aktif'], ['Baru', 'Baru'], ['Dipantau', 'Dipantau'], ['Selesai', 'Selesai'], ['Semua', 'Semua']]; el.querySelector('#bkc').innerHTML = L.map(([k, l]) => `<span class="chip ${f.status === k ? 'on' : ''}" data-s="${k}">${l}${h && h[k] != null ? ' (' + h[k] + ')' : ''}</span>`).join(''); };
    let hit = null;
    const load = () => API.swr('bk.kasus.daftar', f, d => { hit = d.hitung; chips(hit); el.querySelector('#bkl').innerHTML = d.kasus.length ? `<div class="list">${d.kasus.map(k => caseItem(k)).join('')}</div>` : UI.empty('folder_off', 'Tidak ada kasus', 'Kasus dibuat otomatis saat siswa melewati ambang terlambat/alpa.'); });
    UI.on(el, 'click', '[data-s]', c => { f.status = c.dataset.s; load(); });
    el.querySelector('#bkq').oninput = UI.debounce(e => { f.q = e.target.value.trim(); load(); }, 300);
    el.querySelector('#bkt').onchange = e => { f.tingkat = e.target.value; load(); };
    el.querySelector('#bkNew').onclick = () => kasusBaru(ctx);
    openCase(el, ctx.go); chips(); load();
  }
  function kasusBaru(ctx) {
    const m = UI.modal({ judul: 'Tambah kasus manual', isi: `<div class="field"><label>Cari siswa binaan</label><input class="inp" id="cs" placeholder="Ketik min. 2 huruf nama/NISN"></div><div id="cr" class="list mb8"></div><div id="cf" class="hide">${UI.fields([{ label: 'Pemicu', name: 'pemicu', type: 'select', options: ['Rujukan Walas', 'Alpa', 'Terlambat', 'Lainnya'] }, { label: 'Catatan rujukan', name: 'rujukan', type: 'textarea' }])}</div>` });
    let sid = null;
    m.body.querySelector('#cs').oninput = UI.debounce(async e => { const q = e.target.value; if (q.length < 2) return; const r = await API.get('bk.siswa.cari', { q }); m.body.querySelector('#cr').innerHTML = r.map(s => `<div class="li click" data-s="${esc(s.SiswaID)}"><b>${esc(s.nama)}</b><span class="small muted">${esc(s.kelas)}</span></div>`).join('') || '<div class="muted small">Tidak ditemukan.</div>'; }, 300);
    UI.on(m.body, 'click', '[data-s]', t => { sid = t.dataset.s; m.body.querySelector('#cr').innerHTML = `<div class="badge b-ok">${esc(t.textContent)}</div>`; m.body.querySelector('#cf').classList.remove('hide'); sv.disabled = false; });
    const sv = document.createElement('button'); sv.className = 'btn pri'; sv.textContent = 'Simpan'; sv.disabled = true; m.body.parentElement.querySelector('.mf') || m.body.parentElement.insertAdjacentHTML('beforeend', '<div class="mf"></div>'); m.body.parentElement.querySelector('.mf').appendChild(sv);
    sv.onclick = async () => { const d = Object.assign({ siswaId: sid }, UI.formData(m.body.querySelector('#cf'))); const r = await UI.busy(sv, API.write('bk.kasus.buat', d)); if (r) { m.tutup(); UI.toast('Kasus ditambahkan.'); ctx.go('kasus-detail', { id: r.kasusId }); } };
  }

  /* ---------- detail kasus ---------- */
  function detail(el, p, ctx) {
    if (!p.id) { ctx.go('kasus'); return; }
    el.innerHTML = skel();
    const muat = () => API.swr('bk.kasus.detail', { kasusId: p.id }, d => tampil(d)).catch(e => { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
    function tampil(d) {
      const k = d.kasus, s = d.siswa, idx = STAT.indexOf(k.Status);
      const cal = d.riwayat.map(r => `<i class="${esc(r.s)}" title="${esc(r.t)} ${esc(r.s)}"></i>`).join('');
      const next = STAT[idx + 1], prev = STAT[idx - 1];
      el.innerHTML = `<div class="card mb16"><div class="bk-case">${UI.avatar(s.nama)}<div class="grow"><h2>${esc(s.nama)}</h2><div class="small muted">${esc(s.kelas)} · NISN ${esc(s.nisn)} · ${esc(k.Pemicu)} ×${esc(k.Jumlah)}</div><div class="mt8">${statusBadge(k)}</div></div></div>
        <div class="bk-steps">${STAT.map((t, i) => `<span class="${i < idx ? 'done' : i === idx ? 'on' : ''}">${t}</span>`).join('')}</div>
        <div class="row wrap">${prev ? `<button class="btn sm" data-st="${prev}">← ${prev}</button>` : ''}${next ? `<button class="btn pri sm" data-st="${next}">${next} →</button>` : ''}</div></div>
        <div class="grid g2"><div class="col">
          <div class="card"><h3>Kehadiran 60 hari</h3><div class="bk-cal mb8">${cal || '<span class="muted small">Belum ada data.</span>'}</div><div class="small">Bulan ini: ${badge(d.bulanIni.Hadir + ' hadir', 'ok')} ${badge(d.bulanIni.Terlambat + ' terlambat', 'warn')} ${badge(d.bulanIni.Alpa + ' alpa', 'bad')} ${badge((d.bulanIni.Izin + d.bulanIni.Sakit) + ' izin/sakit', 'info')}</div></div>
          <div class="card"><h3>Kontak</h3><dl class="kv"><dt>Orang tua</dt><dd>${esc(s.namaOrtu || '-')}</dd><dt>WA orang tua</dt><dd>${esc(s.waOrtu || '-')} ${s.hpValid ? '' : '<span class="flag small">(tidak valid)</span>'}</dd><dt>Wali kelas</dt><dd>${d.wali ? esc(d.wali.nama) : '-'}</dd></dl></div>
          <div class="card"><h3>Eskalasi ke Kepala Sekolah</h3>${k.Eskalasi === 'Dieskalasi' || k.Eskalasi === 'Ditanggapi' ? `<div class="bk-sec"><div class="small muted">Ringkasan netral (${tgl(k.TglEskalasi, 'pendek')})</div>${esc(k.Ringkasan)}</div>${k.ArahanKepsek ? `<div class="bk-sec"><div class="small muted">Arahan Kepala Sekolah</div>${esc(k.ArahanKepsek)}</div>` : '<div class="muted small">Menunggu arahan.</div>'}` : `<p class="small muted">${k.Eskalasi === 'Disarankan' ? 'Sistem menyarankan eskalasi karena kasus berlarut.' : 'Eskalasi hanya memuat ringkasan netral — isi konseling tidak ikut terkirim.'}</p><button class="btn ${k.Eskalasi === 'Disarankan' ? 'pri' : ''} sm" id="bkEsk">${ic('escalator_warning')} Eskalasikan</button> ${k.Eskalasi === 'Disarankan' ? '<button class="btn ghost sm" id="bkTunda">Tunda saran</button>' : ''}`}</div>
        </div><div class="col">
          <div class="card"><div class="row between"><h3>Layanan konseling</h3><button class="btn sm pri" id="bkLay">${ic('add')} Catat</button></div><div class="bk-lock mb8">${ic('lock')} Isi bersifat rahasia — hanya Anda yang dapat melihat.</div>${d.layanan.length ? d.layanan.map(l => `<div class="bk-sec"><b>${esc(l.Topik)}</b> <span class="small muted">${tgl(l.Tanggal, 'pendek')} · ${esc(l.Jenis)}</span>${l.Hasil ? `<div class="small">${esc(l.Hasil)}</div>` : ''}${l.TindakLanjut ? `<div class="small muted">Tindak lanjut: ${esc(l.TindakLanjut)}</div>` : ''}</div>`).join('') : '<div class="muted small">Belum ada catatan.</div>'}</div>
          <div class="card"><div class="row between"><h3>Pemanggilan orang tua</h3><button class="btn sm pri" id="bkPg">${ic('add')} Panggil</button></div>${d.panggilan.length ? d.panggilan.map(x => `<div class="li mb8"><div class="grow"><b>${esc(x.Waktu.replace('T', ' ').slice(0, 16))}</b><div class="small muted">${esc(x.Tempat)} · WA: ${esc(x.StatusWA)}${x.Hadir ? ' · ' + (x.Hadir === 'YA' ? 'Hadir' : 'Tidak hadir') : ''}</div>${x.Hasil ? `<div class="small">${esc(x.Hasil)}</div>` : ''}</div>${x.Hadir ? '' : `<button class="btn sm" data-hasil="${esc(x.PanggilID)}">Hasil</button>`}<button class="btn sm" data-surat="${esc(x.PanggilID)}" title="Surat PDF">${ic('picture_as_pdf', 'ic-sm')}</button></div>`).join('') : '<div class="muted small">Belum ada pemanggilan.</div>'}<button class="btn sm mt8" id="bkKon">${ic('description', 'ic-sm')} Kontrak perilaku (PDF)</button></div>
          <div class="card"><h3>Dokumen</h3>${d.dokumen.length ? d.dokumen.map(x => `<div class="row between mb8"><a href="${esc(x.Url)}" target="_blank" rel="noopener">${ic('description', 'ic-sm')} ${esc(x.Jenis.replace('_', ' '))}</a><span class="small muted">${tgl(x.Dibuat, 'pendek')}</span></div>`).join('') : '<div class="muted small">Belum ada dokumen.</div>'}</div>
        </div></div>`;
      bind(d);
    }
    function bind(d) {
      const k = d.kasus, $ = s => el.querySelector(s);
      UI.on(el, 'click', '[data-st]', async b => { if (b.dataset.st === 'Selesai' && !await UI.confirm('Tutup kasus ini sebagai Selesai?')) return; const r = await UI.busy(b, API.write('bk.kasus.ubahStatus', { kasusId: k.KasusID, status: b.dataset.st })); if (r) { UI.toast('Status diperbarui.'); muat(); } });
      if ($('#bkLay')) $('#bkLay').onclick = () => formLayanan(d, muat);
      if ($('#bkPg')) $('#bkPg').onclick = () => formPanggil(d, muat);
      if ($('#bkEsk')) $('#bkEsk').onclick = () => { const m = UI.modal({ judul: 'Eskalasi ke Kepala Sekolah', isi: `<div class="bk-lock mb8">${ic('info')} Tulis ringkasan NETRAL. Jangan memuat isi konseling.</div>${UI.field({ label: 'Ringkasan untuk Kepala Sekolah', name: 'ringkasan', type: 'textarea', required: true })}`, aksi: [{ label: 'Batal' }, { label: 'Eskalasikan', kelas: 'pri', klik: async () => { const v = m.body.querySelector('[name=ringkasan]').value; try { await API.write('bk.eskalasi', { kasusId: k.KasusID, aksi: 'ajukan', ringkasan: v }); UI.toast('Dieskalasikan.'); muat(); } catch (e) { UI.toast(e.message, 'err'); return false; } } }] }); };
      if ($('#bkTunda')) $('#bkTunda').onclick = async b => { await UI.busy($('#bkTunda'), API.write('bk.eskalasi', { kasusId: k.KasusID, aksi: 'abaikanSaran' })); muat(); };
      UI.on(el, 'click', '[data-hasil]', b => { const m = UI.modal({ judul: 'Hasil pemanggilan', isi: `<div class="field"><label>Kehadiran</label><select name="hadir"><option value="1">Hadir</option><option value="">Tidak hadir</option></select></div>${UI.field({ label: 'Hasil / kesepakatan', name: 'hasil', type: 'textarea' })}`, aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'pri', klik: async () => { const v = UI.formData(m.body); try { await API.write('bk.pemanggilan.hasil', { panggilId: b.dataset.hasil, hadir: !!v.hadir, hasil: v.hasil }); muat(); } catch (e) { UI.toast(e.message, 'err'); return false; } } }] }); });
      UI.on(el, 'click', '[data-surat]', b => buatSurat('doc.suratPanggilan', { kasusId: k.KasusID, panggilId: b.dataset.surat }, b, muat));
      if ($('#bkKon')) $('#bkKon').onclick = () => buatSurat('doc.kontrakPerilaku', { kasusId: k.KasusID }, $('#bkKon'), muat);
    }
    muat();
  }
  async function buatSurat(aksi, data, btn, muat) {
    const r = await UI.busy(btn, API.write(aksi, data));
    if (!r) return;
    UI.toast('PDF dibuat' + (r.nomor ? ' (' + r.nomor + ')' : '') + '.');
    if (r.base64) { const a = document.createElement('a'); a.href = 'data:application/pdf;base64,' + r.base64; a.download = r.nama; a.click(); }
    else window.open(r.url, '_blank', 'noopener');
    if (muat) muat();
  }
  function formLayanan(d, after) {
    const k = d.kasus, m = UI.modal({ judul: 'Catat layanan — ' + d.siswa.nama, lebar: 'lg', isi: `<div class="bk-lock mb8">${ic('lock')} Rahasia: tidak terlihat oleh wali kelas, Waka, Kepala Sekolah, maupun admin.</div>${UI.fields([{ label: 'Tanggal', name: 'tanggal', type: 'date', value: UI.today() }, { label: 'Jenis layanan', name: 'jenis', type: 'select', options: d.jenisLayanan }, { label: 'Topik', name: 'topik', required: true }, { label: 'Hasil / catatan', name: 'hasil', type: 'textarea' }, { label: 'Tindak lanjut', name: 'tindakLanjut', type: 'textarea' }])}`, aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'pri', klik: async () => { try { await API.write('bk.layanan.catat', Object.assign({ kasusId: k.KasusID }, UI.formData(m.body))); UI.toast('Catatan tersimpan.'); after(); } catch (e) { UI.toast(e.message, 'err'); return false; } } }] });
  }
  function formPanggil(d, after) {
    const besok = new Date(Date.now() + 864e5).toISOString().slice(0, 10) + 'T08:00';
    const m = UI.modal({ judul: 'Panggil orang tua — ' + d.siswa.nama, isi: `${UI.fields([{ label: 'Waktu', name: 'waktu', type: 'datetime-local', value: besok, required: true }, { label: 'Tempat', name: 'tempat', value: 'Ruang BK' }])}<label class="row small"><input type="checkbox" name="kirimWA" checked> Kirim WhatsApp ke orang tua${d.siswa.hpValid ? '' : ' (nomor belum valid)'}</label>`, aksi: [{ label: 'Batal' }, { label: 'Buat', kelas: 'pri', klik: async () => { const v = UI.formData(m.body); try { const r = await API.write('bk.pemanggilan.buat', { kasusId: d.kasus.KasusID, waktu: v.waktu, tempat: v.tempat, kirimWA: v.kirimWA }); UI.toast('Pemanggilan dibuat (WA: ' + r.statusWA + ').'); after(); } catch (e) { UI.toast(e.message, 'err'); return false; } } }] });
  }

  /* ---------- layanan (pilih kasus lalu catat) ---------- */
  function layanan(el, p, ctx) {
    el.innerHTML = `<div class="card mb16"><h3>Catat layanan konseling</h3><p class="small muted">Pilih kasus aktif untuk mencatat sesi layanan. Catatan bersifat rahasia.</p></div><div id="ly">${skel()}</div>`;
    API.swr('bk.kasus.daftar', { status: 'Aktif' }, d => {
      el.querySelector('#ly').innerHTML = d.kasus.length ? `<div class="list">${d.kasus.map(k => `<div class="li click bk-case" data-ly="${esc(k.KasusID)}">${UI.avatar(k.nama)}<div class="grow"><b>${esc(k.nama)}</b><div class="small muted">${esc(k.kelas)} · ${k.layananCount} sesi · ${esc(k.Status)}</div></div>${ic('edit_note')}</div>`).join('')}</div>` : UI.empty('psychology', 'Tidak ada kasus aktif');
    });
    UI.on(el, 'click', '[data-ly]', async t => { const d = await API.get('bk.kasus.detail', { kasusId: t.dataset.ly }); formLayanan(d, () => ctx.go('kasus-detail', { id: t.dataset.ly })); });
  }

  /* ---------- kegiatan bimbingan ---------- */
  function kegiatan(el, p, ctx) {
    el.innerHTML = `<div class="row between mb16"><div class="muted small" id="kgs"></div><button class="btn pri" id="kgN">${ic('add')} Kegiatan</button></div><div id="kgl">${skel()}</div>`;
    let jenis = [], rows = [];
    const form = e => { e = e || {}; const m = UI.modal({ judul: e.KegiatanID ? 'Ubah kegiatan' : 'Kegiatan baru', isi: UI.fields([{ label: 'Tanggal', name: 'tanggal', type: 'date', value: e.Tanggal || UI.today(), required: true }, { label: 'Jenis', name: 'jenis', type: 'select', options: jenis, value: e.Jenis }, { label: 'Sasaran', name: 'sasaran', value: e.Sasaran, placeholder: 'mis. Kelas X-1' }, { label: 'Topik', name: 'topik', value: e.Topik, required: true }, { label: 'Catatan', name: 'catatan', type: 'textarea', value: e.Catatan }]), aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'pri', klik: async () => { try { await API.write('bk.kegiatan.simpan', Object.assign({ kegiatanId: e.KegiatanID }, UI.formData(m.body))); UI.toast('Tersimpan.'); load(); } catch (x) { UI.toast(x.message, 'err'); return false; } } }] }); };
    const load = () => API.swr('bk.kegiatan.daftar', {}, d => {
      jenis = d.jenis; rows = d.kegiatan; el.querySelector('#kgs').textContent = d.mendatang + ' kegiatan mendatang';
      el.querySelector('#kgl').innerHTML = d.kegiatan.length ? `<div class="list">${d.kegiatan.map((g, i) => `<div class="li"><div class="grow"><b>${esc(g.Topik)}</b><div class="small muted">${tgl(g.Tanggal, 'pendek')} · ${esc(g.Jenis)}${g.Sasaran ? ' · ' + esc(g.Sasaran) : ''}</div></div><button class="btn sm" data-e="${i}">${ic('edit', 'ic-sm')}</button><button class="btn sm" data-d="${esc(g.KegiatanID)}">${ic('delete', 'ic-sm')}</button></div>`).join('')}</div>` : UI.empty('event_busy', 'Belum ada kegiatan');
    });
    UI.on(el, 'click', '[data-e]', b => form(rows[+b.dataset.e]));
    UI.on(el, 'click', '[data-d]', async b => { if (await UI.confirm('Hapus kegiatan ini?', { bahaya: true, ok: 'Hapus' })) { await UI.busy(b, API.write('bk.kegiatan.hapus', { kegiatanId: b.dataset.d })); load(); } });
    el.querySelector('#kgN').onclick = () => form();
    load();
  }

  Pages.register('BK', [
    { id: 'beranda', title: 'Beranda BK', short: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'kasus', title: 'Daftar Kasus', short: 'Kasus', icon: 'folder_shared', bottom: true, render: kasus },
    { id: 'layanan', title: 'Catat Layanan', short: 'Layanan', icon: 'psychology', bottom: true, render: layanan },
    { id: 'kegiatan', title: 'Kegiatan Bimbingan', short: 'Kegiatan', icon: 'event', bottom: true, render: kegiatan },
    { id: 'kasus-detail', title: 'Detail Kasus', icon: 'person_search', sembunyi: true, render: detail }
  ]);
})();

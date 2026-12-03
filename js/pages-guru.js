/* pages-guru.js — Portal Guru Mapel: beranda, jadwal, absensi per jam, jurnal mengajar, jurnal saya, penilaian. */
(() => {
  const { esc, ic, badge } = UI;
  if (!document.getElementById('gr-css')) {
    const s = document.createElement('style'); s.id = 'gr-css';
    s.textContent = `.gr-sesi{display:flex;gap:12px;align-items:stretch;background:#fff;border:1px solid var(--border);border-radius:14px;padding:12px}
.gr-jam{min-width:58px;border-radius:12px;background:var(--tint);color:var(--primary-dark);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-family:var(--fh);padding:6px}
.gr-jam small{font-weight:500;font-size:11px;color:var(--muted)}
.gr-st{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.gr-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--border)}.gr-row:first-child{border-top:0}
.gr-seg{display:flex;gap:4px}.gr-seg button{width:38px;height:38px;border-radius:10px;border:1px solid var(--border);background:#fff;font-weight:800;cursor:pointer;color:var(--muted)}
.gr-seg button.on.H{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}.gr-seg button.on.S{background:var(--info-bg);color:var(--info);border-color:var(--info)}
.gr-seg button.on.I{background:var(--warn-bg);color:var(--warn);border-color:var(--warn)}.gr-seg button.on.A{background:var(--bad-bg);color:var(--bad);border-color:var(--bad)}
.gr-bar{position:sticky;bottom:72px;background:#fff;border:1px solid var(--border);border-radius:14px;box-shadow:var(--sh2);padding:10px 12px;display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:12px;z-index:5}
@media(min-width:900px){.gr-bar{bottom:12px}}
.gr-nil{width:76px;text-align:center;height:38px}.gr-warn{background:var(--warn-bg);color:var(--warn);border-radius:12px;padding:10px 12px;font-size:13px}
.gr-bad{background:var(--bad-bg);color:var(--bad);border-radius:12px;padding:10px 12px;font-size:13px}
.gr-mat{min-width:640px}.gr-mat td.n{text-align:center;font-weight:600}.gr-low{color:var(--bad)}`;
    document.head.appendChild(s);
  }
  const first = n => String(n || '').split(' ')[0];
  const ST = { Hadir: ['H', 'Hadir'], Sakit: ['S', 'Sakit'], Izin: ['I', 'Izin'], Alpa: ['A', 'Alpa'] };
  const JTONE = { Draft: 'mut', 'Menunggu Verifikasi': 'warn', Terverifikasi: 'ok', Revisi: 'bad' };
  const qs = o => Object.keys(o).filter(k => o[k] !== '' && o[k] != null);
  const sesiPar = s => ({ tanggal: s.tanggal, jam: s.jam, kelasId: s.kelasId, mapelId: s.mapelId });
  const skel = () => UI.skel(1, true) + UI.skel(4);

  function sesiCard(s, tanggal, ctx) {
    const aksi = `<div class="row wrap mt8"><button class="btn sm ${s.absenSudah ? '' : 'pri'}" data-ab="${esc(JSON.stringify({ tanggal, jam: s.jam, kelasId: s.kelasId, mapelId: s.mapelId }))}">${ic('fact_check', 'ic-sm')} Absensi</button>
      <button class="btn sm ${s.jurnalId ? '' : 'pri'}" data-jr="${esc(JSON.stringify({ tanggal, jam: s.jam, kelasId: s.kelasId, mapelId: s.mapelId }))}">${ic('edit_note', 'ic-sm')} ${s.jurnalId ? 'Buka Jurnal' : 'Isi Jurnal'}</button></div>`;
    return `<div class="gr-sesi"><div class="gr-jam">Jam ${esc(s.jam)}<small>${esc(s.mulai)}–${esc(s.selesai)}</small></div>
      <div class="grow"><b>${esc(s.mapelNama)}</b><div class="small muted">${esc(s.kelasNama)}${s.ruang ? ' · ' + esc(s.ruang) : ''}</div>
      <div class="gr-st">${s.absenSudah ? badge('Absensi terisi', 'ok') : badge('Absensi belum', 'warn')}${s.jurnalId ? badge('Jurnal: ' + s.jurnalStatus, JTONE[s.jurnalStatus]) : badge('Jurnal belum', 'warn')}</div>${aksi}</div></div>`;
  }
  function bindSesi(el, ctx) {
    UI.on(el, 'click', '[data-ab]', b => ctx.go('absensi', JSON.parse(b.dataset.ab)));
    UI.on(el, 'click', '[data-jr]', b => ctx.go('jurnal', JSON.parse(b.dataset.jr)));
  }

  /* ---------- BERANDA ---------- */
  function beranda(el, p, ctx) {
    el.innerHTML = skel();
    const draw = d => {
      const b = d.bulan || {};
      el.innerHTML = `${UI.hero('Halo, ' + first(d.nama) + ' 👋', UI.tgl(d.tanggal, 'hari'))}${UI.profileCard(ctx.me, 'Guru Mapel' + (d.mapel ? ' · ' + d.mapel : ''))}
      ${d.efektif ? '' : `<div class="infobar mb16">${ic('event_busy')}<span>Hari ini bukan hari efektif${d.ketHari ? ' (' + esc(d.ketHari) + ')' : ''}.</span></div>`}
      <div class="tiles mb16">${UI.tile('fact_check', 'Absensi Jam', 'mint', 'absensi')}${UI.tile('edit_note', 'Jurnal Mengajar', 'sky', 'riwayat')}${UI.tile('grade', 'Penilaian', 'peach', 'nilai')}${UI.tile('lightbulb', 'Referensi TP/ATP', 'lav', 'tp')}</div>
      <h3 class="mb8">Statistik Jurnal Bulan Ini</h3><div class="stats s4 mb16">${UI.stat(b.Terverifikasi || 0, 'Terverifikasi', 'mint')}${UI.stat(b['Menunggu Verifikasi'] || 0, 'Menunggu', 'peach')}${UI.stat(b.Revisi || 0, 'Revisi', 'rose')}${UI.stat(d.draft || 0, 'Draf', 'sky')}</div>
      ${d.revisi && d.revisi.length ? `<div class="card mb16"><h3>${ic('undo', 'ic-sm')} Perlu direvisi</h3><div class="list">${d.revisi.map(j => `<div class="li click" data-rv="${esc(JSON.stringify({ tanggal: j.tanggal, jam: j.jam, kelasId: j.kelasId, mapelId: j.mapelId, jurnalId: j.jurnalId }))}"><div class="grow"><b>${esc(j.materi)}</b><div class="small muted">${esc(j.kelasNama)} · ${UI.tgl(j.tanggal, 'pendek')}</div><div class="small" style="color:var(--bad)">${esc(j.catatanVerval || '')}</div></div>${ic('chevron_right')}</div>`).join('')}</div></div>` : ''}
      <div class="row between mb8"><h3>Jadwal Hari Ini</h3>${d.sesiBelumJurnal ? badge(d.sesiBelumJurnal + ' jurnal belum', 'warn') : ''}</div>
      <div class="list" id="grS">${d.sesi.length ? d.sesi.map(s => sesiCard(s, d.tanggal, ctx)).join('') : UI.empty('event_available', 'Tidak ada jam mengajar hari ini')}</div>`;
    };
    API.swr('guru.beranda', {}, draw);
    bindSesi(el, ctx);
    UI.on(el, 'click', '[data-rv]', b => ctx.go('jurnal', JSON.parse(b.dataset.rv)));
  }

  /* ---------- JADWAL ---------- */
  function jadwal(el, p, ctx) {
    let tgl = p.tanggal || UI.today();
    el.innerHTML = `<div class="card mb16"><div class="field" style="margin:0"><label>Tanggal</label><input type="date" id="grT" value="${tgl}"></div></div><div id="grJ">${skel()}</div>`;
    const load = () => API.swr('guru.jadwal', { tanggal: tgl }, d => {
      document.getElementById('grJ').innerHTML = `<h3 class="mb8">${UI.tgl(d.tanggal, 'hari')} ${d.efektif ? '' : badge(d.ketHari || 'Bukan hari efektif', 'warn')}</h3>
        <div class="list mb16">${d.sesi.length ? d.sesi.map(s => sesiCard(s, d.tanggal, ctx)).join('') : UI.empty('event_available', 'Tidak ada jam mengajar')}</div>
        <h3 class="mb8">Jadwal Mingguan</h3>${d.minggu.length ? d.minggu.map(h => `<div class="card mb8"><b>${esc(h.hari)}</b>${h.jam.map(j => `<div class="gr-row"><span class="badge b-info">Jam ${esc(j.jam)}</span><div class="grow"><b>${esc(j.mapelNama)}</b> · ${esc(j.kelasNama)}</div><span class="small muted">${esc(j.mulai)}–${esc(j.selesai)}</span></div>`).join('')}</div>`).join('') : UI.empty('calendar_month', 'Belum ada jadwal', 'Hubungi admin untuk penugasan mengajar.')}`;
    });
    document.getElementById('grT').onchange = e => { tgl = e.target.value || UI.today(); load(); };
    bindSesi(el, ctx); load();
  }

  /* ---------- ABSENSI JAM ---------- */
  function absensi(el, p, ctx) {
    if (!p.kelasId || !p.mapelId || !p.jam) return pilihSesi(el, p, ctx, 'absensi', 'Pilih sesi untuk absensi jam pelajaran');
    el.innerHTML = skel();
    let d = null, st = {}, cat = {};
    const sum = () => { const c = { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 }; d.siswa.forEach(s => c[st[s.siswaId]]++); return c; };
    const upd = () => { const c = sum(); document.getElementById('grSum').innerHTML = `<span class="badge b-ok">H ${c.Hadir}</span> <span class="badge b-info">S ${c.Sakit}</span> <span class="badge b-warn">I ${c.Izin}</span> <span class="badge b-bad">A ${c.Alpa}</span>`; };
    API.get('absenjam.muat', { tanggal: p.tanggal || UI.today(), jam: p.jam, kelasId: p.kelasId, mapelId: p.mapelId }, { ttl: 0 }).then(r => {
      d = r; d.siswa.forEach(s => { st[s.siswaId] = s.status; cat[s.siswaId] = s.catatan || ''; });
      el.innerHTML = `<div class="card mb16"><div class="row between wrap"><div><h3>${esc(d.mapelNama)} · ${esc(d.kelasNama)}</h3><div class="small muted">${UI.tgl(d.tanggal, 'hari')} · Jam ${esc(d.jam)} (${esc(d.mulai)}–${esc(d.selesai)})</div></div>${d.sudahDisimpan ? badge('Sudah disimpan', 'ok') : badge('Belum disimpan', 'warn')}</div>
        <div class="row wrap mt8"><button class="btn sm" id="grAll">${ic('done_all', 'ic-sm')} Semua Hadir</button><span id="grSum" class="row"></span></div>
        <div class="small muted mt8">Status awal terisi otomatis dari scan pagi & izin disetujui. Ketuk H/S/I/A untuk mengubah.</div></div>
        <div class="card"><div id="grL">${d.siswa.map((s, i) => `<div class="gr-row" data-s="${s.siswaId}"><span class="small muted" style="width:22px">${i + 1}</span><div class="grow"><b>${esc(s.nama)}</b><div class="small muted">${s.scan ? 'Scan: ' + esc(s.scan) + (s.waktuScan ? ' ' + s.waktuScan : '') : 'Belum scan pagi'}${s.izin ? ' · izin disetujui' : ''}</div></div>
          <div class="gr-seg">${Object.keys(ST).map(k => `<button class="${ST[k][0]}${st[s.siswaId] === k ? ' on' : ''}" data-k="${k}" aria-label="${k}">${ST[k][0]}</button>`).join('')}</div></div>`).join('')}</div></div>
        <div class="gr-bar"><button class="btn" id="grJr">${ic('edit_note', 'ic-sm')} Jurnal</button><button class="btn pri grow" id="grSave">${ic('save', 'ic-sm')} Simpan Absensi</button></div>`;
      upd();
      UI.on(el, 'click', '.gr-seg button', b => { const row = b.closest('[data-s]'), id = row.dataset.s; st[id] = b.dataset.k; row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); upd(); });
      document.getElementById('grAll').onclick = () => { d.siswa.forEach(s => { if (!s.izin) st[s.siswaId] = 'Hadir'; }); el.querySelectorAll('[data-s]').forEach(row => row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.k === st[row.dataset.s]))); upd(); };
      document.getElementById('grJr').onclick = () => ctx.go('jurnal', { tanggal: d.tanggal, jam: d.jam, kelasId: d.kelasId, mapelId: d.mapelId });
      document.getElementById('grSave').onclick = async e => {
        const r2 = await UI.busy(e.currentTarget, API.write('absenjam.simpan', { tanggal: d.tanggal, jam: d.jam, kelasId: d.kelasId, mapelId: d.mapelId, items: d.siswa.map(s => ({ siswaId: s.siswaId, status: st[s.siswaId], catatan: cat[s.siswaId] })) }));
        if (!r2) return;
        UI.toast(r2.flagged ? 'Tersimpan. ' + r2.flagged + ' ketidaksesuaian dengan scan pagi ditandai.' : 'Absensi tersimpan.', r2.flagged ? 'warn' : 'ok');
        const m = UI.modal({ judul: 'Absensi tersimpan', isi: `<p>H ${r2.rekap.Hadir} · S ${r2.rekap.Sakit} · I ${r2.rekap.Izin} · A ${r2.rekap.Alpa}</p><p class="muted small">Lanjutkan mengisi jurnal mengajar untuk sesi ini?</p>`, aksi: [{ label: 'Nanti', klik: () => ctx.go('beranda') }, { label: 'Isi Jurnal', kelas: 'pri', klik: () => ctx.go('jurnal', { tanggal: d.tanggal, jam: d.jam, kelasId: d.kelasId, mapelId: d.mapelId }) }] });
      };
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat absensi', e.message));
  }

  /* pemilih sesi (tanpa parameter) */
  function pilihSesi(el, p, ctx, tujuan, judul) {
    let tgl = p.tanggal || UI.today();
    el.innerHTML = `<div class="card mb16"><h3>${esc(judul)}</h3><div class="field" style="margin:8px 0 0"><label>Tanggal</label><input type="date" id="grT" value="${tgl}" max="${UI.today()}"></div></div><div id="grJ">${skel()}</div>`;
    const load = () => API.swr('guru.jadwal', { tanggal: tgl }, d => {
      document.getElementById('grJ').innerHTML = d.sesi.length ? `<div class="list">${d.sesi.map(s => sesiCard(s, d.tanggal, ctx)).join('')}</div>` : UI.empty('event_available', 'Tidak ada jam mengajar pada tanggal ini');
    });
    document.getElementById('grT').onchange = e => { tgl = e.target.value || UI.today(); load(); };
    bindSesi(el, ctx); load();
  }

  /* ---------- JURNAL (form) ---------- */
  function jurnal(el, p, ctx) {
    if (!p.kelasId || !p.mapelId || !p.jam) return pilihSesi(el, p, ctx, 'jurnal', 'Pilih sesi untuk mengisi jurnal mengajar');
    el.innerHTML = skel();
    const par = { tanggal: p.tanggal || UI.today(), jam: p.jam, kelasId: p.kelasId, mapelId: p.mapelId };
    API.get('absenjam.muat', par, { ttl: 0 }).then(async m => {
      const jid = p.jurnalId || m.jurnalId; let j = null;
      if (jid) j = await API.get('jurnal.detail', { jurnalId: jid }, { ttl: 0 });
      const edit = !j || j.bisaUbah, hadirR = j ? j.kehadiran : null;
      const c = { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 }; if (!hadirR) m.siswa.forEach(s => c[s.status]++);
      const rk = hadirR || { Hadir: c.Hadir, Sakit: c.Sakit, Izin: c.Izin, Alpa: c.Alpa, total: m.sudahDisimpan ? m.siswa.length : 0 };
      el.innerHTML = `<div class="card mb16"><div class="row between wrap"><div><h3>${esc(m.mapelNama)} · ${esc(m.kelasNama)}</h3><div class="small muted">${UI.tgl(m.tanggal, 'hari')} · Jam ${esc(m.jam)} (${esc(m.mulai)}–${esc(m.selesai)})</div></div>${j ? badge(j.status, JTONE[j.status]) : badge('Baru', 'info')}</div></div>
        ${j && j.status === 'Revisi' ? `<div class="gr-bad mb16"><b>Catatan Waka:</b> ${esc(j.catatanVerval || '-')}</div>` : ''}
        ${m.sudahDisimpan ? '' : `<div class="gr-warn mb16">${ic('info', 'ic-sm')} Absensi jam ini belum disimpan. <a href="#/absensi?${new URLSearchParams(par)}">Isi absensi dulu</a></div>`}
        <div class="card mb16"><div class="stats s4">${UI.stat(rk.Hadir, 'Hadir', 'mint')}${UI.stat(rk.Sakit, 'Sakit', 'sky')}${UI.stat(rk.Izin, 'Izin', 'peach')}${UI.stat(rk.Alpa, 'Alpa', 'rose')}</div></div>
        <form id="grF" class="card">${UI.fields([{ label: 'Materi pembelajaran', name: 'materi', value: j ? j.materi : '', required: true, placeholder: 'mis. Persamaan kuadrat — rumus ABC' }, { label: 'Kegiatan pembelajaran', name: 'kegiatan', type: 'textarea', value: j ? j.kegiatan : '', required: true, placeholder: 'Ringkas kegiatan inti, metode, dan media.' }, { label: 'Catatan / kendala (opsional)', name: 'catatan', type: 'textarea', value: j ? j.catatan : '' }])}
        ${edit ? `<div class="row wrap"><button type="button" class="btn grow" id="grDr">${ic('save', 'ic-sm')} Simpan Draf</button><button type="button" class="btn pri grow" id="grKi">${ic('send', 'ic-sm')} Kirim Verifikasi</button></div>` : `<div class="gr-warn">Jurnal berstatus ${esc(j.status)} dan tidak dapat diubah.</div>`}</form>
        ${j && j.log && j.log.length ? `<div class="card mt16"><h3>Riwayat verifikasi</h3>${j.log.map(l => `<div class="gr-row"><div class="grow"><b>${esc(l.aksi)}</b><div class="small muted">${esc(l.catatan || '')}</div></div><span class="small muted">${esc(String(l.waktu).replace('T', ' ').slice(0, 16))}</span></div>`).join('')}</div>` : ''}`;
      if (!edit) { el.querySelectorAll('input,textarea').forEach(x => x.disabled = true); return; }
      const simpan = async (kirim, btn) => {
        const f = UI.formData(document.getElementById('grF'));
        if (!f.materi) return UI.toast('Materi wajib diisi.', 'err');
        if (kirim && !f.kegiatan) return UI.toast('Kegiatan wajib diisi sebelum dikirim.', 'err');
        const r = await UI.busy(btn, API.write(kirim ? 'jurnal.simpan' : 'jurnal.draft', Object.assign({ jurnalId: jid || '', kirim }, par, f)));
        if (!r) return;
        UI.toast(kirim ? 'Jurnal dikirim untuk verifikasi.' : 'Draf tersimpan.');
        if (r.absensiBelum) UI.toast('Ingat: absensi jam ini belum diisi.', 'warn');
        ctx.go(kirim ? 'riwayat' : 'jurnal', kirim ? {} : Object.assign({}, par, { jurnalId: r.jurnalId }));
      };
      document.getElementById('grDr').onclick = e => simpan(false, e.currentTarget);
      document.getElementById('grKi').onclick = e => simpan(true, e.currentTarget);
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat jurnal', e.message));
  }

  /* ---------- JURNAL SAYA (riwayat) ---------- */
  function riwayat(el, p, ctx) {
    let filter = p.status || '';
    el.innerHTML = `<div class="chips mb16" id="grC"></div><div id="grR">${skel()}</div><button class="fab" id="grNew" aria-label="Jurnal baru">${ic('add')}</button>`;
    let data = null;
    const draw = () => {
      const h = data.hitung, tabs = [['', 'Semua', Object.values(h).reduce((a, b) => a + b, 0)], ['Draft', 'Draf', h.Draft], ['Menunggu Verifikasi', 'Menunggu', h['Menunggu Verifikasi']], ['Revisi', 'Revisi', h.Revisi], ['Terverifikasi', 'Terverifikasi', h.Terverifikasi]];
      document.getElementById('grC').innerHTML = tabs.map(t => `<span class="chip ${filter === t[0] ? 'on' : ''}" data-f="${t[0]}">${t[1]} (${t[2] || 0})</span>`).join('');
      const items = data.items.filter(j => !filter || j.status === filter);
      document.getElementById('grR').innerHTML = items.length ? `<div class="list">${items.map(j => `<div class="li click" data-id="${j.jurnalId}"><div class="grow"><b class="ellipsis">${esc(j.materi || '(tanpa materi)')}</b><div class="small muted">${UI.tgl(j.tanggal, 'pendek')} · Jam ${esc(j.jam)} · ${esc(j.kelasNama)} · ${esc(j.mapelNama)}</div>${j.status === 'Revisi' ? `<div class="small" style="color:var(--bad)">${esc(j.catatanVerval)}</div>` : ''}</div>${badge(j.status, JTONE[j.status])}</div>`).join('')}</div>` : UI.empty('menu_book', 'Belum ada jurnal', 'Ketuk + untuk membuat jurnal dari jadwal hari ini.');
    };
    API.swr('jurnal.riwayat', {}, d => { data = d; draw(); });
    UI.on(el, 'click', '[data-f]', c => { filter = c.dataset.f; draw(); });
    UI.on(el, 'click', '[data-id]', async c => {
      const j = data.items.find(x => x.jurnalId === c.dataset.id);
      if (j.status === 'Draft' || j.status === 'Revisi') return ctx.go('jurnal', { tanggal: j.tanggal, jam: j.jam, kelasId: j.kelasId, mapelId: j.mapelId, jurnalId: j.jurnalId });
      const d = await UI.busy(null, API.get('jurnal.detail', { jurnalId: j.jurnalId }, { ttl: 0 })); if (!d) return;
      UI.modal({ judul: 'Detail Jurnal', isi: `<dl class="kv"><dt>Tanggal</dt><dd>${UI.tgl(d.tanggal, 'hari')}</dd><dt>Kelas · Jam</dt><dd>${esc(d.kelasNama)} · ${esc(d.jam)}</dd><dt>Mapel</dt><dd>${esc(d.mapelNama)}</dd><dt>Materi</dt><dd>${esc(d.materi)}</dd><dt>Kegiatan</dt><dd>${esc(d.kegiatan)}</dd><dt>Catatan</dt><dd>${esc(d.catatan || '-')}</dd><dt>Status</dt><dd>${badge(d.status, JTONE[d.status])}</dd><dt>Kehadiran</dt><dd>H ${d.kehadiran.Hadir} · S ${d.kehadiran.Sakit} · I ${d.kehadiran.Izin} · A ${d.kehadiran.Alpa}</dd></dl>` });
    });
    document.getElementById('grNew').onclick = () => ctx.go('jurnal');
  }

  /* ---------- PENILAIAN ---------- */
  function nilai(el, p, ctx) {
    let sel = p.k || '', tab = 'asesmen';
    el.innerHTML = skel();
    API.swr('asesmen.daftar', {}, d => {
      if (!d.opsi.length) { el.innerHTML = UI.empty('school', 'Belum ada penugasan mengajar', 'Hubungi admin untuk menetapkan mapel & kelas.'); return; }
      if (!sel || !d.opsi.find(o => o.kelasId + '|' + o.mapelId === sel)) sel = d.opsi[0].kelasId + '|' + d.opsi[0].mapelId;
      const [kid, mid] = sel.split('|'), o = d.opsi.find(x => x.kelasId === kid && x.mapelId === mid);
      const list = d.asesmen.filter(a => a.kelasId === kid && a.mapelId === mid);
      el.innerHTML = `<div class="card mb16"><div class="field" style="margin:0"><label>Mapel & kelas · Semester ${esc(d.semester)} ${esc(d.ta)}</label><select id="grSel">${d.opsi.map(x => `<option value="${x.kelasId}|${x.mapelId}"${x.kelasId + '|' + x.mapelId === sel ? ' selected' : ''}>${esc(x.mapelNama)} — ${esc(x.kelasNama)} (KKM ${x.kkm})</option>`).join('')}</select></div></div>
        <div class="tabs" id="grTb"></div><div id="grBd"></div>`;
      document.getElementById('grSel').onchange = e => { sel = e.target.value; ctx.go('nilai', { k: sel }); };
      const body = document.getElementById('grBd');
      const showAsesmen = () => {
        body.innerHTML = `<div class="row between mb8"><h3>Asesmen</h3><button class="btn pri sm" id="grAdd">${ic('add', 'ic-sm')} Asesmen Baru</button></div>${list.length ? `<div class="list">${list.map(a => `<div class="li click" data-a="${a.id}"><span class="badge b-info" style="min-width:48px;justify-content:center">${esc(a.jenis)}</span><div class="grow"><b>${UI.tgl(a.tanggal, 'pendek')}</b><div class="small muted">${a.terisi} nilai terisi${a.rata != null ? ' · rata-rata ' + a.rata : ''}${a.ket ? ' · ' + esc(a.ket) : ''}</div></div>${a.terkunci ? badge('Dikunci', 'ok') : ''}${ic('chevron_right')}</div>`).join('')}</div>` : UI.empty('assignment', 'Belum ada asesmen', 'Buat asesmen (AH/ATS/AAS/AAT) lalu isi nilai mentah siswa.')}`;
        document.getElementById('grAdd').onclick = () => {
          const m = UI.modal({ judul: 'Asesmen Baru', isi: `<form id="grAF">${UI.fields([{ label: 'Jenis', name: 'jenis', type: 'select', options: d.jenis }, { label: 'Tanggal', name: 'tanggal', type: 'date', value: UI.today() }, { label: 'Keterangan (opsional)', name: 'ket', placeholder: 'mis. Bab 3 Trigonometri' }])}</form>`, aksi: [{ label: 'Batal' }, { label: 'Buat & Isi Nilai', kelas: 'pri', klik: async () => { const r = await API.write('asesmen.buat', Object.assign({ kelasId: kid, mapelId: mid }, UI.formData(m.body))); ctx.go('nilai-input', { id: r.id }); } }] });
        };
        UI.on(body, 'click', '[data-a]', c => ctx.go('nilai-input', { id: c.dataset.a }));
      };
      const showRekap = () => {
        body.innerHTML = UI.skel(4);
        API.get('nilai.ringkas', { kelasId: kid, mapelId: mid }).then(r => {
          const kolom = r.kolom, cell = (n, kkm) => n == null ? '<span class="muted">–</span>' : n.ikut === false ? '<span class="muted">TI</span>' : n.v == null ? '–' : `<span class="${n.v < kkm && !(n.r != null && n.r >= kkm) ? 'gr-low' : ''}">${n.v}${n.r != null ? ' <small>(R ' + n.r + ')</small>' : ''}</span>`;
          body.innerHTML = `<div class="stats s4 mb16">${UI.stat(r.statistik.rata == null ? '-' : r.statistik.rata, 'Rata-rata', 'mint')}${UI.stat(r.statistik.tertinggi == null ? '-' : r.statistik.tertinggi, 'Tertinggi', 'sky')}${UI.stat(r.statistik.terendah == null ? '-' : r.statistik.terendah, 'Terendah', 'peach')}${UI.stat(r.statistik.belumTuntas, 'Di bawah KKM ' + r.kkm, 'rose')}</div>
            ${r.kolom.length ? `<div class="tbl-wrap"><table class="tbl gr-mat"><thead><tr><th>Nama</th>${kolom.map(k => `<th class="center">${esc(k.jenis)}</th>`).join('')}<th class="center">Rata</th></tr></thead><tbody>${r.siswa.map(s => `<tr><td>${esc(s.nama)}</td>${kolom.map(k => `<td class="n">${cell(s.nilai[k.id], r.kkm)}</td>`).join('')}<td class="n b ${s.rata != null && s.rata < r.kkm ? 'gr-low' : ''}">${s.rata == null ? '–' : s.rata}</td></tr>`).join('')}</tbody></table></div><div class="small muted mt8">TI = tidak ikut · R = nilai remedial · merah = di bawah KKM. Nilai yang ditampilkan adalah nilai mentah.</div>` : UI.empty('table_chart', 'Belum ada nilai')}`;
        }).catch(e => body.innerHTML = UI.empty('error', 'Gagal', e.message));
      };
      UI.tabs(document.getElementById('grTb'), [{ id: 'asesmen', label: 'Asesmen' }, { id: 'rekap', label: 'Rekap Kelas' }], tab, t => { tab = t; t === 'asesmen' ? showAsesmen() : showRekap(); });
      tab === 'asesmen' ? showAsesmen() : showRekap();
    });
  }

  function nilaiInput(el, p, ctx) {
    if (!p.id) return ctx.go('nilai');
    el.innerHTML = skel();
    API.get('nilai.muat', { asesmenId: p.id }, { ttl: 0 }).then(d => {
      const v = {}; d.siswa.forEach(s => v[s.siswaId] = { nilai: s.nilai, ikut: s.ikut, remedial: s.remedial });
      const lock = d.terkunci;
      el.innerHTML = `<div class="card mb16"><div class="row between wrap"><div><h3>${esc(d.jenis)} · ${esc(d.mapelNama)} · ${esc(d.kelasNama)}</h3><div class="small muted">${UI.tgl(d.tanggal)} · KKM ${d.kkm} · nilai mentah 0–100${d.ket ? ' · ' + esc(d.ket) : ''}</div></div>${lock ? badge('Dikunci Waka', 'ok') : badge('Terbuka', 'info')}</div></div>
        ${lock ? `<div class="gr-warn mb16">${ic('lock', 'ic-sm')} Periode ini dikunci permanen oleh Waka Kurikulum. Nilai hanya dapat dilihat.</div>` : ''}
        <div class="card"><div id="grN">${d.siswa.map((s, i) => `<div class="gr-row" data-s="${s.siswaId}"><span class="small muted" style="width:22px">${i + 1}</span><div class="grow"><b>${esc(s.nama)}</b><div class="small muted" data-t></div></div>
          <label class="small row" style="gap:4px"><input type="checkbox" data-i ${s.ikut === 'Tidak Ikut' ? 'checked' : ''} ${lock ? 'disabled' : ''}> TI</label>
          <input class="inp gr-nil" data-n inputmode="decimal" placeholder="Nilai" value="${esc(s.nilai)}" ${lock ? 'disabled' : ''}>
          <input class="inp gr-nil" data-r inputmode="decimal" placeholder="Remed." value="${esc(s.remedial)}" style="${s.nilai !== '' && Number(s.nilai) < d.kkm ? '' : 'display:none'}" ${lock ? 'disabled' : ''}></div>`).join('')}</div></div>
        ${lock ? '' : `<div class="gr-bar"><span class="small muted" id="grCnt"></span><button class="btn pri" id="grSv">${ic('save', 'ic-sm')} Simpan Nilai</button></div>`}`;
      const refresh = row => {
        const id = row.dataset.s, n = row.querySelector('[data-n]'), r = row.querySelector('[data-r]'), ti = row.querySelector('[data-i]').checked;
        v[id] = { nilai: n.value.trim(), ikut: ti ? 'Tidak Ikut' : 'Ikut', remedial: r.value.trim() };
        n.disabled = r.disabled = ti || lock; if (ti) { n.value = ''; r.value = ''; v[id].nilai = ''; v[id].remedial = ''; }
        const nv = v[id].nilai === '' ? null : Number(v[id].nilai), t = row.querySelector('[data-t]');
        const bad = v[id].nilai !== '' && (isNaN(nv) || nv < 0 || nv > 100); n.style.borderColor = bad ? 'var(--bad)' : '';
        const kurang = nv !== null && !isNaN(nv) && nv < d.kkm; r.style.display = kurang ? '' : 'none';
        t.textContent = ti ? 'Tidak ikut' : nv === null ? '' : bad ? 'Nilai harus 0–100' : nv >= d.kkm ? 'Tuntas' : (v[id].remedial !== '' && Number(v[id].remedial) >= d.kkm ? 'Tuntas setelah remedial' : 'Di bawah KKM');
        t.style.color = bad || (kurang && !(v[id].remedial !== '' && Number(v[id].remedial) >= d.kkm)) ? 'var(--bad)' : 'var(--ok)';
        const filled = Object.values(v).filter(x => x.nilai !== '' || x.ikut === 'Tidak Ikut').length; const c = document.getElementById('grCnt'); if (c) c.textContent = filled + '/' + d.siswa.length + ' terisi';
      };
      el.querySelectorAll('[data-s]').forEach(refresh);
      UI.on(el, 'input', '[data-n],[data-r]', x => refresh(x.closest('[data-s]')));
      UI.on(el, 'change', '[data-i]', x => refresh(x.closest('[data-s]')));
      const sv = document.getElementById('grSv'); if (!sv) return;
      sv.onclick = async () => {
        for (const id in v) { for (const k of ['nilai', 'remedial']) { const x = v[id][k]; if (x !== '' && !(isFinite(Number(x)) && Number(x) >= 0 && Number(x) <= 100)) return UI.toast('Ada nilai di luar 0–100.', 'err'); } }
        const r = await UI.busy(sv, API.write('nilai.simpan', { asesmenId: d.asesmenId, items: Object.keys(v).map(id => ({ siswaId: id, nilai: v[id].nilai, ikut: v[id].ikut, remedial: v[id].remedial })) }));
        if (r) { UI.toast('Nilai tersimpan.'); ctx.go('nilai', { k: d.kelasId + '|' + d.mapelId }); }
      };
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat nilai', e.message));
  }

  Pages.register('GURU', [
    { id: 'beranda', title: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'jadwal', title: 'Jadwal Mengajar', short: 'Jadwal', icon: 'calendar_month', bottom: true, render: jadwal },
    { id: 'absensi', title: 'Absensi Jam Pelajaran', icon: 'fact_check', render: absensi },
    { id: 'jurnal', title: 'Jurnal Mengajar', icon: 'edit_note', sembunyi: true, render: jurnal },
    { id: 'riwayat', title: 'Jurnal Saya', short: 'Jurnal', icon: 'menu_book', bottom: true, render: riwayat },
    { id: 'nilai', title: 'Penilaian', short: 'Nilai', icon: 'grade', bottom: true, render: nilai },
    { id: 'nilai-input', title: 'Input Nilai', icon: 'edit', sembunyi: true, render: nilaiInput }
  ]);
})();

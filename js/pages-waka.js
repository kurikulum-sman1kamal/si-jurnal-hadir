/* pages-waka.js — Portal Waka Kurikulum: beranda, antrean verval, detail/revisi, kelengkapan KBM, periode nilai. Juga SJChart (grafik SVG ringan). */
(() => {
  const { esc, ic } = UI;
  if (!document.getElementById('wk-css')) { const s = document.createElement('style'); s.id = 'wk-css'; s.textContent = `
  .wk-bar{display:flex;align-items:flex-end;gap:6px;height:140px}.wk-bar div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:10px;color:var(--muted)}
  .wk-bar i{display:block;width:100%;max-width:26px;background:var(--primary);border-radius:6px 6px 0 0;min-height:2px}
  .wk-sel{position:sticky;bottom:72px;z-index:15;background:var(--infobar);color:#fff;border-radius:14px;padding:10px 14px;display:flex;gap:10px;align-items:center;margin-top:12px}
  @media(min-width:900px){.wk-sel{bottom:12px}}
  .wk-j{display:flex;gap:10px;align-items:flex-start}.wk-j input[type=checkbox]{width:20px;height:20px;margin-top:2px;accent-color:var(--primary)}
  .wk-row{display:flex;justify-content:space-between;gap:8px}.wk-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;margin-top:8px}.wk-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px}
  .wk-hbar{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12px}.wk-hbar .n{width:110px;flex:none}.wk-hbar .t{flex:1;height:10px;background:#E5E7EB;border-radius:9px;overflow:hidden}.wk-hbar .t i{display:block;height:100%;background:var(--primary)}.wk-hbar b{width:38px;text-align:right}`; document.head.appendChild(s); }

  /* ---- grafik SVG sederhana ---- */
  window.SJChart = {
    donut(items, ukuran) { const U = ukuran || 140, r = U / 2 - 12, c = 2 * Math.PI * r, tot = items.reduce((a, b) => a + b.v, 0) || 1; let off = 0;
      const arcs = items.map(i => { const l = c * i.v / tot, s = `<circle cx="${U / 2}" cy="${U / 2}" r="${r}" fill="none" stroke="${i.c}" stroke-width="18" stroke-dasharray="${l} ${c - l}" stroke-dashoffset="${-off}" transform="rotate(-90 ${U / 2} ${U / 2})"/>`; off += l; return s; }).join('');
      return `<svg viewBox="0 0 ${U} ${U}" width="${U}" height="${U}" role="img"><circle cx="${U / 2}" cy="${U / 2}" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="18"/>${arcs}</svg>`; },
    line(pts, o) { o = o || {}; const W = 320, H = 130, P = 22; if (!pts.length) return ''; const mx = o.max || Math.max(100, ...pts.map(p => p.v)), mn = o.min != null ? o.min : 0;
      const X = i => P + (W - 2 * P) * (pts.length === 1 ? .5 : i / (pts.length - 1)), Y = v => H - P - (H - 2 * P) * (v - mn) / ((mx - mn) || 1);
      const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
      const dots = pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3.5" fill="#4C9A1F"><title>${esc(p.l)}: ${p.v}%</title></circle>`).join('');
      const lab = pts.map((p, i) => (i % Math.ceil(pts.length / 6) === 0 || i === pts.length - 1) ? `<text x="${X(i)}" y="${H - 5}" font-size="9" text-anchor="middle" fill="#6B7280">${esc(p.l)}</text>` : '').join('');
      return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img"><path d="M${P} ${Y(mx)}H${W - P}M${P} ${Y((mx + mn) / 2)}H${W - P}M${P} ${Y(mn)}H${W - P}" stroke="#E5E7EB" fill="none"/><path d="${d}" fill="none" stroke="#4C9A1F" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lab}<text x="2" y="${Y(mx) + 3}" font-size="9" fill="#6B7280">${mx}</text><text x="2" y="${Y(mn) + 3}" font-size="9" fill="#6B7280">${mn}</text></svg>`; },
    bars(items, max) { const m = max || Math.max(1, ...items.map(i => i.v)); return `<div class="wk-bar">${items.map(i => `<div title="${esc(i.l)}: ${i.v}"><span>${i.v}</span><i style="height:${Math.round(i.v * 100 / m)}%;${i.c ? 'background:' + i.c : ''}"></i><span>${esc(i.l)}</span></div>`).join('')}</div>`; },
    hbars(items, max) { const m = max || Math.max(1, ...items.map(i => i.v)); return items.map(i => `<div class="wk-hbar"><span class="n ellipsis" title="${esc(i.l)}">${esc(i.l)}</span><span class="t"><i style="width:${Math.round(i.v * 100 / m)}%"></i></span><b>${i.v}</b></div>`).join(''); }
  };
  const ST_KBM = { 'Lengkap': 'ok', 'Jam Kosong': 'bad', 'Guru Tidak Hadir': 'bad', 'Belum Jurnal': 'warn', 'Berjalan': 'info', 'Belum Dimulai': 'mut' };
  const tglIni = UI.today;

  /* ---- Beranda ---- */
  function beranda(el, p, ctx) {
    el.innerHTML = UI.hero('Waka Kurikulum', UI.tgl(tglIni(), 'hari')) + UI.profileCard(ctx.me, 'Wakil Kepala Sekolah Bidang Kurikulum') + UI.skel(3, true);
    API.swr('waka.beranda', {}, (d) => {
      el.innerHTML = UI.hero('Halo, ' + d.nama.split(' ')[0], UI.tgl(d.tanggal, 'hari')) + UI.profileCard(ctx.me, 'Waka Kurikulum') +
        `<div class="stats mb16">${UI.stat(d.antrean, 'Menunggu verval', 'peach')}${UI.stat(d.terverifikasi, 'Terverifikasi', 'mint')}${UI.stat(d.revisi, 'Revisi', 'rose')}</div>
        <div class="tiles mb16">${UI.tile('fact_check', 'Antrean Verval', 'mint', 'verval')}${UI.tile('event_available', 'Cek Kelengkapan KBM', 'sky', 'kbm')}${UI.tile('lock_clock', 'Periode & Kunci Nilai', 'lav', 'periode')}${UI.tile('menu_book', 'Jam Kosong', 'peach', 'kbm')}</div>
        <div class="card mb16"><div class="wk-row"><h3>Kelengkapan KBM hari ini</h3><b>${d.kbm.persen}%</b></div>${UI.progress(d.kbm.persen)}<div class="small muted mt8">${d.kbm.efektif ? `${d.kbm.total} jam terjadwal · ${d.kbm.jamKosong} jam kosong · ${d.kbm.belumJurnal} belum jurnal · ${d.kbm.guruTidakHadir} guru tidak hadir` : 'Bukan hari efektif atau tidak ada jadwal.'}</div></div>
        <div class="infobar mb16">${ic('lock')}<div>${d.periode.dibuka} periode nilai terbuka · ${d.periode.dikunci} terkunci permanen</div></div>
        <h3 class="mb8">Jurnal menunggu verifikasi</h3>${d.terbaru.length ? `<div class="list">${d.terbaru.map(j => `<div class="li click" data-go="verval-detail?id=${j.id}">${ic('description')}<div class="grow"><b>${esc(j.mapel)} · ${esc(j.kelas)}</b><div class="small muted ellipsis">${esc(j.guru)} · ${esc(j.materi)}</div></div><span class="small muted">${UI.tgl(j.tanggal, 'pendek')}</span></div>`).join('')}</div>` : UI.empty('task_alt', 'Antrean bersih', 'Semua jurnal sudah diverifikasi.')}`;
      el.querySelectorAll('[data-go^="verval-detail"]').forEach(x => x.onclick = () => ctx.go('verval-detail', { id: x.dataset.go.split('=')[1] }));
    });
  }

  /* ---- Antrean verval ---- */
  function verval(el, p, ctx) {
    const S = { status: 'Menunggu', dari: '', sampai: '', guruId: '', kelasId: '', q: '', page: 1, sel: new Set() };
    el.innerHTML = `<div class="chips mb8" id="vSt"></div><div class="card flat mb16"><div class="grid g4"><div class="field"><label>Dari</label><input type="date" id="vDari"></div><div class="field"><label>Sampai</label><input type="date" id="vSampai"></div><div class="field"><label>Guru</label><select id="vGuru"><option value="">Semua guru</option></select></div><div class="field"><label>Kelas</label><select id="vKelas"><option value="">Semua kelas</option></select></div></div><input class="inp" id="vQ" placeholder="Cari guru / materi / mapel…"></div><div id="vList">${UI.skel(4, true)}</div><div id="vSel"></div>`;
    let last = null, filled = false;
    const load = () => API.swr('verval.antrean', { status: S.status, dari: S.dari || undefined, sampai: S.sampai || undefined, guruId: S.guruId, kelasId: S.kelasId, q: S.q, page: S.page }, d => { last = d; if (!filled) { filled = true; el.querySelector('#vDari').value = d.dari; el.querySelector('#vSampai').value = d.sampai; el.querySelector('#vGuru').innerHTML += d.guru.map(g => `<option value="${g.id}">${esc(g.nama)}</option>`).join(''); el.querySelector('#vKelas').innerHTML += d.kelas.map(g => `<option value="${g.id}">${esc(g.nama)}</option>`).join(''); } draw(d); });
    function draw(d) {
      el.querySelector('#vSt').innerHTML = ['Menunggu', 'Revisi', 'Terverifikasi', 'Semua'].map(s => `<button class="chip ${S.status === s ? 'on' : ''}" data-s="${s}">${s} (${d.hitung[s] || 0})</button>`).join('');
      const L = el.querySelector('#vList');
      if (!d.baris.length) L.innerHTML = UI.empty('task_alt', 'Tidak ada jurnal', 'Ubah filter untuk melihat jurnal lain.');
      else L.innerHTML = `<div class="list">${d.baris.map(j => `<div class="li wk-j">${j.status === 'Menunggu' ? `<input type="checkbox" data-c="${j.id}" ${S.sel.has(j.id) ? 'checked' : ''}>` : ''}<div class="grow click" data-d="${j.id}" style="cursor:pointer"><div class="wk-row"><b>${esc(j.mapel)} · ${esc(j.kelas)} · Jam ${esc(j.jam)}</b>${UI.badge(j.status)}</div><div class="small muted">${esc(j.guru)} · ${UI.tgl(j.tanggal, 'pendek')}</div><div class="ellipsis" style="margin-top:4px">${esc(j.materi)}</div></div></div>`).join('')}</div>` +
        (d.total > d.per ? `<div class="row between mt16"><button class="btn sm" data-pg="-1" ${S.page <= 1 ? 'disabled' : ''}>← Sebelumnya</button><span class="small muted">Hal ${d.page} / ${Math.ceil(d.total / d.per)}</span><button class="btn sm" data-pg="1" ${d.page * d.per >= d.total ? 'disabled' : ''}>Berikutnya →</button></div>` : '');
      selBar();
    }
    function selBar() { const n = S.sel.size, B = el.querySelector('#vSel'); B.innerHTML = n ? `<div class="wk-sel"><b class="grow">${n} dipilih</b><button class="btn sm" data-all>Pilih semua</button><button class="btn sm pri" data-ok>${ic('verified', 'ic-sm')} Verifikasi</button></div>` : ''; }
    UI.on(el, 'click', '[data-s]', b => { S.status = b.dataset.s; S.page = 1; S.sel.clear(); load(); });
    UI.on(el, 'click', '[data-d]', b => ctx.go('verval-detail', { id: b.dataset.d }));
    UI.on(el, 'click', '[data-pg]', b => { S.page += Number(b.dataset.pg); load(); });
    UI.on(el, 'change', '[data-c]', c => { c.checked ? S.sel.add(c.dataset.c) : S.sel.delete(c.dataset.c); selBar(); });
    UI.on(el, 'click', '[data-all]', () => { (last ? last.baris : []).filter(j => j.status === 'Menunggu').forEach(j => S.sel.add(j.id)); draw(last); });
    UI.on(el, 'click', '[data-ok]', async b => { if (!await UI.confirm(`Verifikasi ${S.sel.size} jurnal sekaligus?`, { ok: 'Verifikasi' })) return; const r = await UI.busy(b, API.write('verval.massal', { ids: [...S.sel] })); if (r) { UI.toast(`${r.diproses} jurnal terverifikasi.`); S.sel.clear(); load(); } });
    const f = UI.debounce(() => { S.page = 1; load(); }, 300);
    el.querySelector('#vDari').onchange = e => { S.dari = e.target.value; f(); }; el.querySelector('#vSampai').onchange = e => { S.sampai = e.target.value; f(); };
    el.querySelector('#vGuru').onchange = e => { S.guruId = e.target.value; f(); }; el.querySelector('#vKelas').onchange = e => { S.kelasId = e.target.value; f(); };
    el.querySelector('#vQ').oninput = e => { S.q = e.target.value; f(); };
    load();
  }

  /* ---- Detail / revisi ---- */
  function detail(el, p, ctx) {
    el.innerHTML = UI.skel(5, true);
    API.get('verval.detail', { id: p.id }, { ttl: 0 }).then(d => {
      const j = d.jurnal;
      el.innerHTML = `<div class="card mb16"><div class="wk-row"><h2>${esc(j.mapel)}</h2>${UI.badge(j.status)}</div><dl class="kv mt8"><dt>Kelas</dt><dd>${esc(j.kelas)} · Jam ${esc(j.jam)}</dd><dt>Tanggal</dt><dd>${UI.tgl(j.tanggal, 'hari')}</dd><dt>Guru</dt><dd>${esc(j.guru)}</dd><dt>Materi</dt><dd>${esc(j.materi)}</dd><dt>Kegiatan</dt><dd>${esc(j.kegiatan || '-')}</dd><dt>Catatan guru</dt><dd>${esc(j.catatan || '-')}</dd></dl></div>
      <div class="card mb16"><h3>Presensi jam ini (${d.jumlahSiswa} siswa)</h3><div class="stats s4"><div class="stat t-mint"><b>${d.presensi.Hadir || 0}</b><span>Hadir</span></div><div class="stat t-sky"><b>${d.presensi.Sakit || 0}</b><span>Sakit</span></div><div class="stat t-peach"><b>${d.presensi.Izin || 0}</b><span>Izin</span></div><div class="stat t-rose"><b>${d.presensi.Alpa || 0}</b><span>Alpa</span></div></div></div>
      ${d.riwayat.length ? `<div class="card mb16"><h3>Riwayat verval</h3>${d.riwayat.map(r => `<div class="small mb8">${UI.badge(r.aksi)} ${esc(r.oleh)} · ${esc(String(r.waktu).replace('T', ' ').slice(0, 16))}${r.catatan ? `<div class="muted">${esc(r.catatan)}</div>` : ''}</div>`).join('')}</div>` : ''}
      <div class="card"><h3>Keputusan</h3>${UI.field({ label: 'Catatan (wajib bila revisi)', name: 'catatan', type: 'textarea', value: j.status === 'Revisi' ? j.catatanVerval : '' })}<div class="row wrap"><button class="btn pri grow" id="dOk">${ic('verified')} Terverifikasi</button><button class="btn dng grow" id="dRev">${ic('undo')} Kembalikan untuk Revisi</button></div></div>`;
      const put = async (b, st) => { const cat = el.querySelector('[name=catatan]').value.trim(); if (st === 'Revisi' && !cat) { UI.toast('Catatan revisi wajib diisi.', 'err'); return; } const r = await UI.busy(b, API.write('verval.putuskan', { id: j.id, status: st, catatan: cat })); if (r) { UI.toast(st === 'Revisi' ? 'Dikembalikan ke guru.' : 'Jurnal terverifikasi.'); history.back(); } };
      el.querySelector('#dOk').onclick = e => put(e.currentTarget, 'Terverifikasi'); el.querySelector('#dRev').onclick = e => put(e.currentTarget, 'Revisi');
    }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
  }

  /* ---- Kelengkapan KBM ---- */
  function kbm(el) {
    let tgl = tglIni(), f = '';
    el.innerHTML = `<div class="row wrap mb16"><div class="field grow" style="margin:0"><label>Tanggal</label><input type="date" id="kT" value="${tgl}"></div></div><div id="kB">${UI.skel(4, true)}</div>`;
    const load = () => API.swr('kbm.cek', { tanggal: tgl }, d => {
      const rows = d.baris.filter(r => !f || r.status === f), cnt = s => d.baris.filter(r => r.status === s).length;
      el.querySelector('#kB').innerHTML = `<div class="card mb16"><div class="row" style="gap:16px">${SJChart.donut([{ v: d.lengkap, c: '#4C9A1F' }, { v: d.jamKosong, c: '#DC2626' }, { v: d.belumJurnal, c: '#D97706' }, { v: Math.max(0, d.total - d.lengkap - d.jamKosong - d.belumJurnal), c: '#CBD5E1' }], 110)}<div class="grow"><b style="font-size:26px;font-family:var(--fh)">${d.persen}%</b><div class="muted small">kelengkapan jurnal (jam yang sudah lewat)</div><div class="wk-leg"><span><i style="background:#4C9A1F"></i>Lengkap ${d.lengkap}</span><span><i style="background:#DC2626"></i>Jam kosong ${d.jamKosong}</span><span><i style="background:#D97706"></i>Belum jurnal ${d.belumJurnal}</span></div></div></div></div>
      <div class="chips mb8">${['', 'Jam Kosong', 'Belum Jurnal', 'Guru Tidak Hadir', 'Lengkap', 'Berjalan'].map(s => `<button class="chip ${f === s ? 'on' : ''}" data-f="${s}">${s || 'Semua'}${s ? ' (' + cnt(s) + ')' : ''}</button>`).join('')}</div>
      ${!d.efektif ? UI.empty('event_busy', 'Tidak ada jadwal', 'Bukan hari efektif atau jadwal belum diisi.') : UI.table({ kolom: [{ l: 'Jam', r: r => esc(r.jam) + `<div class="small muted">${esc(r.mulai.slice(0, 5))}</div>` }, { l: 'Kelas', k: 'kelas' }, { l: 'Mapel', k: 'mapel' }, { l: 'Guru', k: 'guru' }, { l: 'Status', r: r => UI.badge(r.status, ST_KBM[r.status]) }, { l: 'Jurnal', r: r => r.jurnal ? UI.badge(r.jurnal) : '-' }], baris: rows, kosong: 'Tidak ada data untuk filter ini' })}`;
    });
    el.querySelector('#kT').onchange = e => { tgl = e.target.value || tglIni(); load(); };
    UI.on(el, 'click', '[data-f]', b => { f = b.dataset.f; load(); });
    load();
  }

  /* ---- Periode nilai ---- */
  function periode(el, p, ctx) {
    el.innerHTML = UI.skel(4, true);
    const draw = d => {
      const buka = d.baris.filter(r => r.status === 'Dibuka'), kunci = d.baris.filter(r => r.status === 'Dikunci');
      el.innerHTML = `<div class="infobar mb16">${ic('info')}<div>Pengunci periode bersifat <b>permanen</b>. Setelah dikunci, nilai pada periode itu tidak dapat diubah oleh siapa pun. TA ${esc(d.taAktif)} · ${esc(d.semester)}</div></div>
      <div class="row between mb8"><h3>Periode terbuka (${buka.length})</h3><button class="btn pri sm" id="pBuka">${ic('add', 'ic-sm')} Buka periode</button></div>
      ${buka.length ? UI.table({ kolom: [{ l: '', r: r => `<input type="checkbox" data-k="${r.id}">` }, { l: 'Jenis', k: 'jenis' }, { l: 'Kelas', k: 'kelas' }, { l: 'Dibuka', r: r => UI.tgl(r.tglBuka, 'pendek') }, { l: 'Status', r: r => UI.badge('Dibuka', 'ok') }], baris: buka }) + `<div class="row mt8"><button class="btn dng sm" id="pKunci">${ic('lock', 'ic-sm')} Kunci terpilih</button><button class="btn sm" id="pAll">Pilih semua</button></div>` : UI.empty('lock_open', 'Tidak ada periode terbuka', 'Klik "Buka periode" untuk memulai penilaian.')}
      <h3 class="mt16 mb8">Terkunci (${kunci.length})</h3>${kunci.length ? UI.table({ kolom: [{ l: 'Jenis', k: 'jenis' }, { l: 'Kelas', k: 'kelas' }, { l: 'Dikunci', r: r => UI.tgl(r.tglKunci, 'pendek') }, { l: 'Status', r: () => UI.badge('Dikunci', 'mut') }], baris: kunci }) : '<div class="muted small">Belum ada.</div>'}`;
      const b = el.querySelector('#pBuka'); b.onclick = () => { const m = UI.modal({ judul: 'Buka periode penilaian', isi: UI.fields([{ label: 'Jenis', name: 'jenis', type: 'select', options: d.jenis.map(j => typeof j === 'object' ? { v: j.kode || j.v || j.id, t: j.nama || j.t || j.label || j.kode } : j) }, { label: 'Kelas', name: 'kelasId', type: 'select', options: [{ v: 'Semua', t: 'Semua kelas' }].concat(d.kelas.map(k => ({ v: k.id, t: k.nama }))) }]), aksi: [{ label: 'Batal' }, { label: 'Buka', kelas: 'pri', klik: async () => { const r = await API.write('periode.buka', UI.formData(m.body)); UI.toast(`${r.dibuat} periode dibuka` + (r.sudahAda ? `, ${r.sudahAda} sudah ada.` : '.')); load(); } }] }); };
      const k = el.querySelector('#pKunci'); if (k) { el.querySelector('#pAll').onclick = () => el.querySelectorAll('[data-k]').forEach(c => c.checked = true); k.onclick = async () => { const ids = [...el.querySelectorAll('[data-k]:checked')].map(c => c.dataset.k); if (!ids.length) return UI.toast('Pilih periode dulu.', 'warn'); if (!await UI.confirm(`Kunci ${ids.length} periode PERMANEN? Tindakan ini tidak dapat dibatalkan.`, { bahaya: true, ok: 'Kunci permanen' })) return; const r = await UI.busy(k, API.write('periode.kunci', { ids })); if (r) { UI.toast(`${r.dikunci} periode dikunci.`); load(); } }; }
    };
    const load = () => API.swr('periode.daftar', {}, draw);
    load();
  }

  Pages.register('WAKA', [
    { id: 'beranda', title: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'verval', title: 'Antrean Verval', short: 'Verval', icon: 'fact_check', bottom: true, render: verval },
    { id: 'verval-detail', title: 'Detail Jurnal', icon: 'description', sembunyi: true, render: detail },
    { id: 'kbm', title: 'Kelengkapan KBM', short: 'KBM', icon: 'event_available', bottom: true, render: kbm },
    { id: 'periode', title: 'Periode & Kunci Nilai', short: 'Periode', icon: 'lock_clock', bottom: true, render: periode }
  ]);
})();

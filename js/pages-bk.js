/* pages-bk.js — Portal Guru BK: beranda, kasus, detail (eskalasi, status, layanan, pemanggilan+surat PDF), layanan, kegiatan. */
(() => {
  const { esc, ic, badge, tgl, jam } = UI;
  if (!document.getElementById('bk-css')) {
    const s = document.createElement('style'); s.id = 'bk-css';
    s.textContent = `.bk-case{display:flex;gap:12px;align-items:center}.bk-case .grow b{display:block}.bk-meter{height:6px;background:#E5E7EB;border-radius:9px;overflow:hidden;margin-top:6px}.bk-meter i{display:block;height:100%;background:var(--warn)}
.bk-steps{display:flex;gap:4px;margin:8px 0}.bk-steps span{flex:1;text-align:center;font-size:11px;padding:6px 2px;border-radius:8px;background:#F1F5F9;color:var(--muted);font-weight:600}.bk-steps span.on{background:var(--primary);color:#fff}.bk-steps span.done{background:var(--tint);color:var(--primary-dark)}
.bk-sec{border-left:3px solid var(--primary);padding-left:10px;margin:8px 0}.bk-lock{background:var(--infobar);color:#fff;border-radius:12px;padding:10px 12px;font-size:12px;display:flex;gap:8px;align-items:center}
.bk-cal{display:flex;gap:3px;flex-wrap:wrap}.bk-cal i{width:14px;height:14px;border-radius:4px;background:#E5E7EB}.bk-cal i.Hadir{background:var(--primary)}.bk-cal i.Terlambat{background:var(--warn)}.bk-cal i.Alpa{background:var(--bad)}.bk-cal i.Izin,.bk-cal i.Sakit{background:var(--gxi)}`;
    s.textContent += `
.bk-prof{display:flex;gap:12px;align-items:center;background:#fff;border-radius:var(--r);box-shadow:var(--sh2);padding:14px;margin:-48px 0 16px;position:relative}
.bk-prof .grow b{display:block}.bk-prof .nip{display:flex;justify-content:space-between;gap:8px;background:#F4F7F2;border-radius:10px;padding:6px 10px;font-size:12px;margin-top:8px;color:var(--muted)}
@media(min-width:900px){.bk-prof{margin:0 0 16px}}
.bk-stat3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px}
.bk-s{border-radius:var(--r);padding:12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;border:0;text-align:left}
.bk-s .t{font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center}.bk-s b{font-family:var(--fh);font-size:28px;line-height:1.1}.bk-s span.k{font-size:12px;opacity:.8}
.bk-s.a{background:#FEF3C7;color:#92400E}.bk-s.b{background:#EDE9FE;color:#5B21B6}.bk-s.c{background:#FEE2E2;color:#B91C1C}
.bk-h{display:flex;justify-content:space-between;align-items:center;margin:18px 0 10px}.bk-h h3{margin:0;font-size:17px}.bk-h .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--bad);margin-right:6px}
.bk-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}@media(min-width:700px){.bk-tiles{grid-template-columns:repeat(4,1fr)}}
.bk-t{background:#fff;border:1px solid var(--border);border-radius:var(--r);padding:14px;cursor:pointer;display:flex;flex-direction:column;gap:8px;text-align:left;font:inherit;color:var(--text)}
.bk-t:active{transform:scale(.98)}.bk-t .c{width:40px;height:40px;border-radius:12px;display:grid;place-items:center}.bk-t b{font-size:14.5px}.bk-t small{color:var(--muted);font-size:12px}
.bk-auto{display:flex;gap:10px;background:#E8F5E9;border-radius:12px;padding:12px;font-size:13px;margin-bottom:12px;color:#14532D}
.bk-stu{background:#fff;border:1px solid var(--border);border-radius:var(--r);padding:14px;margin-bottom:12px;display:grid;gap:10px}
.bk-stu .top{display:flex;gap:12px;align-items:center}.bk-stu .top .grow{min-width:0}.bk-stu .top b{display:block}
.bk-chip{display:inline-block;background:#DBEAFE;color:#1D4ED8;border-radius:6px;padding:1px 8px;font-size:11px;font-weight:700}
.bk-trg{display:flex;justify-content:space-between;gap:8px;align-items:center;border-radius:10px;padding:8px 10px;font-size:13px;font-weight:600;background:#FEE2E2;color:#B91C1C}.bk-trg.w{background:#FEF3C7;color:#92400E}.bk-trg small{font-weight:500;opacity:.8}
.bk-acts{display:flex;gap:8px}.bk-acts .btn{flex:1;justify-content:center}.bk-acts .wa{flex:0 0 46px;background:#FEF3C7;border-color:#FDE68A;color:#B45309}
.bk-foot{background:#1F2937;color:#fff;border-radius:var(--r);padding:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin:18px 0}.bk-foot small{display:block;opacity:.65;font-size:10.5px;letter-spacing:.04em;text-transform:uppercase}.bk-foot b{font-size:14px}
.bk-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#fff;border-radius:14px;padding:4px;box-shadow:var(--sh2);margin-bottom:12px}
.bk-seg span{text-align:center;padding:8px 2px;border-radius:10px;font-size:12px;font-weight:600;cursor:pointer;color:var(--muted)}.bk-seg span.on{background:#EDE9FE;color:#5B21B6}.bk-seg b{display:block;font-size:15px}
.bk-warnbar{background:#FEF3C7;color:#92400E;border-radius:12px;padding:8px 12px;font-size:13px;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:8px}
.bk-pill{display:inline-block;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;background:#EDE9FE;color:#5B21B6}
.bk-pill.b{background:#FEF3C7;color:#92400E}.bk-pill.g{background:#DCFCE7;color:#166534}.bk-pill.r{background:#FEE2E2;color:#B91C1C}
.bk-pg{height:8px;background:#E5E7EB;border-radius:9px;overflow:hidden}.bk-pg i{display:block;height:100%;background:var(--primary)}
.bk-step{display:flex;justify-content:space-between;position:relative;margin:14px 4px}.bk-step:before{content:"";position:absolute;left:8%;right:8%;top:16px;height:2px;background:#E5E7EB}
.bk-step div{position:relative;text-align:center;flex:1;font-size:11.5px;color:var(--muted);font-weight:600}.bk-step i{width:32px;height:32px;border-radius:50%;background:#fff;border:2px solid #E5E7EB;display:grid;place-items:center;margin:0 auto 4px;font-style:normal;font-weight:700}
.bk-step .done i{background:var(--primary);border-color:var(--primary);color:#fff}.bk-step .on i{background:#EDE9FE;border-color:#7C3AED;color:#5B21B6}.bk-step .on{color:#5B21B6}
.bk-cal7{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:10px 0}.bk-cal7 i{aspect-ratio:1;border-radius:8px;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;background:#F1F5F9;color:#94A3B8}
.bk-cal7 i.Hadir{background:#DCFCE7;color:#166534}.bk-cal7 i.Terlambat{background:#FEF3C7;color:#92400E}.bk-cal7 i.Alpa{background:#B91C1C;color:#fff}.bk-cal7 i.Izin,.bk-cal7 i.Sakit{background:#EDE9FE;color:#5B21B6}
.bk-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:var(--muted)}.bk-leg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
.bk-secret{background:#FEE2E2;color:#991B1B;border-radius:12px;padding:10px 12px;font-size:12.5px;display:flex;gap:8px;margin:8px 0}
details.bk-ses{border:1px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff}details.bk-ses summary{cursor:pointer;font-weight:600;list-style:none}details.bk-ses summary small{display:block;color:var(--muted);font-weight:400}
.bk-esk{background:#FFF7ED;border:1px solid #FED7AA;border-radius:var(--r);padding:14px}
.bk-bar{position:sticky;bottom:64px;display:flex;gap:8px;background:#fff;border-top:1px solid var(--border);padding:10px;margin:16px -16px -16px;z-index:5}.bk-bar .btn{flex:1;justify-content:center}
@media(min-width:900px){.bk-bar{bottom:0}}
.bk-bx{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.bk-bx div{border-radius:12px;padding:10px;font-size:11.5px;font-weight:600}.bk-bx b{display:block;font-size:20px}
`;
    document.head.appendChild(s);
  }
  const STAT = ['Baru', 'Dalam Pembinaan', 'Dipantau', 'Selesai'];
  const skel = () => UI.skel(4, true);
  const statusBadge = k => badge(k.Status) + (k.Eskalasi === 'Disarankan' ? ' <span class="badge b-warn">Disarankan eskalasi</span>' : k.Eskalasi === 'Dieskalasi' ? ' <span class="badge b-bad">Dieskalasi</span>' : k.Eskalasi === 'Ditanggapi' ? ' <span class="badge b-ok">Ditanggapi Kepsek</span>' : '');
  const caseItem = k => `<div class="li click bk-case" data-k="${esc(k.KasusID)}">${UI.avatar(k.nama)}<div class="grow"><b class="ellipsis">${esc(k.nama)}</b><div class="small muted">${esc(k.kelas)} · ${esc(k.Pemicu)} ×${esc(k.Jumlah)} · ${k.hari} hari</div><div class="mt8">${statusBadge(k)}</div></div>${ic('chevron_right')}</div>`;
  const openCase = (el, go) => UI.on(el, 'click', '[data-k]', t => go('kasus-detail', { id: t.dataset.k }));

  const waUrl = (hp, teks) => 'https://wa.me/62' + String(hp).replace(/^0/, '') + (teks ? '?text=' + encodeURIComponent(teks) : '');
  const gagal = (el, e, ulang) => { el.innerHTML = UI.empty('error', 'Gagal memuat', e && e.message ? e.message : String(e)) + '<div class="row center mt8"><button class="btn pri" id="bkUlang">Coba lagi</button></div>'; const b = el.querySelector('#bkUlang'); if (b) b.onclick = ulang; };
  const tile = (ikon, warna, judul, sub, hal) => `<button class="bk-t" data-go="${hal}"><span class="c" style="background:${warna[0]};color:${warna[1]}">${ic(ikon)}</span><b>${judul}</b><small>${sub}</small></button>`;
  const stuCard = k => `<div class="bk-stu"><div class="top">${UI.avatar(k.nama)}<div class="grow"><b class="ellipsis">${esc(k.nama)}</b><span class="bk-chip">${esc(k.kelas)}</span> <span class="small muted">· NISN ${esc(k.nisn)}</span></div></div>
    <div class="bk-trg ${k.Pemicu === 'Alpa' ? '' : 'w'}"><span>${ic(k.Pemicu === 'Alpa' ? 'warning' : 'schedule', 'ic-sm')} ${esc(k.Pemicu)} ${esc(k.Jumlah)}× bulan ini</span><small>${k.hari > 0 ? 'Dibuka ' + k.hari + ' hari lalu' : 'Dibuka hari ini'}</small></div>
    <div class="bk-acts"><button class="btn pri" data-k="${esc(k.KasusID)}">${ic('assignment_turned_in', 'ic-sm')} Buka Kasus BK</button>${k.wa ? `<a class="btn wa" target="_blank" rel="noopener" href="${waUrl(k.wa)}" title="WhatsApp orang tua">${ic('chat', 'ic-sm')}</a>` : ''}</div></div>`;

  /* ---------- beranda ---------- */
  function beranda(el, p, ctx) {
    const nm = ctx.me.nama.split(' ')[0];
    el.innerHTML = UI.hero('Halo, ' + nm, 'Guru BK · memuat…') + UI.profileCard(ctx.me, 'Guru Bimbingan Konseling') + skel();
    const muat = () => API.swr('bk.beranda', {}, (d, cache) => {
      const r = d.ringkas, kb = d.kelasBinaan.map(k => k.nama).join(', ') || 'belum ada kelas binaan';
      el.innerHTML = UI.hero('Halo, ' + nm, 'Binaan: ' + kb) +
        `<div class="bk-prof">${UI.avatar(ctx.me.nama, ctx.me.foto)}<div class="grow"><b>${esc(ctx.me.nama)}</b><div class="small muted">${esc(d.profil.jabatan)}</div><div class="nip"><span>${d.profil.nip ? 'NIP: ' + esc(d.profil.nip) : 'NIP belum diisi'}</span><span style="color:var(--primary);font-weight:700">Aktif</span></div></div></div>
        ${d.peringatan && d.peringatan.length ? `<div class="bk-warnbar mb16"><span>${ic('info', 'ic-sm')} Sebagian data belum dapat dimuat: ${esc(d.peringatan.join(' | '))}</span></div>` : ''}
        <div class="bk-stat3">
          <button class="bk-s a" data-go="kasus"><span class="t">Kasus Baru ${ic('notifications', 'ic-sm')}</span><b>${r.baru}</b><span class="k">Siswa antrean</span></button>
          <button class="bk-s b" data-go="kasus"><span class="t">Bimbingan ${ic('person_search', 'ic-sm')}</span><b>${r.pembinaan}</b><span class="k">Kasus aktif</span></button>
          <button class="bk-s c" data-go="kasus"><span class="t">Eskalasi ${ic('flag', 'ic-sm')}</span><b>${r.eskalasi}</b><span class="k">Ke Kepala Sekolah</span></button>
        </div>
        <div class="bk-h"><h3>Layanan Konseling &amp; BK</h3><span class="small" style="color:var(--primary);font-weight:700">Kanal Mandiri</span></div>
        <div class="bk-tiles">${tile('fact_check', ['#DCFCE7', '#166534'], 'Rekap Kehadiran', 'Monitoring alpa &amp; telat', 'rekap')}${tile('folder_shared', ['#DBEAFE', '#1D4ED8'], 'Kasus Binaan', r.aktif + ' total kasus aktif', 'kasus')}${tile('psychology', ['#EDE9FE', '#5B21B6'], 'Sesi Konseling', 'Catatan rahasia BK', 'layanan')}${tile('forum', ['#FFEDD5', '#C2410C'], 'Panggilan Ortu', 'Integrasi WhatsApp', 'panggilan')}</div>
        <div class="bk-h"><h3><span class="dot"></span>Perlu Tindak Lanjut</h3><span class="bk-pill r">Ambang Kritis (${d.ambang.alpa}×)</span></div>
        <div class="bk-auto">${ic('smart_toy')}<div><b>Deteksi otomatis sistem</b><br>${r.baru ? r.baru + ' kasus baru melampaui batas toleransi (' + d.ambang.alpa + '× alpa / ' + d.ambang.terlambat + '× terlambat) dan butuh intervensi bimbingan.' : 'Belum ada siswa yang melampaui batas toleransi bulan ini.'}${r.saranEskalasi ? '<br><b>' + r.saranEskalasi + ' kasus disarankan dieskalasi.</b>' : ''}</div></div>
        ${d.prioritas.length ? d.prioritas.map(stuCard).join('') : UI.empty('task_alt', 'Tidak ada kasus aktif', 'Kasus dibuat otomatis saat siswa melewati ambang terlambat/alpa.')}
        ${d.perhatian.length ? `<div class="card mb16"><h3>Mendekati ambang <span class="small muted">(belum jadi kasus)</span></h3>${d.perhatian.map(x => `<div class="row between mb8"><div><b>${esc(x.nama)}</b><div class="small muted">${esc(x.kelas)}</div></div><div class="small">${badge(x.terlambat + ' telat', 'warn')} ${badge(x.alpa + ' alpa', 'bad')}</div></div>`).join('')}</div>` : ''}
        <div class="grid g2">
          <div class="card"><h3>Pemanggilan mendatang</h3>${d.panggilan.length ? d.panggilan.map(x => `<div class="li click mb8" data-k="${esc(x.KasusID)}">${ic('event')}<div class="grow"><b>${esc(x.nama)}</b><div class="small muted">${esc(String(x.Waktu).replace('T', ' ').slice(0, 16))} · ${esc(x.Tempat)}</div></div>${badge(x.StatusWA)}</div>`).join('') : '<div class="muted small">Tidak ada jadwal pemanggilan.</div>'}</div>
          <div class="card"><h3>Kegiatan bimbingan mendatang</h3>${d.kegiatan.length ? d.kegiatan.map(g => `<div class="li mb8" data-go="kegiatan">${ic('event_note')}<div class="grow"><b>${esc(g.Topik)}</b><div class="small muted">${tgl(g.Tanggal, 'pendek')} · ${esc(g.Jenis)}</div></div></div>`).join('') : '<div class="muted small">Belum ada kegiatan terjadwal.</div>'}</div>
        </div>
        <div class="bk-foot"><div><small>Dipantau</small><b>${r.dipantau} siswa</b></div><div><small>Selesai bulan ini</small><b>${r.selesaiBulanIni} siswa</b></div><div><small>Etik BK</small><b>Terenkripsi</b></div></div>
        <button class="fab" id="bkFab" title="Tambah kasus manual">${ic('add')}</button>`;
      openCase(el, ctx.go);
      el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ctx.go(b.dataset.go));
      el.querySelector('#bkFab').onclick = () => kasusBaru(ctx);
    }).catch(e => gagal(el, e, () => { el.innerHTML = skel(); muat(); }));
    muat();
  }

  /* ---------- daftar kasus ---------- */
  const kartuKasus = k => {
    const sesi = Math.min(100, Math.round((k.layananCount || 0) / 3 * 100));
    return `<div class="bk-stu">${k.Eskalasi === 'Disarankan' ? `<div class="bk-warnbar"><span>${ic('flag', 'ic-sm')} Saran eskalasi Kepala Sekolah</span><span class="small">kasus berlarut</span></div>` : ''}
      <div class="top">${UI.avatar(k.nama)}<div class="grow"><b class="ellipsis">${esc(k.nama)}</b><span class="small muted">NISN ${esc(k.nisn)} · </span><span class="bk-chip">${esc(k.kelas)}</span></div><span class="bk-pill ${k.Status === 'Selesai' ? 'g' : k.Status === 'Baru' ? 'b' : ''}">${k.Status === 'Dalam Pembinaan' ? 'Dalam Pembinaan' : esc(k.Status)}</span></div>
      <div class="bk-trg ${k.Pemicu === 'Alpa' ? '' : 'w'}"><span>${ic(k.Pemicu === 'Alpa' ? 'warning' : 'schedule', 'ic-sm')} Pemicu: ${esc(k.Pemicu)} ${esc(k.Jumlah)}× (${esc(k.Periode)})</span><small>${k.hari} hari</small></div>
      <div><div class="row between small mb8"><span>Sesi konseling</span><b>${k.layananCount || 0} sesi</b></div><div class="bk-pg"><i style="width:${sesi}%"></i></div></div>
      ${k.panggilan ? `<div class="small muted">${ic('mark_chat_read', 'ic-sm')} Surat panggilan ortu ${esc(k.panggilan.StatusWA || '')} · ${esc(String(k.panggilan.Waktu).replace('T', ' ').slice(0, 16))}</div>` : ''}
      <div class="bk-acts"><button class="btn pri" data-k="${esc(k.KasusID)}">Lihat Detail Kasus ${ic('arrow_forward', 'ic-sm')}</button>${k.Eskalasi === 'Disarankan' ? `<button class="btn" data-k="${esc(k.KasusID)}" style="color:var(--bad);border-color:#FECACA">${ic('flag', 'ic-sm')} Eskalasi</button>` : ''}</div></div>`;
  };
  function kasus(el, p, ctx) {
    let f = { status: 'Aktif', q: '', tingkat: '', pemicu: '' };
    el.innerHTML = `<div class="row mb8"><input class="inp grow" id="bkq" placeholder="Cari nama siswa atau NISN…" style="min-width:140px"><select class="inp" id="bkt" style="width:auto"><option value="">Semua tingkat</option><option>X</option><option>XI</option><option>XII</option></select></div>
      <div class="bk-seg" id="bkc"></div>
      <div class="chips mb8"><span class="chip" data-pm="">Semua pemicu</span><span class="chip" data-pm="Alpa">Pemicu Alpa</span><span class="chip" data-pm="Terlambat">Pemicu Telat</span></div>
      <div class="bk-h"><h3>Daftar Pembinaan <span class="bk-pill" id="bkn">0</span></h3><button class="btn pri sm" id="bkNew">${ic('add', 'ic-sm')} Kasus</button></div><div id="bkl">${skel()}</div><div id="bkr"></div>`;
    const chips = h => { const L = [['Baru', 'Baru'], ['Aktif', 'Binaan'], ['Dipantau', 'Dipantau'], ['Selesai', 'Selesai']]; el.querySelector('#bkc').innerHTML = L.map(([k, l]) => `<span class="${f.status === k ? 'on' : ''}" data-s="${k}"><b>${h && h[k] != null ? h[k] : '·'}</b>${l}</span>`).join(''); el.querySelectorAll('[data-pm]').forEach(c => c.classList.toggle('on', c.dataset.pm === f.pemicu)); };
    const load = () => API.swr('bk.kasus.daftar', f, d => {
      chips(d.hitung); el.querySelector('#bkn').textContent = d.kasus.length;
      el.querySelector('#bkl').innerHTML = d.kasus.length ? d.kasus.map(kartuKasus).join('') : UI.empty('folder_off', 'Tidak ada kasus', 'Kasus dibuat otomatis saat siswa melewati ambang terlambat/alpa.');
      const tk = { X: 0, XI: 0, XII: 0 }; d.kasus.forEach(k => { if (tk[k.tingkat] !== undefined) tk[k.tingkat]++; });
      el.querySelector('#bkr').innerHTML = `<div class="card"><h3>Tinjauan per tingkat <span class="bk-pill">Hanya baca</span></h3><div class="bk-bx"><div style="background:#DBEAFE;color:#1D4ED8"><b>${tk.X}</b>Kelas X</div><div style="background:#DCFCE7;color:#166534"><b>${tk.XI}</b>Kelas XI</div><div style="background:#FFEDD5;color:#C2410C"><b>${tk.XII}</b>Kelas XII</div></div></div>`;
    }).catch(e => gagal(el.querySelector('#bkl'), e, load));
    UI.on(el, 'click', '[data-s]', c => { f.status = c.dataset.s; chips(); load(); });
    UI.on(el, 'click', '[data-pm]', c => { f.pemicu = c.dataset.pm; chips(); load(); });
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
      const peta = {}; d.riwayat.forEach(r => { peta[r.t] = r.s; });
      let cal = ''; const hariIni = new Date();
      for (let i = 29; i >= 0; i--) { const t = new Date(hariIni.getTime() - i * 864e5), iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); const st = peta[iso] || ''; cal += `<i class="${esc(st)}" title="${iso} ${esc(st || 'tidak ada data')}">${st === 'Izin' ? 'I' : st === 'Sakit' ? 'S' : t.getDate()}</i>`; }
      const next = STAT[idx + 1], prev = STAT[idx - 1], b = d.bulanIni, ses = d.layanan.slice().reverse();
      const wa = s.hpValid ? waUrl(String(s.waOrtu).replace(/\D/g, '').replace(/^62/, '0'), 'Yth. Bapak/Ibu ' + (s.namaOrtu || 'orang tua/wali') + ', kami dari Bimbingan Konseling SMAN 1 Kamal ingin berkomunikasi mengenai ' + s.nama + '.') : '';
      el.innerHTML = `<div class="card mb16"><div class="bk-case">${UI.avatar(s.nama)}<div class="grow"><h2>${esc(s.nama)}</h2><div class="small muted">NISN ${esc(s.nisn)} · ${esc(s.kelas)}</div><div class="small muted">Wali kelas: ${d.wali ? esc(d.wali.nama) : '-'}</div><div class="mt8">${statusBadge(k)}</div></div></div>
        <div class="bk-step">${STAT.map((t, i) => `<div class="${i < idx ? 'done' : i === idx ? 'on' : ''}"><i>${i < idx ? '✓' : i + 1}</i>${t === 'Dalam Pembinaan' ? 'Pembinaan' : t}</div>`).join('')}</div>
        <div class="row wrap">${prev ? `<button class="btn sm" data-st="${prev}">← ${prev}</button>` : ''}${next ? `<button class="btn pri sm" data-st="${next}">${next} →</button>` : ''}</div></div>
        <div class="grid g2"><div class="col">
          <div class="card"><h3>${ic('calendar_month', 'ic-sm')} Audit presensi 30 hari</h3><div class="bk-trg ${b.Alpa >= 3 ? '' : 'w'}"><span>Bulan ini: ${b.Alpa} alpa · ${b.Terlambat} terlambat</span><small>${esc(k.Pemicu)} ×${esc(k.Jumlah)}</small></div>
            <div class="bk-cal7">${cal}</div><div class="bk-leg"><span><i style="background:#16A34A"></i>Hadir</span><span><i style="background:#F59E0B"></i>Terlambat</span><span><i style="background:#B91C1C"></i>Alpa</span><span><i style="background:#7C3AED"></i>Izin/Sakit</span></div>
            <div class="small mt8">${badge(b.Hadir + ' hadir', 'ok')} ${badge(b.Terlambat + ' terlambat', 'warn')} ${badge(b.Alpa + ' alpa', 'bad')} ${badge((b.Izin + b.Sakit) + ' izin/sakit', 'info')}</div></div>
          <div class="card"><h3>Kontak orang tua</h3><dl class="kv"><dt>Orang tua</dt><dd>${esc(s.namaOrtu || '-')}</dd><dt>WA orang tua</dt><dd>${esc(s.waOrtu || '-')} ${s.hpValid ? '' : '<span class="flag small">(tidak valid)</span>'}</dd></dl></div>
          <div class="bk-esk"><h3>${ic('flag', 'ic-sm')} Eskalasi kasus ke Kepala Sekolah</h3>${k.Eskalasi === 'Dieskalasi' || k.Eskalasi === 'Ditanggapi' ? `<div class="bk-sec"><div class="small muted">Ringkasan netral (${tgl(k.TglEskalasi, 'pendek')})</div>${esc(k.Ringkasan)}</div>${k.ArahanKepsek ? `<div class="bk-sec"><div class="small muted">Arahan Kepala Sekolah</div>${esc(k.ArahanKepsek)}</div>` : '<div class="muted small">Menunggu arahan.</div>'}` : `<p class="small">${k.Eskalasi === 'Disarankan' ? 'Sistem menyarankan eskalasi karena kasus berlarut.' : 'Gunakan jika penanganan memerlukan arahan pimpinan sekolah. Hanya ringkasan netral yang terkirim — isi konseling tetap terkunci.'}</p><div class="row wrap"><button class="btn ${k.Eskalasi === 'Disarankan' ? 'pri' : ''} sm" id="bkEsk">Buka panel eskalasi</button>${k.Eskalasi === 'Disarankan' ? '<button class="btn sm" id="bkTunda">Tunda saran</button>' : ''}</div>`}</div>
        </div><div class="col">
          <div class="card"><div class="row between"><h3>${ic('lock', 'ic-sm')} Catatan konseling rahasia</h3><span class="bk-pill">${d.layanan.length} berkas</span></div><div class="bk-secret">${ic('shield')}<span>Isi konseling hanya dapat diakses Guru BK penanggung jawab. Tidak tampil ke wali kelas, Waka, maupun Kepala Sekolah.</span></div>
            ${ses.length ? d.layanan.map((l, i) => `<details class="bk-ses"${i === 0 ? ' open' : ''}><summary>${esc(l.Jenis)} #${ses.length - i}<small>${tgl(l.Tanggal, 'pendek')} · ${esc(l.Topik)}</small></summary>${l.Hasil ? `<div class="bk-sec"><div class="small muted">Hasil wawancara / catatan</div>${esc(l.Hasil)}</div>` : ''}${l.TindakLanjut ? `<div class="bk-sec"><div class="small muted">Rencana tindak lanjut</div>${esc(l.TindakLanjut)}</div>` : ''}</details>`).join('') : '<div class="muted small">Belum ada catatan sesi.</div>'}
            <button class="btn pri sm mt8" id="bkLay">${ic('add', 'ic-sm')} Tambah catatan BK</button></div>
          <div class="card"><div class="row between"><h3>${ic('forum', 'ic-sm')} Panggilan orang tua &amp; log WA</h3><button class="btn sm pri" id="bkPg">${ic('add')} Panggil</button></div>${d.panggilan.length ? d.panggilan.map(x => `<div class="li mb8"><div class="grow"><b>${esc(String(x.Waktu).replace('T', ' ').slice(0, 16))}</b><div class="small muted">${esc(x.Tempat)} · WA: ${esc(x.StatusWA)}${x.Hadir ? ' · ' + (x.Hadir === 'YA' ? 'Hadir' : 'Tidak hadir') : ''}</div>${x.Hasil ? `<div class="small">${esc(x.Hasil)}</div>` : ''}</div>${x.Hadir ? '' : `<button class="btn sm" data-hasil="${esc(x.PanggilID)}">Hasil</button>`}<button class="btn sm" data-surat="${esc(x.PanggilID)}" title="Surat PDF">${ic('picture_as_pdf', 'ic-sm')}</button></div>`).join('') : '<div class="muted small">Belum ada pemanggilan.</div>'}<div class="mt8"><button class="btn sm" id="bkKon">${ic('description', 'ic-sm')} Kontrak perilaku (PDF)</button></div></div>
          <div class="card"><h3>Dokumen</h3>${d.dokumen.length ? d.dokumen.map(x => `<div class="row between mb8"><a href="${esc(x.Url)}" target="_blank" rel="noopener">${ic('description', 'ic-sm')} ${esc(x.Jenis.replace('_', ' '))}</a><span class="small muted">${tgl(x.Dibuat, 'pendek')}</span></div>`).join('') : '<div class="muted small">Belum ada dokumen.</div>'}</div>
        </div></div>
        <div class="bk-bar"><button class="btn pri" id="bkLay2">${ic('add_circle', 'ic-sm')} Tambah Catatan BK</button>${wa ? `<a class="btn" style="background:#16A34A;color:#fff;border-color:#16A34A" target="_blank" rel="noopener" href="${wa}">${ic('chat', 'ic-sm')} WA Ortu</a>` : ''}</div>`;
      bind(d);
    }
    function bind(d) {
      const k = d.kasus, $ = s => el.querySelector(s);
      UI.on(el, 'click', '[data-st]', async b => { if (b.dataset.st === 'Selesai' && !await UI.confirm('Tutup kasus ini sebagai Selesai?')) return; const r = await UI.busy(b, API.write('bk.kasus.ubahStatus', { kasusId: k.KasusID, status: b.dataset.st })); if (r) { UI.toast('Status diperbarui.'); muat(); } });
      ['#bkLay', '#bkLay2'].forEach(q => { if ($(q)) $(q).onclick = () => formLayanan(d, muat); });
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
    const k = d.kasus, m = UI.modal({ judul: 'Catat layanan — ' + d.siswa.nama, lebar: 'lg', isi: `<div class="bk-secret">${ic('shield')}<span>Rahasia: tidak terlihat oleh wali kelas, Waka, Kepala Sekolah, maupun admin.</span></div><div class="bk-bx"><div style="background:#FEE2E2;color:#B91C1C"><b>${d.bulanIni.Alpa}</b>Alpa bulan ini</div><div style="background:#FEF3C7;color:#92400E"><b>${d.bulanIni.Terlambat}</b>Terlambat</div><div style="background:#DBEAFE;color:#1D4ED8"><b>Ke-${d.layanan.length + 1}</b>Sesi</div></div>${UI.fields([{ label: 'Tanggal', name: 'tanggal', type: 'date', value: UI.today() }, { label: 'Jenis layanan', name: 'jenis', type: 'select', options: d.jenisLayanan }, { label: 'Topik', name: 'topik', required: true }, { label: 'Hasil / catatan', name: 'hasil', type: 'textarea' }, { label: 'Tindak lanjut', name: 'tindakLanjut', type: 'textarea' }])}`, aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'pri', klik: async () => { try { await API.write('bk.layanan.catat', Object.assign({ kasusId: k.KasusID }, UI.formData(m.body))); UI.toast('Catatan tersimpan.'); after(); } catch (e) { UI.toast(e.message, 'err'); return false; } } }] });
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
    }).catch(e => gagal(el.querySelector('#ly'), e, () => ctx.refresh()));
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
    }).catch(e => gagal(el.querySelector('#kgl'), e, load));
    UI.on(el, 'click', '[data-e]', b => form(rows[+b.dataset.e]));
    UI.on(el, 'click', '[data-d]', async b => { if (await UI.confirm('Hapus kegiatan ini?', { bahaya: true, ok: 'Hapus' })) { await UI.busy(b, API.write('bk.kegiatan.hapus', { kegiatanId: b.dataset.d })); load(); } });
    el.querySelector('#kgN').onclick = () => form();
    load();
  }


  /* ---------- rekap kehadiran binaan ---------- */
  function rekap(el, p, ctx) {
    let f = { kelasId: '', bulan: UI.today().slice(0, 7) };
    el.innerHTML = `<div class="row wrap mb8"><select class="inp" id="rkK" style="width:auto"><option value="">Semua kelas binaan</option></select><input class="inp" type="month" id="rkB" value="${f.bulan}" style="width:auto"></div><div id="rkL">${skel()}</div>`;
    const muat = () => API.swr('bk.rekap', f, d => {
      const sel = el.querySelector('#rkK'); if (sel.options.length === 1) sel.insertAdjacentHTML('beforeend', d.kelas.map(k => `<option value="${esc(k.KelasID)}">${esc(k.nama)}</option>`).join('')); sel.value = f.kelasId;
      const t = d.total;
      el.querySelector('#rkL').innerHTML = `<div class="stats s4 mb16">${UI.stat(t.Hadir, 'Hadir', 'mint')}${UI.stat(t.Terlambat, 'Terlambat', 'peach')}${UI.stat(t.Alpa, 'Alpa', 'rose')}${UI.stat(t.Izin + t.Sakit, 'Izin/Sakit', 'sky')}</div>
        <div class="bk-h"><h3>Siswa binaan (${d.siswa.length})</h3><span class="small muted">Ambang: ${d.ambang.terlambat}× telat / ${d.ambang.alpa}× alpa</span></div>
        ${d.siswa.length ? d.siswa.map(x => { const lewat = x.Alpa >= d.ambang.alpa || x.Terlambat >= d.ambang.terlambat; return `<div class="bk-stu"><div class="top">${UI.avatar(x.nama)}<div class="grow"><b class="ellipsis">${esc(x.nama)}</b><span class="bk-chip">${esc(x.kelas)}</span> <span class="small muted">NISN ${esc(x.nisn)}</span></div>${lewat ? '<span class="bk-pill r">Lewat ambang</span>' : ''}</div><div class="small">${badge(x.Hadir + ' hadir', 'ok')} ${badge(x.Terlambat + ' telat', 'warn')} ${badge(x.Alpa + ' alpa', 'bad')} ${badge((x.Izin + x.Sakit) + ' izin/sakit', 'info')}</div>${x.kasusId ? `<div class="bk-acts"><button class="btn" data-k="${esc(x.kasusId)}">Buka kasus aktif</button></div>` : ''}</div>`; }).join('') : UI.empty('groups', 'Tidak ada siswa binaan')}`;
      openCase(el, ctx.go);
    }).catch(e => gagal(el.querySelector('#rkL'), e, muat));
    el.querySelector('#rkK').onchange = e => { f.kelasId = e.target.value; muat(); };
    el.querySelector('#rkB').onchange = e => { f.bulan = e.target.value || f.bulan; muat(); };
    muat();
  }

  /* ---------- pemanggilan orang tua ---------- */
  function panggilan(el, p, ctx) {
    el.innerHTML = skel();
    const baris = x => `<div class="bk-stu"><div class="top"><div class="grow"><b>${esc(x.nama)}</b><span class="bk-chip">${esc(x.kelas)}</span></div><span class="bk-pill ${x.Hadir ? 'g' : 'b'}">${x.Hadir ? (x.Hadir === 'YA' ? 'Hadir' : 'Tidak hadir') : 'Dijadwalkan'}</span></div><div class="small muted">${ic('event', 'ic-sm')} ${esc(x.Waktu.replace('T', ' ').slice(0, 16))} · ${esc(x.Tempat)} · WA: ${esc(x.StatusWA)}</div>${x.Hasil ? `<div class="small">${esc(x.Hasil)}</div>` : ''}<div class="bk-acts"><button class="btn pri" data-k="${esc(x.KasusID)}">Buka kasus</button>${x.wa ? `<a class="btn wa" target="_blank" rel="noopener" href="${waUrl(x.wa)}">${ic('chat', 'ic-sm')}</a>` : ''}</div></div>`;
    const muat = () => API.swr('bk.panggilan.daftar', {}, d => {
      el.innerHTML = `<div class="bk-h"><h3>Mendatang (${d.mendatang.length})</h3></div>${d.mendatang.length ? d.mendatang.map(baris).join('') : '<div class="muted small mb16">Tidak ada jadwal pemanggilan.</div>'}<div class="bk-h"><h3>Riwayat</h3></div>${d.riwayat.length ? d.riwayat.map(baris).join('') : '<div class="muted small">Belum ada riwayat.</div>'}`;
      openCase(el, ctx.go);
    }).catch(e => gagal(el, e, () => { el.innerHTML = skel(); muat(); }));
    muat();
  }

  Pages.register('BK', [
    { id: 'beranda', title: 'Beranda BK', short: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'kasus', title: 'Daftar Kasus', short: 'Kasus', icon: 'folder_shared', bottom: true, render: kasus },
    { id: 'layanan', title: 'Catat Layanan', short: 'Layanan', icon: 'psychology', bottom: true, render: layanan },
    { id: 'kegiatan', title: 'Kegiatan Bimbingan', short: 'Kegiatan', icon: 'event', bottom: true, render: kegiatan },
    { id: 'rekap', title: 'Rekap Kehadiran', icon: 'fact_check', render: rekap },
    { id: 'panggilan', title: 'Panggilan Orang Tua', icon: 'forum', render: panggilan },
    { id: 'kasus-detail', title: 'Detail Kasus', icon: 'person_search', sembunyi: true, render: detail }
  ]);
})();

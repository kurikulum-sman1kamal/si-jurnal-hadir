/* pages-wali.js — Portal Wali Kelas: beranda, persetujuan izin/sakit, perangkat, rekap, detail siswa. */
(() => {
  const { esc, ic, badge } = UI;
  if (!document.getElementById('wl-css')) {
    const s = document.createElement('style'); s.id = 'wl-css';
    s.textContent = `.wl-ring{--p:0;width:92px;height:92px;border-radius:50%;background:conic-gradient(var(--primary) calc(var(--p)*1%),#E5E7EB 0);display:grid;place-items:center;flex:none}
.wl-ring span{width:70px;height:70px;border-radius:50%;background:#fff;display:grid;place-items:center;font-family:var(--fh);font-weight:800;font-size:20px}
.wl-izin{background:#fff;border:1px solid var(--border);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}
.wl-cell{display:inline-block;width:26px;height:26px;border-radius:6px;font-size:11px;font-weight:700;line-height:26px;text-align:center;margin:2px}
.wl-H{background:var(--ok-bg);color:var(--ok)}.wl-T{background:var(--warn-bg);color:var(--warn)}.wl-S{background:var(--info-bg);color:var(--info)}.wl-I{background:var(--peach);color:#9a5b00}.wl-A{background:var(--bad-bg);color:var(--bad)}.wl-X{background:#F1F5F9;color:#64748b}
.wl-pct{display:inline-block;min-width:44px;text-align:center}.wl-low{color:var(--bad);font-weight:700}`;
    document.head.appendChild(s);
  }
  const first = n => String(n || '').split(' ')[0];
  const skel = () => UI.skel(1, true) + UI.skel(4);
  const kelasSel = (daftar, aktif) => daftar && daftar.length > 1 ? `<div class="field" style="margin:0 0 12px"><select id="wlK">${daftar.map(k => `<option value="${esc(k.id)}"${k.id === aktif ? ' selected' : ''}>${esc(k.nama)}</option>`).join('')}</select></div>` : '';
  const stCls = { Hadir: 'H', Terlambat: 'T', Sakit: 'S', Izin: 'I', Alpa: 'A' };
  const wa = (no, teks) => no ? `https://wa.me/${no}${teks ? '?text=' + encodeURIComponent(teks) : ''}` : '';

  /* ---------- BERANDA ---------- */
  function beranda(el, p, ctx) {
    el.innerHTML = skel();
    const draw = d => {
      const h = d.hariIni || {};
      el.innerHTML = `${UI.hero('Halo, ' + first(d.nama) + ' 👋', 'Wali Kelas ' + d.kelasNama + ' · ' + UI.tgl(d.tanggal, 'hari'))}${UI.profileCard(ctx.me, 'Wali Kelas ' + d.kelasNama + (d.nip ? ' · NIP ' + d.nip : ''))}
      ${kelasSel(d.daftarKelas, d.kelasId)}
      ${d.efektif ? '' : `<div class="infobar mb16">${ic('event_busy')}<span>Hari ini bukan hari efektif${d.ketHari ? ' (' + esc(d.ketHari) + ')' : ''}.</span></div>`}
      <div class="tiles mb16">${UI.tile('approval', 'Persetujuan Izin' + (d.izinMenunggu ? ' (' + d.izinMenunggu + ')' : ''), 'mint', 'izin')}${UI.tile('phonelink_lock', 'Perangkat' + (d.perangkatMenunggu ? ' (' + d.perangkatMenunggu + ')' : ''), 'sky', 'perangkat')}${UI.tile('assessment', 'Rekap Kelas', 'peach', 'rekap')}${UI.tile('send', 'Kirim Pesan WA', 'lav', 'kirim')}</div>
      <h3 class="mb8">Kehadiran Hari Ini · ${d.jumlahSiswa} siswa</h3>
      <div class="stats s4 mb16">${UI.stat(h.Hadir || 0, 'Hadir', 'mint')}${UI.stat(h.Terlambat || 0, 'Terlambat', 'peach')}${UI.stat((h.Izin || 0) + (h.Sakit || 0), 'Izin/Sakit', 'sky')}${UI.stat(h.Alpa || 0, 'Alpa', 'rose')}</div>
      <div class="card mb16 row"><div class="wl-ring" style="--p:${d.persenBulan}"><span>${d.persenBulan}%</span></div><div class="grow"><h3>Kehadiran Bulan Ini</h3><div class="small muted">${d.hariEfektifBulan} hari efektif berjalan</div>${d.dalamPembinaan ? `<div class="mt8">${badge(d.dalamPembinaan + ' siswa dalam pembinaan BK', 'info')}</div>` : ''}</div></div>
      <div class="card"><h3>${ic('visibility', 'ic-sm')} Perlu Perhatian</h3>${d.perhatian.length ? `<div class="list">${d.perhatian.map(x => `<div class="li click" data-sw="${esc(x.siswaId)}">${UI.avatar(x.nama)}<b class="grow">${esc(x.nama)}</b>${badge(x.status, x.status === 'Belum scan' ? 'mut' : null)}</div>`).join('')}</div>` : UI.empty('task_alt', 'Semua siswa tercatat hadir')}</div>`;
      const sel = document.getElementById('wlK'); if (sel) sel.onchange = () => { loadK(sel.value); };
    };
    let kelas = p.kelasId || '';
    const loadK = k => { kelas = k; API.swr('wali.beranda', k ? { kelasId: k } : {}, draw); };
    UI.on(el, 'click', '[data-sw]', b => ctx.go('siswa', { siswaId: b.dataset.sw }));
    loadK(kelas);
  }

  /* ---------- IZIN ---------- */
  function izin(el, p, ctx) {
    let status = 'Menunggu', kelas = '', data = null, pilih = {};
    el.innerHTML = `<div class="chips mb16" id="wlF">${['Menunggu', 'Disetujui', 'Ditolak', ''].map(s => `<span class="chip${s === status ? ' on' : ''}" data-s="${s}">${s || 'Semua'}</span>`).join('')}</div><div id="wlL">${skel()}</div>`;
    const draw = d => {
      data = d;
      const box = document.getElementById('wlL');
      if (!d.items.length) { box.innerHTML = UI.empty('inbox', 'Tidak ada pengajuan', status === 'Menunggu' ? 'Belum ada pengajuan izin/sakit yang menunggu.' : ''); return; }
      const mn = d.items.filter(x => x.status === 'Menunggu');
      box.innerHTML = `${mn.length > 1 ? `<div class="row between mb8"><span class="small muted">${mn.length} menunggu</span><button class="btn sm pri" id="wlAll">${ic('done_all', 'ic-sm')} Setujui terpilih</button></div>` : ''}
      <div class="list">${d.items.map(x => `<div class="wl-izin"><div class="row">${x.status === 'Menunggu' && mn.length > 1 ? `<input type="checkbox" data-ck="${esc(x.id)}">` : ''}${UI.avatar(x.nama)}<div class="grow"><b>${esc(x.nama)}</b><div class="small muted">NISN ${esc(x.nisn)}</div></div>${badge(x.status)}</div>
        <div class="row wrap">${badge(x.jenis, x.jenis === 'Sakit' ? 'info' : 'warn')}<span class="small">${UI.tgl(x.mulai, 'pendek')}${x.selesai !== x.mulai ? ' – ' + UI.tgl(x.selesai, 'pendek') : ''}</span></div>
        <div class="small">${esc(x.alasan || '-')}</div>${x.lampiran ? `<a class="small" target="_blank" rel="noopener" href="${esc(x.lampiran)}">${ic('attach_file', 'ic-sm')} Lihat lampiran</a>` : ''}
        ${x.catatan ? `<div class="small muted">Catatan: ${esc(x.catatan)}</div>` : ''}
        ${x.status === 'Menunggu' ? `<div class="row"><button class="btn sm dng" data-tolak="${esc(x.id)}">Tolak</button><button class="btn sm pri grow" data-setuju="${esc(x.id)}">${ic('check', 'ic-sm')} Setujui</button></div>` : ''}</div>`).join('')}</div>`;
    };
    const load = () => API.swr('wali.izin.daftar', Object.assign({ status }, kelas ? { kelasId: kelas } : {}), draw);
    UI.on(el, 'click', '#wlF [data-s]', c => { status = c.dataset.s; el.querySelectorAll('#wlF .chip').forEach(x => x.classList.toggle('on', x === c)); document.getElementById('wlL').innerHTML = skel(); load(); });
    UI.on(el, 'click', '[data-setuju]', async b => { const id = b.dataset.setuju; if (await UI.busy(b, API.write('wali.izin.putuskan', { id, keputusan: 'Disetujui' }))) { UI.toast('Pengajuan disetujui.'); load(); } });
    UI.on(el, 'click', '[data-tolak]', b => {
      const id = b.dataset.tolak, m = UI.modal({ judul: 'Tolak pengajuan', isi: UI.field({ label: 'Alasan penolakan', name: 'catatan', type: 'textarea', required: true, hint: 'Alasan akan dikirim ke siswa/orang tua.' }),
        aksi: [{ label: 'Batal' }, { label: 'Tolak', kelas: 'dng', klik: async () => { const c = m.body.querySelector('[name=catatan]').value.trim(); if (!c) { UI.toast('Alasan wajib diisi.', 'err'); return false; } const r = await API.write('wali.izin.putuskan', { id, keputusan: 'Ditolak', catatan: c }); UI.toast('Pengajuan ditolak.'); load(); return r ? true : false; } }] });
    });
    UI.on(el, 'change', '[data-ck]', c => { pilih[c.dataset.ck] = c.checked; });
    UI.on(el, 'click', '#wlAll', async b => {
      const ids = Object.keys(pilih).filter(k => pilih[k]); if (!ids.length) return UI.toast('Centang pengajuan yang akan disetujui.', 'warn');
      if (!await UI.confirm('Setujui ' + ids.length + ' pengajuan terpilih?', { ok: 'Setujui' })) return;
      if (await UI.busy(b, API.write('wali.izin.massal', { ids }))) { pilih = {}; UI.toast(ids.length + ' pengajuan disetujui.'); load(); }
    });
    load();
  }

  /* ---------- PERANGKAT ---------- */
  function perangkat(el, p, ctx) {
    let status = 'Menunggu';
    el.innerHTML = `<div class="chips mb16" id="wlF">${['Menunggu', 'Disetujui', ''].map(s => `<span class="chip${s === status ? ' on' : ''}" data-s="${s}">${s || 'Semua'}</span>`).join('')}</div><div id="wlL">${skel()}</div>`;
    const draw = d => {
      document.getElementById('wlL').innerHTML = `<div class="infobar mb16">${ic('info')}<span>${d.belumPunya} siswa belum punya perangkat yang disetujui. Siswa hanya bisa scan dari perangkat yang Anda setujui.</span></div>` +
        (d.items.length ? `<div class="list">${d.items.map(x => `<div class="wl-izin"><div class="row">${UI.avatar(x.nama)}<div class="grow"><b>${esc(x.nama)}</b><div class="small muted">${ic('smartphone', 'ic-sm')} ${esc(x.perangkat || 'Perangkat')} ${x.kode ? '· ' + esc(x.kode) : ''}</div></div>${badge(x.status)}</div><div class="small muted">Diajukan ${UI.tgl(x.didaftarkan, 'pendek')}</div>
        ${x.status === 'Menunggu' ? `<div class="row"><button class="btn sm dng" data-kep="Ditolak" data-id="${esc(x.id)}">Tolak</button><button class="btn sm pri grow" data-kep="Disetujui" data-id="${esc(x.id)}">${ic('check', 'ic-sm')} Setujui</button></div>` : ''}
        ${x.status === 'Disetujui' ? `<div><button class="btn sm" data-kep="Dicabut" data-id="${esc(x.id)}">Cabut persetujuan</button></div>` : ''}</div>`).join('')}</div>` : UI.empty('phonelink_lock', 'Tidak ada data perangkat'));
    };
    const load = () => API.swr('wali.perangkat.daftar', { status }, draw);
    UI.on(el, 'click', '#wlF [data-s]', c => { status = c.dataset.s; el.querySelectorAll('#wlF .chip').forEach(x => x.classList.toggle('on', x === c)); document.getElementById('wlL').innerHTML = skel(); load(); });
    UI.on(el, 'click', '[data-kep]', async b => {
      const kep = b.dataset.kep; if (kep !== 'Disetujui' && !await UI.confirm(kep === 'Dicabut' ? 'Cabut persetujuan perangkat ini? Siswa tidak bisa scan dari perangkat ini lagi.' : 'Tolak perangkat ini?', { bahaya: true, ok: kep })) return;
      if (await UI.busy(b, API.write('wali.perangkat.putuskan', { id: b.dataset.id, keputusan: kep }))) { UI.toast('Perangkat ' + kep.toLowerCase() + '.'); load(); }
    });
    load();
  }

  /* ---------- REKAP ---------- */
  function rekap(el, p, ctx) {
    let bulan = p.bulan || UI.today().slice(0, 7), tab = 'hadir', kelas = '', data = null;
    el.innerHTML = `<div class="row wrap mb16"><div class="field" style="margin:0"><input type="month" id="wlB" value="${bulan}"></div><button class="btn sm" id="wlX">${ic('download', 'ic-sm')} Unduh CSV</button></div><div id="wlT"></div><div id="wlL">${skel()}</div>`;
    const tabs = document.getElementById('wlT'); UI.tabs(tabs, [{ id: 'hadir', label: 'Kehadiran' }, { id: 'nilai', label: 'Nilai' }], tab, t => { tab = t; if (data) draw(data); });
    const draw = d => {
      data = d; const box = document.getElementById('wlL'), r = d.ringkas;
      if (tab === 'hadir') {
        box.innerHTML = `<div class="stats s4 mb16">${UI.stat(r.persen + '%', 'Kehadiran', 'mint')}${UI.stat(r.terlambat, 'Terlambat', 'peach')}${UI.stat(r.izin + r.sakit, 'Izin/Sakit', 'sky')}${UI.stat(r.alpa, 'Alpa', 'rose')}</div>
        <div class="small muted mb8">${d.kelasNama} · ${d.hariEfektif} hari efektif</div>` + UI.table({ klik: true, kosong: 'Belum ada siswa', baris: d.kehadiran, kolom: [{ k: 'nama', l: 'Nama', r: x => `<b>${esc(x.nama)}</b>` }, { k: 'hadir', l: 'H', rata: 'center' }, { k: 'terlambat', l: 'T', rata: 'center' }, { k: 'sakit', l: 'S', rata: 'center' }, { k: 'izin', l: 'I', rata: 'center' }, { k: 'alpa', l: 'A', rata: 'center', r: x => x.alpa ? `<span class="wl-low">${x.alpa}</span>` : 0 }, { k: 'persen', l: '%', rata: 'center', r: x => `<span class="wl-pct ${x.persen < 80 ? 'wl-low' : ''}">${x.persen}%</span>` }] });
      } else {
        const n = d.nilai;
        if (!n || !n.mapel || !n.mapel.length) { box.innerHTML = UI.empty('grade', 'Belum ada nilai', 'Nilai muncul setelah guru mapel menginput asesmen.'); return; }
        box.innerHTML = `<div class="small muted mb8">Semester ${esc(d.semester)} · ${esc(d.ta)} · nilai di bawah KKM ditandai merah</div>` + UI.table({ klik: true, baris: n.siswa, kolom: [{ k: 'nama', l: 'Nama', r: x => `<b>${esc(x.nama)}</b>` }].concat(n.mapel.map(m => ({ l: m.nama + ' (' + m.kkm + ')', rata: 'center', r: x => { const v = x.per[m.mapelId]; return v == null || v === '' ? '-' : `<span class="${Number(v) < Number(m.kkm) ? 'wl-low' : ''}">${esc(v)}</span>`; } }))) });
      }
      box.querySelectorAll('tr[data-i]').forEach(tr => tr.onclick = () => { const row = (tab === 'hadir' ? d.kehadiran : d.nilai.siswa)[tr.dataset.i]; if (row) ctx.go('siswa', { siswaId: row.siswaId }); });
    };
    const load = () => { document.getElementById('wlL').innerHTML = skel(); API.swr('wali.rekap', Object.assign({ bulan }, kelas ? { kelasId: kelas } : {}), draw); };
    document.getElementById('wlB').onchange = e => { bulan = e.target.value || bulan; load(); };
    document.getElementById('wlX').onclick = () => { if (!data) return; const rows = [['Nama', 'NISN', 'Hadir', 'Terlambat', 'Sakit', 'Izin', 'Alpa', 'Persen']].concat(data.kehadiran.map(x => [x.nama, x.nisn, x.hadir, x.terlambat, x.sakit, x.izin, x.alpa, x.persen])); UI.download('rekap-' + data.kelasNama + '-' + data.bulan + '.csv', rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv'); };
    load();
  }

  /* ---------- DETAIL SISWA ---------- */
  function siswa(el, p, ctx) {
    if (!p.siswaId) return ctx.go('rekap');
    el.innerHTML = skel(); let bulan = p.bulan || UI.today().slice(0, 7);
    const draw = d => {
      const s = d.siswa, r = d.rekap;
      el.innerHTML = `<div class="card mb16 row">${UI.avatar(s.nama, s.foto)}<div class="grow"><h3>${esc(s.nama)}</h3><div class="small muted">NISN ${esc(s.nisn)} · ${esc(s.kelasNama)}</div></div>${s.waOrtu ? `<a class="btn sm pri" target="_blank" rel="noopener" href="${wa(s.waOrtu, 'Yth. orang tua/wali ' + s.nama + ', ')}">${ic('chat', 'ic-sm')} WA Ortu</a>` : ''}</div>
      <div class="card mb16"><dl class="kv"><dt>Orang tua</dt><dd>${esc(s.namaOrtu || '-')}</dd><dt>WA Orang tua</dt><dd>${esc(s.waOrtuTampil || '-')}</dd><dt>Email</dt><dd>${esc(s.email || '-')}</dd></dl>${d.binaan.length ? `<div class="mt8">${badge('Dalam pendampingan BK', 'info')}</div>` : ''}</div>
      <div class="row between mb8"><h3>Kehadiran</h3><input type="month" class="inp" style="width:auto" id="wlSB" value="${esc(d.bulan)}"></div>
      <div class="stats s4 mb16">${UI.stat(r.Hadir, 'Hadir', 'mint')}${UI.stat(r.Terlambat, 'Terlambat', 'peach')}${UI.stat(r.Sakit + r.Izin, 'Izin/Sakit', 'sky')}${UI.stat(r.Alpa, 'Alpa', 'rose')}</div>
      <div class="card mb16"><div class="small muted mb8">${d.hariEfektif} hari efektif · ${r.persen}% hadir</div>${d.harian.length ? d.harian.map(h => `<span class="wl-cell wl-${stCls[h.status] || 'X'}" title="${esc(h.tanggal + ' ' + h.status)}">${Number(h.tanggal.slice(8))}</span>`).join('') : '<span class="muted small">Belum ada hari efektif.</span>'}</div>
      <div class="card mb16"><h3>Nilai Semester Ini</h3>${d.nilai.length ? d.nilai.map(m => `<div class="row between" style="padding:6px 0;border-top:1px solid var(--border)"><span>${esc(m.nama)} <span class="small muted">KKM ${esc(m.kkm)}</span></span><b class="${m.nilai != null && Number(m.nilai) < Number(m.kkm) ? 'wl-low' : ''}">${m.nilai == null ? '-' : esc(m.nilai)}</b></div>`).join('') : '<div class="muted small">Belum ada nilai.</div>'}</div>
      <div class="card"><h3>Izin & Perangkat</h3>${d.izin.length ? d.izin.map(z => `<div class="row between small" style="padding:4px 0">${badge(z.jenis, 'info')}<span>${UI.tgl(z.mulai, 'pendek')}</span>${badge(z.status)}</div>`).join('') : '<div class="muted small">Belum ada pengajuan.</div>'}<div class="mt8">${d.perangkat.length ? d.perangkat.map(x => badge(x.nama + ' · ' + x.status)).join(' ') : '<span class="muted small">Belum ada perangkat terdaftar.</span>'}</div></div>`;
      document.getElementById('wlSB').onchange = e => { bulan = e.target.value || bulan; load(); };
    };
    const load = () => API.swr('wali.siswa.detail', { siswaId: p.siswaId, bulan }, draw);
    load();
  }

  Pages.register('WALI', [
    { id: 'beranda', title: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'izin', title: 'Persetujuan Izin', short: 'Izin', icon: 'approval', bottom: true, render: izin },
    { id: 'perangkat', title: 'Perangkat Siswa', short: 'Perangkat', icon: 'phonelink_lock', bottom: true, render: perangkat },
    { id: 'rekap', title: 'Rekap Kelas', short: 'Rekap', icon: 'assessment', bottom: true, render: rekap },
    { id: 'siswa', title: 'Detail Siswa', icon: 'person', sembunyi: true, render: siswa }
  ]);
})();

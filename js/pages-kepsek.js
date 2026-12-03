/* pages-kepsek.js — Portal Kepala Sekolah: dashboard eksekutif, eskalasi kasus (tanpa isi konseling), kelengkapan & nilai. */
(() => {
  const { esc, ic } = UI;
  const pct = (a, b) => UI.persen(a, b);

  function dasbor(el, p, ctx) {
    el.innerHTML = UI.hero('Dashboard Eksekutif', UI.tgl(UI.today(), 'hari')) + UI.profileCard(ctx.me, 'Kepala Sekolah') + UI.skel(4, true);
    API.swr('kepsek.dashboard', {}, d => {
      const s = d.siswa, hadir = s.hadir + s.terlambat;
      el.innerHTML = UI.hero('Dashboard Eksekutif', UI.tgl(d.tanggal, 'hari')) + UI.profileCard(ctx.me, 'Kepala Sekolah') + `
      <div class="stats s4 mb16">${UI.stat(pct(hadir, s.total) + '%', 'Kehadiran siswa', 'mint')}${UI.stat(d.guru.hadir + '/' + d.guru.total, 'Guru hadir', 'sky')}${UI.stat(d.jurnal.persen + '%', 'Jurnal terverifikasi', 'lav')}${UI.stat(d.kbm.persen + '%', 'Kelengkapan KBM', 'peach')}</div>
      <div class="grid g2 mb16">
        <div class="card"><h3>Kehadiran siswa hari ini</h3><div class="row" style="gap:16px">${SJChart.donut([{ v: s.hadir, c: '#4C9A1F' }, { v: s.terlambat, c: '#F2994A' }, { v: s.izin + s.sakit, c: '#2F80ED' }, { v: s.alpa, c: '#DC2626' }, { v: s.belum, c: '#CBD5E1' }], 130)}
          <div class="small col" style="gap:4px"><span><b>${s.hadir}</b> Hadir</span><span><b>${s.terlambat}</b> Terlambat</span><span><b>${s.izin}</b> Izin · <b>${s.sakit}</b> Sakit</span><span><b>${s.alpa}</b> Alpa</span><span class="muted"><b>${s.belum}</b> belum scan</span></div></div></div>
        <div class="card"><h3>Tren kehadiran 14 hari</h3>${SJChart.line(d.tren.map(t => ({ l: t.tanggal.slice(8) + '/' + t.tanggal.slice(5, 7), v: t.persen })), { max: 100, min: 0 })}</div>
      </div>
      <div class="grid g2 mb16">
        <div class="card"><h3>Jurnal mengajar bulan ini</h3>${UI.progress(d.jurnal.persen)}<div class="small muted mt8">${d.jurnal.terverifikasi} terverifikasi · ${d.jurnal.menunggu} menunggu · ${d.jurnal.revisi} revisi (dari ${d.jurnal.total})</div></div>
        <div class="card"><h3>Kelengkapan KBM hari ini</h3>${UI.progress(d.kbm.persen)}<div class="small muted mt8">${d.kbm.jamKosong} jam kosong · ${d.kbm.belumJurnal} belum jurnal · ${d.kbm.guruTidakHadir} guru tidak hadir</div></div>
      </div>
      <div class="card mb16" data-go="eskalasi" style="cursor:pointer"><div class="row between"><h3>Pembinaan BK (ringkasan)</h3>${ic('chevron_right')}</div>
        <div class="stats s4"><div class="stat t-rose"><b>${d.kasus.eskalasiAktif}</b><span>Eskalasi aktif</span></div><div class="stat t-peach"><b>${d.kasus.baru}</b><span>Baru</span></div><div class="stat t-sky"><b>${d.kasus.pembinaan}</b><span>Dibina</span></div><div class="stat t-mint"><b>${d.kasus.selesai}</b><span>Selesai</span></div></div>
        <div class="small muted mt8">Isi konseling bersifat rahasia dan tidak ditampilkan.</div></div>
      <div class="grid g2"><div class="card"><h3>Rata-rata nilai per mata pelajaran</h3>${d.nilaiMapel.length ? SJChart.hbars(d.nilaiMapel.map(x => ({ l: x.nama, v: x.rata })), 100) : '<div class="muted small">Belum ada nilai.</div>'}</div>
        <div class="card"><h3>Rata-rata nilai per kelas</h3>${d.nilaiKelas.length ? SJChart.hbars(d.nilaiKelas.map(x => ({ l: x.nama, v: x.rata })), 100) : '<div class="muted small">Belum ada nilai.</div>'}</div></div>`;
    });
    const t = setInterval(() => { if (!document.hidden) API.get('kepsek.dashboard', {}, { ttl: 0 }).then(() => { }).catch(() => { }); }, 60000);
    return () => clearInterval(t);
  }

  function eskalasi(el, p, ctx) {
    const tampil = d => {
      el.innerHTML = `<div class="card mb16"><b>${d.menunggu}</b> kasus eskalasi menunggu arahan Kepala Sekolah.<div class="small muted">Hanya kasus yang dieskalasi BK yang tampil. Isi konseling tidak dibagikan.</div></div>` +
        (d.baris.length ? `<div class="list">${d.baris.map(k => `<div class="li click" data-id="${k.id}">${ic(k.arahan ? 'task_alt' : 'priority_high')}<div class="grow"><b>${esc(k.siswa)}</b> ${UI.grade(k.kelas)}<div class="small muted">${esc(k.kelas)} · ${esc(k.pemicu)} (${esc(k.jumlah)}×) · ${esc(k.periode)}</div></div>${k.arahan ? UI.badge('Ada arahan', 'ok') : UI.badge('Menunggu', 'warn')}</div>`).join('')}</div>` : UI.empty('shield', 'Tidak ada kasus eskalasi', 'Belum ada kasus yang diteruskan ke Kepala Sekolah.'));
      UI.on(el, 'click', '[data-id]', li => {
        const k = d.baris.find(x => x.id === li.dataset.id), canEdit = ctx.me.role === 'KEPSEK';
        UI.modal({ judul: k.siswa, isi: `<dl class="kv mb16"><dt>Kelas</dt><dd>${esc(k.kelas)}</dd><dt>NISN</dt><dd>${esc(k.nisn)}</dd><dt>Pemicu</dt><dd>${esc(k.pemicu)} — ${esc(k.jumlah)}× (${esc(k.periode)})</dd><dt>Status</dt><dd>${UI.badge(k.status)}</dd><dt>Dieskalasi</dt><dd>${UI.tgl(k.tglEskalasi)}</dd></dl>${canEdit ? UI.field({ label: 'Arahan Kepala Sekolah', name: 'arahan', type: 'textarea', value: k.arahan, required: true }) : `<p>${esc(k.arahan || 'Belum ada arahan.')}</p>`}`,
          aksi: canEdit ? [{ label: 'Batal' }, { label: 'Simpan arahan', kelas: 'pri', klik: async m => { const arahan = m.body.querySelector('[name=arahan]').value.trim(); if (!arahan) { UI.toast('Arahan wajib diisi.', 'err'); return false; } await API.write('kepsek.eskalasi.arahan', { id: k.id, arahan }); UI.toast('Arahan tersimpan.'); ctx.refresh(); } }] : [] });
      });
    };
    el.innerHTML = UI.skel(4, true);
    API.swr('kepsek.eskalasi.daftar', {}, tampil);
  }

  Pages.register('KEPSEK', [
    { id: 'beranda', title: 'Dashboard', icon: 'dashboard', bottom: true, hero: true, render: dasbor },
    { id: 'eskalasi', title: 'Eskalasi Kasus', short: 'Eskalasi', icon: 'priority_high', bottom: true, render: eskalasi }
  ]);
})();

/* pages-admin.js — Portal Admin: beranda, siswa, guru, pengguna, impor Excel/Dapodik, naik kelas. */
(() => {
  const { esc, ic } = UI;
  const PERAN = ['GURU', 'WALI', 'BK', 'WAKA', 'KEPSEK', 'ADMIN'];
  const opsi = () => API.get('master.opsi', {}, { ttl: 60 });

  /* tabel generik berhalaman: cfg {aksi, judul, cari, kolom, filter(opsi)->html, tambah(), edit(row)} */
  function daftar(el, cfg, ctx) {
    const st = { page: 1, q: '', f: {} };
    el.innerHTML = `<div class="row wrap mb16"><input class="inp grow" id="dq" placeholder="${esc(cfg.cari || 'Cari…')}" style="max-width:360px">${cfg.filter ? `<span id="dfil" class="row"></span>` : ''}<span class="grow"></span>${cfg.tambah ? `<button class="btn pri" id="dtambah">${ic('add')} Tambah</button>` : ''}${cfg.extra || ''}</div><div id="dinfo" class="small muted mb8"></div><div id="dtab">${UI.skel(5)}</div><div id="dpg" class="row between mt16"></div>`;
    if (cfg.filter) cfg.filter(el.querySelector('#dfil'), st, () => { st.page = 1; muat(); });
    const muat = () => API.swr(cfg.aksi, Object.assign({ q: st.q, page: st.page, per: 25 }, st.f), d => {
      cfg.rows = d.rows; el.querySelector('#dinfo').innerHTML = (cfg.info ? cfg.info(d) : '') + ` ${d.total} data`;
      el.querySelector('#dtab').innerHTML = UI.table({ kolom: cfg.kolom, baris: d.rows, klik: !!cfg.edit, kosong: 'Tidak ada data' });
      el.querySelector('#dpg').innerHTML = d.halaman > 1 ? `<button class="btn sm" ${d.page <= 1 ? 'disabled' : ''} id="pv">‹ Sebelumnya</button><span class="small">Hal ${d.page}/${d.halaman}</span><button class="btn sm" ${d.page >= d.halaman ? 'disabled' : ''} id="nx">Berikutnya ›</button>` : '';
      const pv = el.querySelector('#pv'), nx = el.querySelector('#nx'); if (pv) pv.onclick = () => { st.page--; muat(); }; if (nx) nx.onclick = () => { st.page++; muat(); };
    }).catch(e => UI.toast(e.message, 'err'));
    el.querySelector('#dq').oninput = UI.debounce(e => { st.q = e.target.value.trim(); st.page = 1; muat(); }, 300);
    if (cfg.tambah) el.querySelector('#dtambah').onclick = () => cfg.tambah(muat);
    UI.on(el, 'click', 'tr[data-i]', tr => cfg.edit(cfg.rows[Number(tr.dataset.i)], muat));
    muat();
    return muat;
  }

  function formModal(judul, fields, aksiSimpan, buat, saat, hapus) {
    const m = UI.modal({ judul, lebar: 'lg', isi: `<form class="grid g2" style="gap:0 12px">${UI.fields(fields)}</form>`, aksi: [{ label: 'Batal' }].concat(hapus ? [{ label: 'Hapus', kelas: 'dng', klik: async () => { if (!await UI.confirm(hapus.pesan, { bahaya: true, ok: 'Hapus' })) return false; await API.write(hapus.aksi, hapus.data); UI.toast('Dihapus.'); saat(); } }] : []).concat([{ label: 'Simpan', kelas: 'pri', klik: async () => { const r = UI.formData(m.body); const v = await API.write(aksiSimpan, buat(r)); UI.toast('Tersimpan.'); saat(v); } }]) });
    return m;
  }

  /* ---------- Beranda ---------- */
  function beranda(el, p, ctx) {
    el.innerHTML = UI.hero('Administrator', UI.tgl(UI.today(), 'hari')) + UI.profileCard(ctx.me, 'Administrator sistem') + UI.skel(3, true);
    API.swr('admin.beranda', {}, d => {
      const h = d.hitung, r = d.hariIni.rekap;
      el.innerHTML = UI.hero('Halo, ' + ctx.me.nama.split(' ')[0], d.sekolah + ' · TA ' + d.ta.Tahun + ' ' + d.ta.Semester) + UI.profileCard(ctx.me, 'Administrator sistem') + `
      <div class="stats s4 mb16">${UI.stat(h.siswa, 'Siswa aktif', 'mint')}${UI.stat(h.guru, 'Guru & staf', 'sky')}${UI.stat(h.kelas, 'Rombel', 'lav')}${UI.stat(h.pengguna, 'Pengguna aktif', 'peach')}</div>
      ${d.cek.length ? `<div class="card mb16"><h3>Perlu perhatian</h3><div class="list">${d.cek.map(c => `<div class="li click" data-go="${c.ke === 'sistem' ? 'rahasia' : c.ke === 'notifwa' ? 'wa-setting' : c.ke}">${ic(c.jenis === 'bad' ? 'error' : c.jenis === 'warn' ? 'warning' : 'info')}<span class="grow">${esc(c.teks)}</span>${ic('chevron_right')}</div>`).join('')}</div></div>` : `<div class="infobar mb16">${ic('verified')}<div>Konfigurasi dasar sudah lengkap.</div></div>`}
      <div class="tiles mb16">${UI.tile('groups', 'Data Siswa', 'mint', 'siswa')}${UI.tile('badge', 'Kartu Identitas', 'sky', 'kartu')}${UI.tile('upload_file', 'Impor Data', 'peach', 'impor')}${UI.tile('calendar_month', 'Kalender', 'lav', 'kalender')}</div>
      <div class="card mb16"><h3>Absensi hari ini</h3>${d.hariIni.efektif ? `<div class="stats s4"><div class="stat t-mint"><b>${r.Hadir}</b><span>Hadir</span></div><div class="stat t-peach"><b>${r.Terlambat}</b><span>Terlambat</span></div><div class="stat t-sky"><b>${(r.Izin || 0) + (r.Sakit || 0)}</b><span>Izin/Sakit</span></div><div class="stat t-rose"><b>${r.Alpa}</b><span>Alpa</span></div></div>` : '<div class="muted">Bukan hari efektif.</div>'}</div>
      <div class="card"><div class="row between"><h3>Aktivitas terbaru</h3><a data-go="audit">Semua</a></div>${d.aktivitas.map(a => `<div class="small" style="padding:6px 0;border-top:1px solid var(--border)"><b>${esc(a.Aksi)}</b> · ${esc(a.Oleh)} <span class="muted">${esc(String(a.Waktu).slice(5, 16).replace('T', ' '))}</span></div>`).join('') || '<div class="muted small">Belum ada aktivitas.</div>'}</div>`;
    });
  }

  /* ---------- Siswa ---------- */
  function siswa(el, p, ctx) {
    opsi().then(o => {
      const kelasOpt = [{ v: '', t: '— Pilih kelas —' }].concat(o.kelas.map(k => ({ v: k.id, t: k.nama })));
      const flds = r => [{ label: 'NISN', name: 'NISN', value: r.NISN, required: true }, { label: 'Nama lengkap', name: 'Nama', value: r.Nama, required: true }, { label: 'Kelas', name: 'KelasID', type: 'select', value: r.KelasID, options: kelasOpt }, { label: 'Jenis kelamin', name: 'JK', type: 'select', value: r.JK, options: ['', 'L', 'P'] }, { label: 'Email Google (untuk login)', name: 'Email', type: 'email', value: r.Email }, { label: 'WA orang tua', name: 'WAOrtu', value: r.WAOrtu, placeholder: '08xxxxxxxxxx' }, { label: 'Nama orang tua/wali', name: 'NamaOrtu', value: r.NamaOrtu }, { label: 'Status', name: 'Status', type: 'select', value: r.Status || 'Aktif', options: ['Aktif', 'Nonaktif', 'Lulus', 'Pindah'] }];
      const buka = (r, muat) => { r = r || {}; formModal(r.SiswaID ? 'Ubah siswa' : 'Tambah siswa', flds(r), 'siswa.simpan', f => ({ row: Object.assign({}, f, { SiswaID: r.SiswaID || '' }) }), muat, r.SiswaID ? { aksi: 'siswa.hapus', data: { id: r.SiswaID }, pesan: 'Nonaktifkan siswa ini?' } : null); };
      daftar(el, { aksi: 'siswa.list', cari: 'Cari nama, NISN, email, kelas…', tambah: m => buka(null, m), edit: buka,
        filter: (box, st, go) => { box.innerHTML = `<select class="inp" id="fk" style="width:150px"><option value="">Semua kelas</option>${o.kelas.map(k => `<option value="${k.id}">${esc(k.nama)}</option>`).join('')}</select><select class="inp" id="fs" style="width:130px"><option value="">Semua status</option><option>Aktif</option><option>Nonaktif</option><option>Lulus</option></select>`; box.querySelector('#fk').onchange = e => { st.f.kelasId = e.target.value; go(); }; box.querySelector('#fs').onchange = e => { st.f.status = e.target.value; go(); }; },
        info: d => d.ringkas ? `Aktif ${d.ringkas.Aktif || 0} · Nonaktif ${d.ringkas.Nonaktif || 0} · Lulus ${d.ringkas.Lulus || 0} ·` : '',
        kolom: [{ l: 'Nama', r: s => `<b>${esc(s.Nama)}</b><div class="small muted">${esc(s.NISN)}</div>` }, { l: 'Kelas', r: s => esc(s.KelasNama || '-') }, { l: 'Email', r: s => s.Email ? esc(s.Email) : '<span class="flag small">belum ada</span>' }, { l: 'WA Ortu', k: 'WAOrtu' }, { l: 'Status', r: s => UI.badge(s.Status || 'Aktif') }] }, ctx);
    });
  }

  /* ---------- Guru ---------- */
  function guru(el, p, ctx) {
    const flds = r => [{ label: 'Nama lengkap', name: 'Nama', value: r.Nama, required: true }, { label: 'NIP/NUPTK', name: 'NIP', value: r.NIP }, { label: 'Email Google', name: 'Email', type: 'email', value: r.Email }, { label: 'WA', name: 'WA', value: r.WA }, { label: 'Mapel', name: 'Mapel', value: r.Mapel }, { label: 'Jenis kelamin', name: 'JK', type: 'select', value: r.JK, options: ['', 'L', 'P'] }, { label: 'Peran (pisah koma)', name: 'Peran', value: r.Peran || 'GURU', hint: 'Pilihan: ' + PERAN.join(', ') + '. Wali Kelas & BK otomatis dari data kelas.' }, { label: 'Status', name: 'Status', type: 'select', value: r.Status || 'Aktif', options: ['Aktif', 'Nonaktif'] }];
    const buka = (r, muat) => { r = r || {}; formModal(r.GuruID ? 'Ubah guru' : 'Tambah guru', flds(r), 'guru.simpan', f => ({ row: Object.assign({}, f, { GuruID: r.GuruID || '' }) }), muat, r.GuruID ? { aksi: 'guru.hapus', data: { id: r.GuruID }, pesan: 'Nonaktifkan guru ini beserta akses loginnya?' } : null); };
    daftar(el, { aksi: 'guru.list', cari: 'Cari nama, NIP, email…', tambah: m => buka(null, m), edit: buka,
      kolom: [{ l: 'Nama', r: g => `<b>${esc(g.Nama)}</b><div class="small muted">${esc(g.NIP || '')}</div>` }, { l: 'Mapel', k: 'Mapel' }, { l: 'Email', r: g => g.Email ? esc(g.Email) : '<span class="flag small">belum ada</span>' }, { l: 'Peran', r: g => esc((g.Peran || '') + (g.WaliKelas ? ' · Wali ' + g.WaliKelas : '')) }, { l: 'Status', r: g => UI.badge(g.Status || 'Aktif') }] }, ctx);
  }

  /* ---------- Pengguna ---------- */
  function pengguna(el, p, ctx) {
    const buka = (r, muat) => { r = r || {}; const baru = !r.Email; const m = formModal(baru ? 'Tambah akses pengguna' : 'Ubah akses', [{ label: 'Email Google', name: 'Email', type: 'email', value: r.Email, required: true, readonly: !baru }, { label: 'Nama', name: 'Nama', value: r.Nama }, { label: 'Peran (pisah koma)', name: 'Peran', value: r.Peran || 'GURU', hint: 'SISWA, GURU, WALI, BK, WAKA, KEPSEK, ADMIN' }, { label: 'RefID (ID siswa/guru)', name: 'RefID', value: r.RefID }, { label: 'Status', name: 'Status', type: 'select', value: r.Status || 'Aktif', options: ['Aktif', 'Nonaktif'] }], 'pengguna.simpan', f => ({ row: f }), muat, baru ? null : { aksi: 'pengguna.hapus', data: { email: r.Email }, pesan: 'Hapus akses pengguna ini?' }); };
    daftar(el, { aksi: 'pengguna.list', cari: 'Cari email, nama, peran…', tambah: m => buka(null, m), edit: buka, kolom: [{ l: 'Pengguna', r: u => `<b>${esc(u.Nama)}</b><div class="small muted">${esc(u.Email)}</div>` }, { l: 'Peran', r: u => esc(u.Peran) }, { l: 'Jenis', k: 'Jenis' }, { l: 'Status', r: u => UI.badge(u.Status) }] }, ctx);
  }

  /* ---------- Impor Excel/Dapodik ---------- */
  function impor(el, p, ctx) {
    let rows = [], nama = '', jenis = 'siswa';
    el.innerHTML = `<div class="card mb16"><h3>Impor data dari Excel / CSV / Dapodik</h3><p class="muted small">Baca kolom otomatis dari judul (NISN, Nama, Kelas/Rombel, Email, No HP, dst). Aman diulang: data yang sama diperbarui, bukan digandakan.</p>
      <div class="chips mb8" id="ij"><span class="chip on" data-j="siswa">Data siswa</span><span class="chip" data-j="guru">Data guru/GTK</span></div>
      <input type="file" id="ifile" accept=".xlsx,.xls,.csv" class="inp" style="height:auto;padding:10px"><div id="ires" class="mt16"></div></div>
      <h3 class="mb8">Riwayat impor</h3><div id="irw">${UI.skel(2)}</div>`;
    const hasil = (r, dry) => `<div class="card flat"><div class="stats s4"><div class="stat t-mint"><b>${r.tambah}</b><span>Baru</span></div><div class="stat t-sky"><b>${r.perbarui}</b><span>Diperbarui</span></div><div class="stat t-peach"><b>${r.lewati || 0}</b><span>Dilewati</span></div><div class="stat t-rose"><b>${r.gagal}</b><span>Gagal</span></div></div>${(r.kelasBaru || []).length ? `<div class="small mt8">Kelas baru dibuat: ${esc(r.kelasBaru.join(', '))}</div>` : ''}${(r.galat || []).length ? `<div class="small mt8 flag"><b>Galat:</b>${r.galat.map(g => `<div>${esc(typeof g === 'string' ? g : JSON.stringify(g))}</div>`).join('')}</div>` : ''}${(r.peringatan || []).length ? `<div class="small mt8 muted"><b>Peringatan:</b>${r.peringatan.map(g => `<div>${esc(typeof g === 'string' ? g : JSON.stringify(g))}</div>`).join('')}</div>` : ''}</div>`;
    const kirim = async (dry, btn) => {
      const agg = { tambah: 0, perbarui: 0, lewati: 0, gagal: 0, kelasBaru: [], galat: [], peringatan: [] };
      for (let i = 0; i < rows.length; i += 300) {
        const r = await API.write('impor.' + jenis, { rows: rows.slice(i, i + 300), dryRun: dry, berkas: nama, bagian: Math.floor(i / 300) + 1 });
        ['tambah', 'perbarui', 'lewati', 'gagal'].forEach(k => agg[k] += r[k] || 0); ['kelasBaru', 'galat', 'peringatan'].forEach(k => agg[k] = agg[k].concat(r[k] || []));
      }
      return agg;
    };
    UI.on(el, 'click', '#ij .chip', c => { jenis = c.dataset.j; el.querySelectorAll('#ij .chip').forEach(x => x.classList.toggle('on', x === c)); });
    el.querySelector('#ifile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; nama = f.name; const box = el.querySelector('#ires'); box.innerHTML = UI.skel(2);
      try {
        await UI.loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }); const ws = wb.Sheets[wb.SheetNames[0]];
        let raw = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false, header: 1 });
        let hi = raw.findIndex(r => r.filter(String).length >= 3); if (hi < 0) hi = 0;
        const head = raw[hi].map(String); rows = raw.slice(hi + 1).filter(r => r.some(x => String(x).trim())).map(r => { const o = {}; head.forEach((h, i) => { if (h) o[h] = r[i]; }); return o; });
        box.innerHTML = `<p><b>${rows.length}</b> baris terbaca dari <b>${esc(nama)}</b>. Kolom: <span class="small muted">${esc(head.filter(String).join(', '))}</span></p><div class="row"><button class="btn" id="idry">${ic('search')} Pindai dulu (tanpa menyimpan)</button><button class="btn pri" id="irun">${ic('upload')} Jalankan impor</button></div><div id="ihs" class="mt16"></div>`;
        box.querySelector('#idry').onclick = async b => { const r = await UI.busy(b.currentTarget, kirim(true)); if (r) box.querySelector('#ihs').innerHTML = '<p class="small muted">Hasil pindai (belum ada yang diubah):</p>' + hasil(r, true); };
        box.querySelector('#irun').onclick = async b => { if (!await UI.confirm('Jalankan impor ' + rows.length + ' baris?', { ok: 'Impor' })) return; const r = await UI.busy(b.currentTarget, kirim(false)); if (r) { box.querySelector('#ihs').innerHTML = '<p class="small"><b>Impor selesai.</b></p>' + hasil(r); UI.toast('Impor selesai.'); riw(); } };
      } catch (err) { box.innerHTML = UI.empty('error', 'Gagal membaca berkas', err.message); }
    };
    const riw = () => API.swr('impor.riwayat', {}, d => { const l = d.rows || d; el.querySelector('#irw').innerHTML = UI.table({ kolom: [{ l: 'Waktu', r: r => esc(String(r.Waktu).slice(0, 16).replace('T', ' ')) }, { l: 'Jenis', k: 'Jenis' }, { l: 'Berkas', k: 'Berkas' }, { l: 'Berhasil', k: 'Berhasil' }, { l: 'Gagal', k: 'Gagal' }], baris: l, kosong: 'Belum ada riwayat' }); }).catch(() => { });
    riw();
  }

  /* ---------- Naik kelas ---------- */
  function naik(el, p, ctx) {
    el.innerHTML = UI.skel(4);
    API.get('naik.pratinjau', {}, { ttl: 0 }).then(d => {
      const opts = k => `<option value="TETAP">Tetap di kelas</option><option value="LULUS"${k.saran === 'LULUS' ? ' selected' : ''}>Lulus</option>` + d.kelas.map(t => `<option value="${t.id}"${k.saran === t.id ? ' selected' : ''}>${esc(t.nama)}</option>`).join('');
      el.innerHTML = `<div class="card mb16"><b>Kenaikan kelas — TA ${esc(d.ta.Tahun)}</b><div class="small muted">Atur tujuan tiap kelas, lalu jalankan. Lakukan di akhir tahun ajaran. Tindakan ini mengubah kelas semua siswa aktif.</div></div>${UI.table({ kolom: [{ l: 'Kelas asal', r: k => `<b>${esc(k.nama)}</b>` }, { l: 'Siswa', k: 'jumlah' }, { l: 'Tujuan', r: k => `<select class="inp" data-k="${k.id}">${opts(k)}</select>` }], baris: d.kelas })}<button class="btn pri mt16" id="nkRun">${ic('trending_up')} Jalankan kenaikan kelas</button>`;
      el.querySelector('#nkRun').onclick = async b => {
        const pm = [...el.querySelectorAll('select[data-k]')].map(s => ({ dari: s.dataset.k, ke: s.value }));
        if (!await UI.confirm('Yakin menjalankan kenaikan kelas untuk semua kelas? Tidak bisa dibatalkan otomatis.', { bahaya: true, ok: 'Jalankan' })) return;
        const r = await UI.busy(b.currentTarget, API.write('naik.jalankan', { pemetaan: pm })); if (r) { UI.toast('Kenaikan kelas selesai.'); ctx.refresh(); }
      };
    }).catch(e => { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
  }

  window.AdminKit = { daftar, formModal, opsi };
  Pages.register('ADMIN', [
    { id: 'beranda', title: 'Beranda', icon: 'home', bottom: true, hero: true, render: beranda },
    { id: 'siswa', title: 'Data Siswa', short: 'Siswa', icon: 'groups', bottom: true, render: siswa },
    { id: 'guru', title: 'Guru & Staf', icon: 'school', render: guru },
    { id: 'pengguna', title: 'Pengguna & Akses', short: 'Akses', icon: 'manage_accounts', bottom: true, render: pengguna },
    { id: 'impor', title: 'Impor Data', icon: 'upload_file', render: impor },
    { id: 'naik-kelas', title: 'Kenaikan Kelas', icon: 'trending_up', render: naik }
  ]);
})();

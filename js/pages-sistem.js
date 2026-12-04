/* pages-sistem.js — Admin: master (kelas, mapel, jam, tahun ajaran, binaan BK), penugasan, jadwal, kalender, pengaturan, rahasia, audit/kuota, AI, TP/ATP. */
(() => {
  const { esc, ic } = UI;
  const K = () => window.AdminKit;

  /* ---------- Master generik ---------- */
  function master(tabel, judul, kolom, fields, opt) {
    return (el, p, ctx) => K().opsi().then(o => {
      const buka = (r, muat) => { r = r || {}; const key = Object.keys(r)[0] && opt.key; const baru = !r[opt.key]; K().formModal(baru ? 'Tambah ' + judul : 'Ubah ' + judul, fields(r, o), 'master.simpan', f => ({ tabel, row: Object.assign({}, f, r[opt.key] ? { [opt.key]: r[opt.key] } : {}), baru: opt.userKey ? baru : undefined }), () => { API.get('master.opsi', {}, { fresh: true }); muat(); }, baru ? null : { aksi: 'master.hapus', data: { tabel, id: r[opt.key] }, pesan: 'Hapus data ini?' }); };
      K().daftar(el, { aksi: 'master.list', cari: 'Cari…', tambah: m => buka(null, m), edit: buka, kolom: kolom(o), filter: (box, st) => { st.f.tabel = tabel; } }, ctx);
    });
  }
  const namaK = (o, id) => (o.kelas.find(k => k.id === id) || {}).nama || id;
  const namaG = (o, id) => (o.guru.find(k => k.id === id) || {}).nama || id;
  const kelasOpt = o => [{ v: '', t: '—' }].concat(o.kelas.map(k => ({ v: k.id, t: k.nama })));
  const guruOpt = o => [{ v: '', t: '—' }].concat(o.guru.map(k => ({ v: k.id, t: k.nama })));

  const pgKelas = master('Kelas', 'kelas', o => [{ l: 'Kelas', r: r => `<b>${esc(r.Nama)}</b>` }, { l: 'Tingkat', r: r => UI.grade(r.Tingkat) }, { l: 'Wali kelas', r: r => esc(namaG(o, r.WaliGuruID)) }, { l: 'TA', k: 'TahunAjaran' }], (r, o) => [{ label: 'Nama kelas', name: 'Nama', value: r.Nama, required: true, placeholder: 'XI MIPA 1' }, { label: 'Tingkat', name: 'Tingkat', type: 'select', value: r.Tingkat, options: ['X', 'XI', 'XII'] }, { label: 'Wali kelas', name: 'WaliGuruID', type: 'select', value: r.WaliGuruID, options: guruOpt(o) }, { label: 'Tahun ajaran', name: 'TahunAjaran', value: r.TahunAjaran || o.ta.Tahun }], { key: 'KelasID' });
  const pgMapel = master('Mapel', 'mata pelajaran', () => [{ l: 'Mata pelajaran', r: r => `<b>${esc(r.Nama)}</b>` }, { l: 'Kelompok', k: 'Kelompok' }, { l: 'KKM', k: 'KKM' }], r => [{ label: 'Nama', name: 'Nama', value: r.Nama, required: true }, { label: 'Kelompok', name: 'Kelompok', value: r.Kelompok }, { label: 'KKM (0-100)', name: 'KKM', type: 'number', value: r.KKM || 75, min: 0, max: 100 }], { key: 'MapelID' });
  const pgJam = master('Jam_Pelajaran', 'jam pelajaran', () => [{ l: 'Jam ke-', r: r => `<b>${esc(r.Jam)}</b>` }, { l: 'Mulai', k: 'Mulai' }, { l: 'Selesai', k: 'Selesai' }], r => [{ label: 'Jam ke-', name: 'Jam', value: r.Jam, required: true, readonly: !!r.Jam }, { label: 'Mulai (HH:mm)', name: 'Mulai', value: r.Mulai, placeholder: '07:00' }, { label: 'Selesai (HH:mm)', name: 'Selesai', value: r.Selesai, placeholder: '07:45' }], { key: 'Jam', userKey: true });
  const pgTA = master('Tahun_Ajaran', 'tahun ajaran', () => [{ l: 'Tahun', r: r => `<b>${esc(r.Tahun)}</b>` }, { l: 'Semester', k: 'Semester' }, { l: 'Mulai', r: r => UI.tgl(r.Mulai, 'pendek') }, { l: 'Selesai', r: r => UI.tgl(r.Selesai, 'pendek') }, { l: 'Aktif', r: r => r.Aktif === 'YA' ? UI.badge('Aktif', 'ok') : '' }], r => [{ label: 'Tahun (2025/2026)', name: 'Tahun', value: r.Tahun, required: true }, { label: 'Semester', name: 'Semester', type: 'select', value: r.Semester, options: ['Ganjil', 'Genap'] }, { label: 'Mulai', name: 'Mulai', type: 'date', value: r.Mulai }, { label: 'Selesai', name: 'Selesai', type: 'date', value: r.Selesai }, { label: 'Aktif', name: 'Aktif', type: 'select', value: r.Aktif || 'TIDAK', options: ['YA', 'TIDAK'] }], { key: 'TAID' });
  const pgBinaan = master('Kelas_Binaan_BK', 'kelas binaan BK', o => [{ l: 'Guru BK', r: r => `<b>${esc(namaG(o, r.GuruID))}</b>` }, { l: 'Kelas', r: r => esc(namaK(o, r.KelasID)) }], (r, o) => [{ label: 'Guru BK', name: 'GuruID', type: 'select', value: r.GuruID, options: guruOpt(o) }, { label: 'Kelas', name: 'KelasID', type: 'select', value: r.KelasID, options: kelasOpt(o) }], { key: 'BinaanID' });

  /* ---------- Penugasan ---------- */
  function penugasan(el, p, ctx) {
    K().opsi().then(o => {
      const buka = (r, muat) => { r = r || {}; const baru = !r.PenugasanID;
        if (baru) { const m = UI.modal({ judul: 'Tambah penugasan', lebar: 'lg', isi: UI.field({ label: 'Guru', name: 'guruId', type: 'select', options: guruOpt(o) }) + UI.field({ label: 'Mata pelajaran', name: 'mapelId', type: 'select', options: [{ v: '', t: '—' }].concat(o.mapel.map(x => ({ v: x.id, t: x.nama }))) }) + `<div class="field"><label>Kelas (boleh banyak)</label><div class="chips" style="flex-wrap:wrap" id="pk">${o.kelas.map(k => `<span class="chip" data-k="${k.id}">${esc(k.nama)}</span>`).join('')}</div></div>`, aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'pri', klik: async () => { const d = UI.formData(m.body), ids = [...m.body.querySelectorAll('#pk .chip.on')].map(c => c.dataset.k); const r2 = await API.write('penugasan.massal', { guruId: d.guruId, mapelId: d.mapelId, kelasIds: ids }); UI.toast(r2.tambah + ' penugasan ditambahkan.'); muat(); } }] }); UI.on(m.body, 'click', '#pk .chip', c => c.classList.toggle('on')); }
        else K().formModal('Ubah penugasan', [{ label: 'Guru', name: 'GuruID', type: 'select', value: r.GuruID, options: guruOpt(o) }, { label: 'Mapel', name: 'MapelID', type: 'select', value: r.MapelID, options: o.mapel.map(x => ({ v: x.id, t: x.nama })) }, { label: 'Kelas', name: 'KelasID', type: 'select', value: r.KelasID, options: kelasOpt(o) }], 'penugasan.simpan', f => ({ row: Object.assign({}, f, { PenugasanID: r.PenugasanID }) }), muat, { aksi: 'penugasan.hapus', data: { id: r.PenugasanID }, pesan: 'Hapus penugasan ini?' }); };
      K().daftar(el, { aksi: 'penugasan.list', cari: 'Cari guru, mapel, kelas…', tambah: m => buka(null, m), edit: buka, kolom: [{ l: 'Guru', r: r => `<b>${esc(r.GuruNama)}</b>` }, { l: 'Mapel', k: 'MapelNama' }, { l: 'Kelas', k: 'KelasNama' }, { l: 'Semester', r: r => esc(r.TahunAjaran + ' ' + r.Semester) }] }, ctx);
    });
  }

  /* ---------- Jadwal mingguan ---------- */
  function jadwal(el, p, ctx) {
    K().opsi().then(o => {
      el.innerHTML = `<div class="row mb16"><select class="inp" id="jk" style="max-width:240px">${o.kelas.map(k => `<option value="${k.id}">${esc(k.nama)}</option>`).join('')}</select></div><div id="jg">${UI.skel(4)}</div>`;
      const muat = () => API.swr('jadwal.kelas', { kelasId: el.querySelector('#jk').value }, d => {
        const peta = {}; d.rows.forEach(r => peta[r.Hari + '|' + r.Jam] = r);
        el.querySelector('#jg').innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Jam</th>${d.hari.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.jam.map(j => `<tr><td><b>${esc(j.Jam)}</b><div class="small muted">${esc(j.Mulai)}</div></td>${d.hari.map(h => { const r = peta[h + '|' + j.Jam]; return `<td data-h="${h}" data-j="${j.Jam}" style="cursor:pointer;min-width:110px">${r ? `<b class="small">${esc(r.MapelNama)}</b><div class="small muted">${esc(r.GuruNama)}</div>` : '<span class="muted">+</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
        UI.on(el.querySelector('#jg'), 'click', 'td[data-h]', td => { const r = peta[td.dataset.h + '|' + td.dataset.j]; const m = K().formModal(td.dataset.h + ' · jam ke-' + td.dataset.j, [{ label: 'Mapel', name: 'MapelID', type: 'select', value: r && r.MapelID, options: [{ v: '', t: '—' }].concat(o.mapel.map(x => ({ v: x.id, t: x.nama }))) }, { label: 'Guru', name: 'GuruID', type: 'select', value: r && r.GuruID, options: guruOpt(o) }, { label: 'Ruang', name: 'Ruang', value: r && r.Ruang }], 'jadwal.simpan', f => ({ row: Object.assign({}, f, { KelasID: el.querySelector('#jk').value, Hari: td.dataset.h, Jam: td.dataset.j }) }), muat, r ? { aksi: 'jadwal.hapus', data: { id: r.JadwalID }, pesan: 'Kosongkan jam ini?' } : null); });
      });
      el.querySelector('#jk').onchange = muat; muat();
    });
  }

  /* ---------- Kalender akademik ---------- */
  function kalender(el, p, ctx) {
    let bln = UI.today().slice(0, 7);
    const WARNA = { 'Libur Nasional': 'bad', 'Libur Sekolah': 'bad', 'Tanpa KBM': 'warn', 'Hari Efektif': 'ok', Ujian: 'info', Kegiatan: 'info' };
    const geser = n => { const [y, m] = bln.split('-').map(Number), d = new Date(y, m - 1 + n, 1); bln = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); tampil(); };
    const tampil = () => { el.innerHTML = UI.skel(4); API.swr('kalender.list', { bulan: bln, total: 1 }, d => {
      const [y, m] = bln.split('-').map(Number), awal = new Date(y, m - 1, 1).getDay(), hari = new Date(y, m, 0).getDate(), ent = {}; d.entri.forEach(e => (ent[e.Tanggal] = ent[e.Tanggal] || []).push(e));
      const ef = new Set(d.efektif); let sel = ''; for (let i = 0; i < awal; i++) sel += '<div></div>';
      for (let i = 1; i <= hari; i++) { const t = bln + '-' + ('0' + i).slice(-2), e = ent[t] || []; sel += `<div data-t="${t}" style="border:1px solid var(--border);border-radius:8px;padding:4px;min-height:58px;cursor:pointer;background:${e.some(x => /Libur|Tanpa/.test(x.Jenis)) ? 'var(--bad-bg)' : ef.has(t) ? '#fff' : '#F1F5F9'}"><b class="small">${i}</b>${e.slice(0, 2).map(x => `<div class="small ellipsis" style="font-size:10px">${esc(x.Keterangan || x.Jenis)}</div>`).join('')}</div>`; }
      el.innerHTML = `<div class="row between mb16"><button class="btn sm" id="kp">‹</button><h2>${UI.BLN[m - 1]} ${y}</h2><button class="btn sm" id="kn">›</button></div><div class="stats mb16"><div class="stat t-mint"><b>${d.jumlahEfektif}</b><span>Hari efektif bulan ini</span></div><div class="stat t-sky"><b>${d.efektifSemester == null ? '-' : d.efektifSemester}</b><span>Hari efektif semester</span></div><div class="stat t-peach"><b>${d.entri.length}</b><span>Entri</span></div></div>
        <div class="card"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center" class="small muted mb8">${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(x => `<b>${x}</b>`).join('')}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">${sel}</div></div>
        <div class="list mt16">${d.entri.map(e => `<div class="li click" data-hapus='${esc(JSON.stringify({ Tanggal: e.Tanggal, Jenis: e.Jenis, Untuk: e.Untuk }))}'><div class="grow"><b>${UI.tgl(e.Tanggal, 'pendek')}</b> ${UI.badge(e.Jenis, WARNA[e.Jenis])}<div class="small muted">${esc(e.Keterangan)} · ${esc(e.Untuk || 'Semua')}</div></div>${ic('delete')}</div>`).join('')}</div>
        <button class="fab" id="kAdd" aria-label="Tambah">${ic('add')}</button>`;
      el.querySelector('#kp').onclick = () => geser(-1); el.querySelector('#kn').onclick = () => geser(1);
      const tambah = tg => K().opsi().then(o => K().formModal('Tambah ke kalender', [{ label: 'Tanggal mulai', name: 'Tanggal', type: 'date', value: tg || bln + '-01', required: true }, { label: 'Sampai (opsional)', name: 'Sampai', type: 'date' }, { label: 'Jenis', name: 'Jenis', type: 'select', options: o.jenisKalender }, { label: 'Keterangan', name: 'Keterangan' }, { label: 'Untuk', name: 'Untuk', type: 'select', options: [{ v: 'Semua', t: 'Semua kelas' }].concat(o.kelas.map(k => ({ v: k.id, t: k.nama }))) }], 'kalender.simpan', f => ({ row: f }), tampil));
      el.querySelector('#kAdd').onclick = () => tambah(); UI.on(el, 'click', '[data-t]', c => tambah(c.dataset.t));
      UI.on(el, 'click', '[data-hapus]', async li => { if (await UI.confirm('Hapus entri kalender ini?', { bahaya: true, ok: 'Hapus' })) { await UI.busy(null, API.write('kalender.hapus', JSON.parse(li.dataset.hapus))); tampil(); } });
    }); };
    tampil();
  }

  /* ---------- Pengaturan (absensi, geofence, BK, umum) ---------- */
  function pengaturan(el, p, ctx) {
    el.innerHTML = UI.skel(4, true);
    API.get('pengaturan.baca', {}, { ttl: 0 }).then(list => {
      const v = k => (list.find(x => x.kunci === k) || {}).nilai || '';
      const F = (k, label, tipe, hint) => UI.field({ label, name: k, type: tipe || 'text', value: v(k), hint });
      el.innerHTML = `<div class="grid g2" style="align-items:start"><div class="card"><h3>Jendela scan & keterlambatan</h3>${F('SCAN_MULAI', 'Scan dibuka', 'time')}${F('BATAS_TERLAMBAT', 'Batas tepat waktu (lewat = Terlambat)', 'time')}${F('SCAN_SELESAI', 'Scan ditutup', 'time')}${F('BATAS_ALPA', 'Setelah jam ini tanpa scan = Alpa', 'time')}</div>
        <div class="card"><h3>Geofence GPS</h3>${F('GPS_LAT', 'Lintang (latitude)', 'number')}${F('GPS_LNG', 'Bujur (longitude)', 'number')}${F('GPS_RADIUS', 'Radius (meter)', 'number', '10–5000 m')}<button class="btn" id="gLok">${ic('my_location')} Pakai lokasi saya sekarang</button><div class="small muted mt8" id="gInfo">Buka dari HP/laptop yang berada di sekolah, lalu tekan tombol di atas.</div></div>
        <div class="card"><h3>Ambang Bimbingan Konseling</h3>${F('AMBANG_TERLAMBAT', 'Ambang terlambat/bulan', 'number')}${F('AMBANG_ALPA', 'Ambang alpa/bulan', 'number')}${F('ESKALASI_HARI', 'Saran eskalasi setelah (hari)', 'number')}${F('ESKALASI_ULANG', 'Pengingat eskalasi ulang (bulan)', 'number')}${F('KASUS_MACET_HARI', 'Kasus dianggap macet (hari)', 'number')}</div>
        <div class="card"><h3>Umum</h3>${F('SEKOLAH_NAMA', 'Nama sekolah')}${F('SEKOLAH_ALAMAT', 'Alamat sekolah')}${F('APP_URL', 'Alamat aplikasi (https://…)', 'url', 'Dipakai pada tautan di pesan WA')}${UI.field({ label: 'Fitur AI', name: 'AI_AKTIF', type: 'select', value: v('AI_AKTIF') || 'YA', options: ['YA', 'TIDAK'] })}</div></div><button class="btn pri mt16" id="pSim">${ic('save')} Simpan pengaturan</button>`;
      el.querySelector('#gLok').onclick = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(pos => { el.querySelector('[name=GPS_LAT]').value = pos.coords.latitude.toFixed(6); el.querySelector('[name=GPS_LNG]').value = pos.coords.longitude.toFixed(6); el.querySelector('#gInfo').textContent = 'Akurasi ±' + Math.round(pos.coords.accuracy) + ' m. Jangan lupa Simpan.'; }, e => UI.toast('Izin lokasi ditolak/gagal.', 'err'), { enableHighAccuracy: true, timeout: 15000 }) : UI.toast('Perangkat tidak mendukung GPS.', 'err');
      el.querySelector('#pSim').onclick = async b => { const nilai = {}; el.querySelectorAll('[name]').forEach(i => { if (i.value !== '' || i.name === 'APP_URL') nilai[i.name] = i.value.trim(); }); const r = await UI.busy(b.currentTarget, API.write('pengaturan.simpan', { nilai })); if (r) UI.toast('Pengaturan tersimpan.'); };
    }).catch(e => { el.innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
  }

  /* ---------- Rahasia & Google OAuth ---------- */
  function rahasia(el, p, ctx) {
    const muat = () => API.get('rahasia.status', {}, { ttl: 0 }).then(s => {
      const baris = (k, hint, tipe) => `<div class="card mb16"><div class="row between"><h3>${esc(s[k].label)}</h3>${s[k].terisi ? UI.badge('Terisi', 'ok') : UI.badge('Kosong', 'warn')}</div>${s[k].terisi ? `<div class="small muted mb8">${esc(s[k].tampil)}</div>` : ''}${UI.field({ label: 'Nilai baru', name: k, type: tipe || 'text', hint })}<div class="row"><button class="btn pri" data-s="${k}">Simpan</button>${s[k].terisi ? `<button class="btn dng" data-d="${k}">Hapus</button>` : ''}</div></div>`;
      el.innerHTML = `<div class="infobar mb16">${ic('lock')}<div>Nilai rahasia disimpan di Script Properties Google, tidak di spreadsheet atau kode, dan tidak pernah ditampilkan utuh.</div></div>${baris('GOOGLE_CLIENT_ID', 'Dari Google Cloud Console → Credentials → OAuth client ID (Web). Tambahkan alamat GitHub Pages Anda di Authorized JavaScript origins.')}${baris('FONNTE_TOKEN', 'Token perangkat dari fonnte.com.', 'password')}`;
      UI.on(el, 'click', '[data-s]', async b => { const k = b.dataset.s, n = el.querySelector(`[name=${k}]`).value.trim(); if (!n) return UI.toast('Isi nilainya dulu.', 'warn'); const r = await UI.busy(b, API.write('rahasia.simpan', { kunci: k, nilai: n })); if (r) { try { API.LS.del('sj_pubcfg'); } catch (e) { } UI.toast('Tersimpan.'); muat(); } });
      UI.on(el, 'click', '[data-d]', async b => { if (await UI.confirm('Hapus nilai ini?', { bahaya: true, ok: 'Hapus' })) { await UI.busy(b, API.write('rahasia.simpan', { kunci: b.dataset.d, nilai: '' })); API.LS.del('sj_pubcfg'); muat(); } });
    }).catch(e => { el.innerHTML = UI.empty('error', 'Gagal', e.message); });
    el.innerHTML = UI.skel(3, true); muat();
  }

  /* ---------- Audit & kuota ---------- */
  function audit(el, p, ctx) {
    el.innerHTML = `<div class="row wrap mb16"><input class="inp grow" id="aq" placeholder="Cari pengguna/aksi…" style="max-width:340px"><button class="btn" id="aK">${ic('speed')} Kuota & ukuran DB</button><button class="btn" id="aC">${ic('science')} Isi data contoh</button></div><div id="ak"></div><div id="at">${UI.skel(5)}</div>`;
    const muat = () => API.swr('sistem.audit', { q: el.querySelector('#aq').value, n: 200 }, d => { el.querySelector('#at').innerHTML = UI.table({ kolom: [{ l: 'Waktu', r: r => esc(String(r.waktu).slice(5, 16).replace('T', ' ')) }, { l: 'Oleh', k: 'oleh' }, { l: 'Aksi', r: r => `<b>${esc(r.aksi)}</b>` }, { l: 'Objek', k: 'objek' }, { l: 'Detail', r: r => `<span class="small">${esc(r.detail)}</span>` }], baris: d, kosong: 'Belum ada aktivitas' }); });
    el.querySelector('#aq').oninput = UI.debounce(muat, 400); muat();
    el.querySelector('#aK').onclick = async b => { const d = await UI.busy(b.currentTarget, API.get('sistem.kuota', {}, { ttl: 0 })); if (!d) return; el.querySelector('#ak').innerHTML = `<div class="card mb16"><div class="stats s4"><div class="stat t-mint"><b>${d.totalBaris}</b><span>Total baris</span></div><div class="stat t-sky"><b>${d.persenSel}%</b><span>Kapasitas sel</span></div><div class="stat t-peach"><b>${d.emailSisa < 0 ? '-' : d.emailSisa}</b><span>Sisa email/hari</span></div><div class="stat t-lav"><b>${d.antrianNotif}</b><span>Notif antre</span></div></div><div class="small muted mt8">Trigger aktif: ${esc((d.trigger || []).join(', ') || '-')}</div>${d.spreadsheetUrl ? `<a class="small" href="${esc(d.spreadsheetUrl)}" target="_blank" rel="noopener">Buka spreadsheet database</a>` : ''}${UI.table({ kolom: [{ l: 'Tabel', k: 'tabel' }, { l: 'Baris', k: 'baris' }, { l: 'Kolom', k: 'kolom' }], baris: d.tabel.slice(0, 12) })}</div>`; };
    el.querySelector('#aC').onclick = async b => { if (!await UI.confirm('Isi data contoh (kelas, siswa, guru, jadwal)? Hanya berjalan bila database masih kosong.', { ok: 'Isi' })) return; const r = await UI.busy(b.currentTarget, API.write('sistem.dataContoh', {})); if (r) UI.toast(r.pesan || 'Selesai.'); };
  }

  /* ---------- AI & TP/ATP ---------- */
  function ai(el) {
    el.innerHTML = '<div id="panelAi"></div>';
    const env = r => r.then(d => ({ success: true, data: d, message: '' }), e => ({ success: false, data: null, message: e.message, code: e.code }));
    AiSetup.pasang(el.querySelector('#panelAi'), { api: (a, d) => env(['ai.list', 'ai.katalog'].indexOf(a) > -1 ? API.get(a, d, { ttl: 0, persist: false }) : API.write(a, d)), toast: UI.toast, konfirmasi: (h, o) => UI.confirm(h.replace(/<[^>]+>/g, ''), o), saatBerubah: () => { } });
  }
  function tpatp(el, p, ctx) {
    el.innerHTML = `<div class="card mb16"><h3>Cari referensi TP & ATP</h3><p class="small muted">Dibantu AI (Kurikulum Merdeka). Hasil berupa saran — periksa dan sesuaikan dengan CP resmi sebelum dipakai.</p><div class="grid g2" style="gap:0 12px">${UI.field({ label: 'Mata pelajaran', name: 'mapel', required: true })}${UI.field({ label: 'Fase', name: 'fase', type: 'select', options: ['E', 'F'] })}${UI.field({ label: 'Kelas', name: 'kelas', type: 'select', options: ['X', 'XI', 'XII'] })}${UI.field({ label: 'Elemen / bab (opsional)', name: 'elemen' })}</div>${UI.field({ label: 'Topik (opsional)', name: 'topik' })}<button class="btn pri" id="tpGo">${ic('auto_awesome')} Cari referensi</button></div><div id="tpOut"></div>`;
    el.querySelector('#tpGo').onclick = async b => { const d = UI.formData(el); if (!d.mapel) return UI.toast('Isi mata pelajaran.', 'warn'); const out = el.querySelector('#tpOut'); out.innerHTML = UI.skel(4, true);
      const r = await UI.busy(b.currentTarget, API.write('tp.cari', d)); if (!r) { out.innerHTML = ''; return; }
      out.innerHTML = `<div class="card mb16"><b>${esc(r.mapel)}</b> · Fase ${esc(r.fase)} · Kelas ${esc(r.kelas)} ${r.dariCache ? '<span class="small muted">(dari cache)</span>' : ''}<p class="small">${esc(r.capaian)}</p></div>${r.tp.map(t => `<div class="card mb8"><div class="row between"><b>TP ${t.no}</b>${UI.badge((t.jp || '-') + ' JP', 'info')}</div><p>${esc(t.tp)}</p><div class="small"><b>ATP:</b><ol style="margin:4px 0 4px 18px;padding:0">${t.atp.map(a => `<li>${esc(a)}</li>`).join('')}</ol></div>${t.indikator ? `<div class="small muted">Indikator: ${esc(t.indikator)}</div>` : ''}</div>`).join('')}${r.catatan ? `<div class="infobar">${ic('lightbulb')}<div>${esc(r.catatan)}</div></div>` : ''}<div class="row mt16"><button class="btn" id="tpCopy">${ic('content_copy')} Salin teks</button></div>`;
      out.querySelector('#tpCopy').onclick = () => { const t = r.tp.map(x => `TP ${x.no}: ${x.tp}\nATP:\n${x.atp.map((a, i) => ' ' + (i + 1) + '. ' + a).join('\n')}\nIndikator: ${x.indikator || '-'}`).join('\n\n'); navigator.clipboard.writeText(t).then(() => UI.toast('Tersalin.'), () => UI.toast('Gagal menyalin.', 'err')); }; };
  }



  /* ---------- Kapasitas Data (Admin): pemakaian Google Sheets & perkiraan Supabase ---------- */
  function pgKapasitas(el, p, ctx) {
    const fmt = n => Number(n || 0).toLocaleString('id-ID');
    const bytes = b => b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
    const warna = pr => pr >= 85 ? 'var(--bad)' : pr >= 60 ? 'var(--warn)' : 'var(--ok)';
    const bar = (pr, tone) => `<div class="prog" role="progressbar" aria-valuenow="${pr}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(1, Math.min(100, pr))}%;background:${tone || warna(pr)}"></i></div>`;
    const baris = (judul, nilai, pr, ket) => `<div class="mb16"><div class="row" style="justify-content:space-between;gap:8px"><b>${judul}</b><span><b style="color:${warna(pr)}">${pr}%</b> <span class="small muted">${nilai}</span></span></div>${bar(pr)}${ket ? `<div class="small muted" style="margin-top:4px">${ket}</div>` : ''}</div>`;
    let semua = false, last = null;
    el.innerHTML = `<div class="col"><div id="kpTop"></div><div id="kpBody">${UI.skel(1, true) + UI.skel(3)}</div></div>`;
    const draw = d => {
      last = d; const sh = d.sheets, sb = d.supabase;
      const daftar = (semua ? sh.tabel : sh.tabel.slice(0, 10));
      const sisa = sh.sisaHari === null ? 'Belum ada data pertumbuhan.' : 'Perkiraan penuh dalam ±' + fmt(sh.sisaHari) + ' hari (' + fmt(sh.sisaHari > 365 ? Math.round(sh.sisaHari / 365 * 10) / 10 : sh.sisaHari) + (sh.sisaHari > 365 ? ' tahun' : ' hari') + ') bila laju sekarang berlanjut.';
      el.querySelector('#kpTop').innerHTML = `<div class="row" style="justify-content:flex-end"><button class="btn sm" id="kpR">${ic('refresh', 'ic-sm')} Hitung ulang</button></div>`;
      el.querySelector('#kpBody').innerHTML = `
        ${d.saran ? `<div class="infobar" style="background:${d.saran.level === 'bad' ? 'var(--bad)' : 'var(--warn)'};margin-bottom:16px">${ic('warning')}<span>${esc(d.saran.teks)}</span></div>` : ''}
        <div class="card mb16"><h3>Google Sheets (database saat ini)</h3>
          ${baris('Sel terpakai', fmt(sh.sel) + ' / ' + fmt(sh.batasSel) + ' sel', sh.persenSel, sisa)}
          <div class="small muted mb16">${fmt(sh.barisTotal)} baris data di semua tabel · tumbuh ±${fmt(sh.tumbuhSelHari)} sel/hari. ${esc(sh.catatan)}</div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tabel</th><th class="r">Baris</th><th class="r">Kolom</th><th class="r">Sel</th><th style="min-width:120px">% dari 10 juta</th><th class="r">+Baris/hari</th></tr></thead><tbody>${daftar.map(x => `<tr><td>${esc(x.tabel)}</td><td class="r">${fmt(x.baris)}</td><td class="r">${x.kolom}</td><td class="r">${fmt(x.sel)}</td><td>${x.persenSel}%${bar(Math.min(100, x.persenSel * 4), warna(x.persenSel * 4))}</td><td class="r">${x.tumbuhHari ? '+' + fmt(x.tumbuhHari) : '–'}</td></tr>`).join('')}</tbody></table></div>
          ${sh.tabel.length > 10 ? `<div style="margin-top:8px"><button class="btn sm" id="kpAll">${semua ? 'Tampilkan 10 teratas' : 'Tampilkan semua ' + sh.tabel.length + ' tabel'}</button></div>` : ''}
        </div>
        <div class="card mb16"><h3>Arsip tahun ajaran lama</h3>
          <p class="small muted">Memindahkan data absensi dan log yang lebih lama dari tanggal batas ke spreadsheet arsip baru, lalu menghapusnya dari database aktif agar kuota sel kembali lega dan aplikasi tetap cepat. Data arsip tetap bisa dibuka di spreadsheet arsip, tetapi tidak tampil lagi di aplikasi. Jurnal, nilai, dan data induk tidak diarsipkan.</p>
          <div class="row mb16"><input type="date" class="inp" id="arC" value="${esc(d.arsip.cutoffSaran)}" style="flex:1 1 160px"><button class="btn" id="arP">${ic('search', 'ic-sm')} Pindai</button></div>
          <div id="arH"></div>
          ${d.arsip.daftar.length ? `<div class="small muted" style="margin-top:8px"><b>Arsip yang sudah dibuat:</b></div><div class="list">${d.arsip.daftar.map(a => `<div class="small"><a href="${esc(a.url)}" target="_blank" rel="noopener">Arsip sebelum ${esc(a.cutoff)}</a> · ${fmt(Object.keys(a.tabel || {}).reduce((n, k) => n + a.tabel[k], 0))} baris · ${UI.tgl(a.selesai || a.dibuat, 'pendek')}</div>`).join('')}</div>` : ''}
        </div>
        <div class="card"><h3>Perkiraan jika pindah ke Supabase</h3>
          <div class="chips mb16" id="kpPlan">${['FREE', 'PRO'].map(k => `<span class="chip${sb.plan === k ? ' on' : ''}" data-p="${k}">${k === 'FREE' ? 'Free (Rp0)' : 'Pro (mulai $25/bln)'}</span>`).join('')}</div>
          ${baris('Database (perkiraan)', bytes(sb.db.pakai) + ' / ' + bytes(sb.db.batas), sb.db.persen, sb.db.sisaHari === null ? 'Belum ada data pertumbuhan.' : 'Tumbuh ±' + bytes(sb.db.tumbuhHari) + '/hari · penuh dalam ±' + fmt(sb.db.sisaHari) + ' hari · 30 hari lagi ' + bytes(sb.db.proyeksi30) + ' · 1 tahun lagi ' + bytes(sb.db.proyeksi365))}
          ${baris('Penyimpanan berkas (perkiraan dokumen)', bytes(sb.storage.pakai) + ' / ' + bytes(sb.storage.batas), sb.storage.persen)}
          ${baris('Pengguna aktif bulanan (akun aktif)', fmt(sb.mau.pakai) + ' / ' + fmt(sb.mau.batas), sb.mau.persen)}
          <div class="small muted mb16">Tidak bisa diukur dari spreadsheet, pantau di Dashboard Supabase → Usage: ${sb.tidakTerukur.map(esc).join(' · ')}.</div>
          <div class="small muted">${esc(sb.catatan)} Paket Free menjeda proyek yang tidak aktif selama 1 minggu.</div>
        </div>`;
      el.querySelector('#kpR').onclick = async b => { const r = await UI.busy(b.currentTarget, API.get('sistem.kapasitas', { segar: 1 }, { ttl: 0 })); if (r) draw(r); };
      el.querySelector('#arP').onclick = async b => {
        const c = el.querySelector('#arC').value; if (!c) return UI.toast('Pilih tanggal batas.', 'warn');
        const r = await UI.busy(b.currentTarget, API.write('arsip.pindai', { cutoff: c })); if (!r) return;
        const pl = r.tabel.filter(x => x.baris > 0);
        el.querySelector('#arH').innerHTML = pl.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tabel</th><th class="r">Baris dipindah</th><th class="r">Sel dilepas</th></tr></thead><tbody>${pl.map(x => `<tr><td>${esc(x.tabel)}</td><td class="r">${fmt(x.baris)}</td><td class="r">${fmt(x.sel)}</td></tr>`).join('')}</tbody></table></div><div class="small muted" style="margin:8px 0">Total ${fmt(r.totalBaris)} baris (±${fmt(r.totalSel)} sel) sebelum ${esc(c)}. Proses aman: disalin dulu, dicek, baru dihapus.</div><button class="btn pri" id="arGo">${ic('inventory_2', 'ic-sm')} Arsipkan sekarang</button><div class="small" id="arS" style="margin-top:8px"></div>` : UI.empty('inventory_2', 'Tidak ada data lama', 'Tidak ada baris sebelum tanggal batas tersebut.');
        const go = el.querySelector('#arGo'); if (!go) return;
        go.onclick = async () => {
          if (!await UI.confirm('Pindahkan ' + fmt(r.totalBaris) + ' baris data sebelum ' + c + ' ke spreadsheet arsip dan hapus dari database aktif? Pastikan tidak ada yang sedang memakai aplikasi.', { ok: 'Arsipkan', bahaya: true })) return;
          go.disabled = true; const st = el.querySelector('#arS');
          try {
            for (const x of pl) { st.textContent = 'Memproses ' + x.tabel + '…'; const h = await API.write('arsip.jalankan', { cutoff: c, tabel: x.tabel }); st.textContent = '✓ ' + x.tabel + ': ' + fmt(h.dipindah) + ' baris'; }
            UI.toast('Arsip selesai.'); const n = await API.get('sistem.kapasitas', { segar: 1 }, { ttl: 0 }); draw(n);
          } catch (e) { UI.toast(e.message, 'bad'); st.textContent = 'Berhenti: ' + e.message + ' (data yang belum selesai tetap aman di database aktif).'; go.disabled = false; }
        };
      };
      const all = el.querySelector('#kpAll'); if (all) all.onclick = () => { semua = !semua; draw(last); };
      UI.on(el, 'click', '#kpPlan [data-p]', async c => { const r = await API.get('sistem.kapasitas', { plan: c.dataset.p }, { ttl: 0 }).catch(e => { UI.toast(e.message, 'bad'); }); if (r) draw(r); });
    };
    API.swr('sistem.kapasitas', {}, draw).catch(e => { el.querySelector('#kpBody').innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
  }

  /* ---------- Perangkat Siswa (Admin: semua kelas, saring kelas & nama, koreksi sebelum setuju) ---------- */
  function pgPerangkat(el, p, ctx) {
    const { badge } = UI; const st = { status: 'Menunggu', kelasId: '', q: '' }; let timer = 0, kelasOpsi = null;
    el.innerHTML = `<div class="col"><div id="apInfo"></div>
      <div class="chips" id="apF">${['Menunggu', 'Disetujui', 'Ditolak', 'Dicabut', 'Diganti', ''].map(x => `<span class="chip${x === st.status ? ' on' : ''}" data-s="${x}">${x || 'Semua'}</span>`).join('')}</div>
      <div class="row"><select class="inp" id="apK" style="flex:1 1 180px"><option value="">Semua kelas</option></select><input class="inp" id="apQ" placeholder="Cari nama atau NISN siswa…" autocomplete="off" style="flex:2 1 220px"></div>
      <div id="apL">${UI.skel(1, true) + UI.skel(3)}</div></div>`;
    const draw = d => {
      if (!kelasOpsi) { kelasOpsi = d.kelas; el.querySelector('#apK').insertAdjacentHTML('beforeend', d.kelas.map(k => `<option value="${esc(k.id)}">${esc(k.nama)}</option>`).join('')); }
      el.querySelector('#apInfo').innerHTML = `<div class="infobar">${ic('info')}<span>${d.menunggu} pengajuan menunggu · ${d.disetujui} perangkat aktif · ${d.siswaBelum} siswa aktif belum punya perangkat disetujui. Periksa dulu nama siswa, kelas, dan HP lama sebelum menyetujui.</span></div>`;
      el.querySelector('#apL').innerHTML = d.items.length ? `<div class="list">${d.items.map(x => `<div class="wl-izin"><div class="row">${UI.avatar(x.nama)}<div class="grow"><b>${esc(x.nama)}</b><div class="small muted">${esc(x.kelas)} · NISN ${esc(x.nisn)}${x.wali ? ' · Wali: ' + esc(x.wali) : ' · <span style="color:var(--bad)">Wali belum diatur</span>'}</div></div>${badge(x.status)}</div>
        <div class="small">${ic('smartphone', 'ic-sm')} ${esc(x.perangkat || 'Perangkat')} ${x.kode ? '· ' + esc(x.kode) : ''} <span class="muted">· diajukan ${UI.tgl(x.didaftarkan, 'pendek')}${x.penyetuju ? ' · oleh ' + esc(x.penyetuju) : ''}</span></div>
        ${x.aktifSekarang && x.status === 'Menunggu' ? `<div class="small" style="color:var(--warn)">${ic('swap_horiz', 'ic-sm')} Ganti HP. Perangkat aktif sekarang: ${esc(x.aktifSekarang)} (otomatis nonaktif jika disetujui).</div>` : ''}
        ${x.dipakaiSiswaLain.length ? `<div class="small" style="color:var(--bad)">${ic('warning', 'ic-sm')} HP yang sama juga terdaftar atas nama: ${x.dipakaiSiswaLain.map(esc).join(', ')}. Periksa kemungkinan titip absen.</div>` : ''}
        ${x.status === 'Menunggu' ? `<div class="row"><button class="btn sm dng" data-kep="Ditolak" data-id="${esc(x.id)}">Tolak</button><button class="btn sm pri grow" data-kep="Disetujui" data-id="${esc(x.id)}">${ic('check', 'ic-sm')} Setujui</button></div>` : ''}
        ${x.status === 'Disetujui' ? `<div><button class="btn sm" data-kep="Dicabut" data-id="${esc(x.id)}">Cabut persetujuan</button></div>` : ''}</div>`).join('')}</div>` : UI.empty('phonelink_lock', 'Tidak ada data perangkat', 'Ubah filter status, kelas, atau kata pencarian.');
    };
    const load = () => API.swr('admin.perangkat.daftar', { status: st.status, kelasId: st.kelasId, q: st.q }, draw).catch(e => { el.querySelector('#apL').innerHTML = UI.empty('error', 'Gagal memuat', e.message); });
    UI.on(el, 'click', '#apF [data-s]', c => { st.status = c.dataset.s; el.querySelectorAll('#apF .chip').forEach(x => x.classList.toggle('on', x === c)); load(); });
    el.querySelector('#apK').onchange = e => { st.kelasId = e.target.value; load(); };
    el.querySelector('#apQ').oninput = e => { clearTimeout(timer); timer = setTimeout(() => { st.q = e.target.value.trim(); load(); }, 300); };
    UI.on(el, 'click', '[data-kep]', async b => {
      const kep = b.dataset.kep; if (kep !== 'Disetujui' && !await UI.confirm(kep === 'Dicabut' ? 'Cabut persetujuan perangkat ini? Siswa tidak bisa scan dari perangkat ini lagi.' : 'Tolak perangkat ini?', { bahaya: true, ok: kep })) return;
      if (await UI.busy(b, API.write('admin.perangkat.putuskan', { id: b.dataset.id, keputusan: kep }))) { UI.toast('Perangkat ' + kep.toLowerCase() + '.'); load(); }
    });
    load();
  }

  Pages.register('ADMIN', [
    { id: 'kelas', title: 'Kelas & Wali', icon: 'meeting_room', render: pgKelas },
    { id: 'mapel', title: 'Mata Pelajaran & KKM', icon: 'menu_book', render: pgMapel },
    { id: 'jam', title: 'Jam Pelajaran', icon: 'schedule', render: pgJam },
    { id: 'ta', title: 'Tahun Ajaran', icon: 'date_range', render: pgTA },
    { id: 'penugasan', title: 'Penugasan Mengajar', icon: 'assignment_ind', render: penugasan },
    { id: 'jadwal', title: 'Jadwal Mingguan', icon: 'view_timeline', render: jadwal },
    { id: 'perangkat-siswa', title: 'Perangkat Siswa', icon: 'phonelink_lock', render: pgPerangkat },
    { id: 'binaan', title: 'Kelas Binaan BK', icon: 'diversity_3', render: pgBinaan },
    { id: 'kalender', title: 'Kalender Akademik', short: 'Kalender', icon: 'calendar_month', bottom: true, render: kalender },
    { id: 'pengaturan', title: 'Pengaturan Absensi', icon: 'tune', render: pengaturan },
    { id: 'rahasia', title: 'Login Google & Token', icon: 'key', render: rahasia },
    { id: 'ai', title: 'Penyedia AI', icon: 'smart_toy', render: ai },
    { id: 'kapasitas', title: 'Kapasitas Data', icon: 'database', render: pgKapasitas },
    { id: 'audit', title: 'Audit & Kuota', icon: 'monitoring', render: audit },
    { id: 'tp-atp', title: 'Referensi TP/ATP', icon: 'auto_awesome', render: tpatp }
  ]);
  Pages.register('GURU', [{ id: 'tp-atp', title: 'Referensi TP/ATP', icon: 'auto_awesome', render: tpatp }]);
})();

/* pages-kartu.js — Admin: data siswa & cetak kartu identitas (QR), studio desain per tingkat. Kartu potret 54×85,6 mm. */
(() => {
  const { esc, ic } = UI;
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  if (!document.getElementById('kt-css')) { const s = document.createElement('style'); s.id = 'kt-css'; s.textContent = `
  .kt{width:54mm;height:85.6mm;position:relative;overflow:hidden;background:#fff;border:.2mm solid #d6d9de;border-radius:3mm;font-family:Inter,sans-serif;color:#1F2937;flex:none;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .kt *{box-sizing:border-box}
  .kt-band{height:21mm;padding:3mm 3mm 0;color:#fff;text-align:center;display:flex;flex-direction:column;align-items:center;gap:.6mm}
  .kt-band img{height:8mm;width:auto;background:#fff;border-radius:1.2mm;padding:.3mm}
  .kt-band b{font:700 2.5mm/1.1 'Plus Jakarta Sans',sans-serif;letter-spacing:.1mm}.kt-band small{font-size:1.9mm;opacity:.92}
  .kt-ph{position:absolute;left:50%;top:15mm;transform:translateX(-50%);width:22mm;height:22mm;border-radius:50%;border:1mm solid #fff;background:#EAF5E1;display:grid;place-items:center;overflow:hidden;font:800 7mm 'Plus Jakarta Sans',sans-serif;color:#3A7A15}
  .kt-ph img{width:100%;height:100%;object-fit:cover}
  .kt-id{position:absolute;top:39mm;left:0;right:0;text-align:center;padding:0 3mm}
  .kt-id h4{margin:0;font:800 3.5mm/1.15 'Plus Jakarta Sans',sans-serif;text-transform:uppercase;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .kt-id p{margin:.6mm 0 0;font-size:2.4mm;color:#6B7280}.kt-id .kl{display:inline-block;margin-top:1.2mm;padding:.4mm 2.4mm;border-radius:99mm;color:#fff;font:700 2.4mm 'Plus Jakarta Sans',sans-serif}
  .kt-qr{position:absolute;bottom:6mm;left:50%;transform:translateX(-50%);text-align:center}
  .kt-qr svg{width:22mm;height:22mm;display:block;margin:0 auto}.kt-qr small{font:500 1.7mm monospace;color:#6B7280}
  .kt-foot{position:absolute;left:0;right:0;bottom:0;height:3mm}
  .kt-bk .kt-band{height:11mm;justify-content:center;padding-top:0}
  .kt-bd{padding:3mm 4mm;font-size:2.35mm;line-height:1.35}.kt-bd h5{margin:0 0 1.2mm;font:800 2.6mm 'Plus Jakarta Sans',sans-serif}.kt-bd ol{margin:0;padding-left:3.5mm}.kt-bd li{margin-bottom:1mm}
  .kt-ttd{position:absolute;left:4mm;right:4mm;bottom:9mm;text-align:center;font-size:2.2mm}.kt-ttd .sp{height:9mm}.kt-ttd b{display:block;text-decoration:underline}
  .kt-by{position:absolute;left:0;right:0;bottom:3.6mm;text-align:center;font-size:1.9mm;color:#6B7280}
  .kt-pair{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}
  .kt-pick{display:flex;align-items:center;gap:10px}.kt-pick input{width:20px;height:20px;accent-color:var(--primary)}
  #kartuPrint{display:none}
  @media print{body.kt-printing #app,body.kt-printing .ov,body.kt-printing .toasts{display:none!important}body.kt-printing #kartuPrint{display:block}
  @page{size:A4;margin:10mm}.kt-sheet{display:grid;grid-template-columns:repeat(3,54mm);grid-auto-rows:85.6mm;gap:4mm;justify-content:center;page-break-after:always}.kt-sheet:last-child{page-break-after:auto}.kt{border-radius:0}}`; document.head.appendChild(s); }

  const FASE = { X: 'Fase E', XI: 'Fase F', XII: 'Fase F' };
  const fotoUrl = f => !f ? '' : /^https?:/.test(f) ? f : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f) + '&sz=w300';
  const logoUrl = l => !l ? 'assets/logo.png' : /^https?:/.test(l) ? l : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(l) + '&sz=w200';
  function qrSvg(text) {
    const q = qrcode(0, 'M'); q.addData(String(text)); q.make(); const n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
  }
  const butirPetunjuk = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('');
  /** HTML kartu. k={nama,nisn,kelas,tingkat,foto,kode}; des=baris Desain_Kartu; sisi 'depan'|'belakang' */
  function kartu(k, des, sisi) {
    des = des || {}; const w = des.Warna || '#4C9A1F', ak = des.Aksen || '#EAF5E1', sek = des.Sekolah || 'SMA NEGERI 1 KAMAL';
    if (sisi === 'belakang') return `<div class="kt kt-bk"><div class="kt-band" style="background:${esc(w)}"><b>${esc(sek)}</b><small>Kartu Presensi SiJurnal-Hadir</small></div>
      <div class="kt-bd"><h5>PETUNJUK PENGGUNAAN</h5><ol>${butirPetunjuk(des.Petunjuk)}</ol></div>
      <div class="kt-ttd"><div>Kepala Sekolah,</div><div class="sp"></div><b>${esc(des.Kepsek || 'Kepala Sekolah')}</b>${des.NIPKepsek ? `<div>NIP. ${esc(des.NIPKepsek)}</div>` : ''}</div>
      <div class="kt-by">Berlaku: ${esc(des.Berlaku || '-')}</div><div class="kt-foot" style="background:${esc(w)}"></div></div>`;
    const ft = fotoUrl(k.foto);
    return `<div class="kt"><div class="kt-band" style="background:${esc(w)}"><img src="${esc(logoUrl(des.Logo))}" alt="" crossorigin="anonymous" onerror="this.style.display='none'"><b>${esc(sek)}</b><small>KARTU PRESENSI SISWA</small></div>
      <div class="kt-ph" style="background:${esc(ak)}">${ft ? `<img src="${esc(ft)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : esc(UI.inisial(k.nama))}</div>
      <div class="kt-id"><h4>${esc(k.nama)}</h4><p>NISN ${esc(k.nisn || '-')}</p><span class="kl" style="background:${esc(w)}">Kelas ${esc(k.kelas)} · ${esc(des.Label || FASE[k.tingkat] || '')}</span></div>
      <div class="kt-qr">${k.kode ? qrSvg(k.kode) : ''}<small>${esc(k.kode || '')}</small></div><div class="kt-foot" style="background:${esc(w)}"></div></div>`;
  }
  window.SJKartu = { kartu, qrSvg, load: () => UI.loadScript(QR_LIB) };

  /** Cetak: tiap 9 kartu = 1 lembar depan + 1 lembar belakang (kolom dibalik agar pas bolak-balik). */
  function cetak(data) {
    let box = document.getElementById('kartuPrint'); if (!box) { box = document.createElement('div'); box.id = 'kartuPrint'; document.body.appendChild(box); }
    const des = data.desain || {}; let html = '';
    for (let i = 0; i < data.kartu.length; i += 9) {
      const grup = data.kartu.slice(i, i + 9);
      html += `<div class="kt-sheet">${grup.map(k => kartu(k, des[k.tingkat], 'depan')).join('')}</div>`;
      const bal = []; for (let r = 0; r < grup.length; r += 3) { const baris = grup.slice(r, r + 3); while (baris.length < 3) baris.push(null); baris.reverse().forEach(k => bal.push(k)); }
      html += `<div class="kt-sheet">${bal.map(k => k ? kartu(k, des[k.tingkat], 'belakang') : '<div></div>').join('')}</div>`;
    }
    box.innerHTML = html; document.body.classList.add('kt-printing');
    const bersih = () => { document.body.classList.remove('kt-printing'); window.removeEventListener('afterprint', bersih); };
    window.addEventListener('afterprint', bersih);
    setTimeout(() => window.print(), 400);
  }

  /* ================= DATA SISWA & CETAK KARTU ================= */
  function halamanKartu(el, p, ctx) {
    const S = { q: '', kelasId: '', sel: new Set(), data: null };
    el.innerHTML = `<div class="card mb16"><div class="row wrap"><div class="grow" style="min-width:180px"><input class="inp" id="kq" placeholder="Cari nama / NISN…"></div><select class="inp" id="kk" style="width:auto;min-width:150px"><option value="">Semua kelas</option></select></div>
      <div class="row wrap mt8"><button class="btn sm" id="kAll">${ic('select_all', 'ic-sm')} Pilih tampil</button><button class="btn sm" id="kQR" style="display:none"></button><span class="grow"></span><button class="btn sm" id="kPrev" disabled>${ic('visibility', 'ic-sm')} Pratinjau</button><button class="btn sm pri" id="kCetak" disabled>${ic('print', 'ic-sm')} Cetak</button><button class="btn sm" id="kKelas" disabled>${ic('groups', 'ic-sm')} Cetak 1 kelas</button></div></div>
      <div id="kList">${UI.skel(5)}</div>`;
    const $ = s => el.querySelector(s);
    function muat() { API.swr('kartu.daftar', { q: S.q, kelasId: S.kelasId }, d => { S.data = d; gambar(); }).catch(e => $('#kList').innerHTML = UI.empty('error', 'Gagal memuat', e.message)); }
    function gambar() {
      const d = S.data, kk = $('#kk'); if (kk.options.length <= 1) d.kelas.forEach(k => kk.add(new Option(k.nama, k.id))); kk.value = S.kelasId;
      const bq = $('#kQR'); bq.style.display = d.tanpaQR ? '' : 'none'; bq.innerHTML = `${ic('qr_code_2', 'ic-sm')} Buat ${d.tanpaQR} QR kosong`;
      $('#kList').innerHTML = d.baris.length ? `<div class="list">${d.baris.map(s => `<div class="li"><label class="kt-pick grow"><input type="checkbox" data-id="${s.id}" ${S.sel.has(s.id) ? 'checked' : ''}><div class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${esc(s.nama)}</b><div class="small muted">NISN ${esc(s.nisn)} · ${esc(s.kelas)}</div></div></label>${s.adaQR ? '' : UI.badge('QR belum ada', 'warn')}${UI.grade(s.tingkat)}<button class="btn sm ghost" data-prev="${s.id}" aria-label="Pratinjau">${ic('visibility')}</button></div>`).join('')}</div>${d.total > d.baris.length ? `<p class="small muted center mt8">Menampilkan ${d.baris.length} dari ${d.total}. Persempit dengan pencarian/kelas.</p>` : ''}` : UI.empty('badge', 'Siswa tidak ditemukan', 'Impor data siswa lebih dulu di menu Data Siswa.');
      tombol();
    }
    function tombol() { const n = S.sel.size; $('#kPrev').disabled = !n; $('#kCetak').disabled = !n; $('#kCetak').lastChild.textContent = ' Cetak' + (n ? ' (' + n + ')' : ''); $('#kKelas').disabled = !S.kelasId; }
    async function ambil(arg) { await SJKartu.load(); return API.write('kartu.data', arg); }
    UI.on(el, 'change', '[data-id]', c => { c.checked ? S.sel.add(c.dataset.id) : S.sel.delete(c.dataset.id); tombol(); });
    UI.on(el, 'click', '[data-prev]', async b => { const d = await UI.busy(b, ambil({ ids: [b.dataset.prev] })); if (d) pratinjau(d, ctx, muat); });
    $('#kq').oninput = UI.debounce(e => { S.q = e.target.value.trim(); muat(); }, 300);
    $('#kk').onchange = e => { S.kelasId = e.target.value; muat(); };
    $('#kAll').onclick = () => { S.data && S.data.baris.forEach(s => S.sel.add(s.id)); gambar(); };
    $('#kQR').onclick = async e => { const r = await UI.busy(e.currentTarget, API.write('kartu.qrMassal', {})); if (r) { UI.toast(r.dibuat + ' kode QR dibuat.'); muat(); } };
    $('#kPrev').onclick = async e => { const d = await UI.busy(e.currentTarget, ambil({ ids: [...S.sel].slice(0, 200) })); if (d) pratinjau(d, ctx, muat); };
    $('#kCetak').onclick = async e => { const d = await UI.busy(e.currentTarget, ambil({ ids: [...S.sel].slice(0, 200) })); if (d) cetak(d); };
    $('#kKelas').onclick = async e => { const d = await UI.busy(e.currentTarget, ambil({ kelasId: S.kelasId })); if (d) cetak(d); };
    muat();
  }
  function pratinjau(data, ctx, segar) {
    let i = 0; const k = data.kartu;
    const m = UI.modal({ judul: 'Pratinjau kartu', lebar: 'lg', isi: '<div id="kvw"></div>', aksi: [{ label: 'Cetak ' + (k.length > 1 ? k.length + ' kartu' : 'kartu'), kelas: 'pri', klik: () => { cetak(data); } }] });
    const gam = () => { const s = k[i]; m.body.innerHTML = `<div class="row between mb8"><b>${esc(s.nama)}</b><span class="row"><button class="btn sm" data-n="-1" ${i ? '' : 'disabled'}>${ic('chevron_left', 'ic-sm')}</button><span class="small">${i + 1}/${k.length}</span><button class="btn sm" data-n="1" ${i < k.length - 1 ? '' : 'disabled'}>${ic('chevron_right', 'ic-sm')}</button></span></div>
      <div class="kt-pair">${kartu(s, data.desain[s.tingkat], 'depan')}${kartu(s, data.desain[s.tingkat], 'belakang')}</div>
      <p class="small muted center mt8">Kode QR terikat ke akun siswa ini. <a href="#" data-reset="${s.id}">Kartu hilang? Buat QR baru</a></p>`; };
    UI.on(m.body, 'click', '[data-n]', b => { i += Number(b.dataset.n); gam(); });
    UI.on(m.body, 'click', '[data-reset]', async (a, e) => { e.preventDefault(); if (!await UI.confirm('Buat QR baru? Kartu lama langsung tidak berlaku.', { bahaya: true, ok: 'Buat QR baru' })) return; try { const r = await API.write('kartu.qrReset', { id: a.dataset.reset }); k[i].kode = r.kode; UI.toast('QR baru dibuat.'); gam(); if (segar) segar(); } catch (er) { UI.toast(er.message, 'err'); } });
    gam();
  }

  /* ================= STUDIO DESAIN ================= */
  function studio(el, p, ctx) {
    let tg = 'X', des = {}, contoh = { nama: 'Ahmad Pratama', nisn: '0071234567', kelas: 'X MIPA 1', tingkat: 'X', foto: '', kode: 'SJ-CONTOH2026' };
    el.innerHTML = UI.skel(4, true);
    Promise.all([API.get('kartu.desain.get', {}), SJKartu.load()]).then(([d]) => { d.desain.forEach(r => des[r.Tingkat] = r); des._sek = d.sekolah; gambar(); }).catch(e => el.innerHTML = UI.empty('error', 'Gagal memuat', e.message));
    function gambar() {
      const r = des[tg] || { Tingkat: tg, Warna: '#4C9A1F', Aksen: '#EAF5E1' };
      el.innerHTML = `<div class="tabs" id="stT"></div><div class="grid" style="grid-template-columns:minmax(280px,380px) 1fr;align-items:start"><form class="card" id="stF">${UI.fields([
        { label: 'Warna utama', name: 'Warna', type: 'color', value: r.Warna }, { label: 'Warna aksen (latar foto)', name: 'Aksen', type: 'color', value: r.Aksen },
        { label: 'Label fase', name: 'Label', value: r.Label, hint: 'Contoh: Fase E' }, { label: 'Nama sekolah di kartu', name: 'Sekolah', value: r.Sekolah },
        { label: 'Logo (URL https / ID Drive)', name: 'Logo', value: r.Logo, hint: 'Kosong = logo bawaan aplikasi.' },
        { label: 'Petunjuk (satu butir per baris)', name: 'Petunjuk', type: 'textarea', value: r.Petunjuk }, { label: 'Nama Kepala Sekolah', name: 'Kepsek', value: r.Kepsek }, { label: 'NIP Kepala Sekolah', name: 'NIPKepsek', value: r.NIPKepsek }, { label: 'Masa berlaku', name: 'Berlaku', value: r.Berlaku, hint: 'Contoh: 2026–2029' }])}
        <button class="btn pri block" type="submit">${ic('save', 'ic-sm')} Simpan desain tingkat ${tg}</button></form>
        <div><div class="kt-pair" id="stV"></div><p class="small muted center mt8">Pratinjau memakai data contoh. Ukuran cetak asli 54 × 85,6 mm (potret).</p></div></div>`;
      UI.tabs(el.querySelector('#stT'), ['X', 'XI', 'XII'].map(t => ({ id: t, label: 'Kelas ' + t })), tg, t => { tg = t; gambar(); });
      const F = el.querySelector('#stF'), V = el.querySelector('#stV');
      const live = () => { const v = UI.formData(F); v.Tingkat = tg; des[tg] = Object.assign({}, des[tg], v); V.innerHTML = kartu(Object.assign({}, contoh, { tingkat: tg, kelas: tg + ' MIPA 1' }), des[tg], 'depan') + kartu(contoh, des[tg], 'belakang'); };
      F.addEventListener('input', UI.debounce(live, 120)); live();
      F.onsubmit = async e => { e.preventDefault(); const v = UI.formData(F); v.Tingkat = tg; const r = await UI.busy(F.querySelector('button'), API.write('kartu.desain.simpan', v)); if (r) { des[tg] = r; UI.toast('Desain kartu tingkat ' + tg + ' tersimpan.'); } };
    }
  }

  Pages.register('ADMIN', [
    { id: 'kartu', title: 'Kartu Identitas', icon: 'badge', render: halamanKartu },
    { id: 'kartu-studio', title: 'Studio Desain Kartu', icon: 'palette', render: studio }
  ]);
})();

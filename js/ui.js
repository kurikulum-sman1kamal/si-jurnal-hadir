/* ui.js — pustaka komponen UI bersama + registri halaman. */
const Pages = { reg: {}, register(role, list) { (this.reg[role] = this.reg[role] || []).push(...list); } };
const UI = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => `<span class="material-symbols-outlined ${c || ''}">${n}</span>`;
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function tgl(d, mode) { if (!d) return '-'; const x = new Date(String(d).slice(0, 10) + 'T00:00:00'); if (isNaN(x)) return esc(d); if (mode === 'pendek') return x.getDate() + ' ' + BLN[x.getMonth()].slice(0, 3) + ' ' + x.getFullYear(); if (mode === 'hari') return HR[x.getDay()] + ', ' + x.getDate() + ' ' + BLN[x.getMonth()] + ' ' + x.getFullYear(); return x.getDate() + ' ' + BLN[x.getMonth()] + ' ' + x.getFullYear(); }
  const jam = t => t ? String(t).slice(0, 5) : '-';
  const today = () => { const d = new Date(), p = n => ('0' + n).slice(-2); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  const inisial = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  function avatar(nama, foto, cls) { return `<div class="avatar ${cls || ''}">${foto ? `<img src="${esc(foto)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : esc(inisial(nama))}</div>`; }
  const TONE = { ok: ['Hadir', 'Disetujui', 'Selesai', 'Terverifikasi', 'Aktif', 'Terkirim', 'Terbit', 'Sudah', 'Lunas', 'Dikunci'], warn: ['Menunggu', 'Pending', 'Terlambat', 'Baru', 'Draft', 'Antri', 'Diajukan', 'Menunggu Verifikasi'], info: ['Izin', 'Sakit', 'Dalam Pembinaan', 'Dipantau', 'Diproses', 'Dispensasi'], bad: ['Alpa', 'Ditolak', 'Revisi', 'Gagal', 'Eskalasi', 'Nonaktif', 'Terblokir'] };
  function badge(t, tone) { if (!tone) { tone = 'mut'; for (const k in TONE) if (TONE[k].indexOf(t) > -1) tone = k; } return `<span class="badge b-${tone}">${esc(t)}</span>`; }
  const grade = k => { const t = String(k || '').split('-')[0].trim(); return `<span class="gr gr-${esc(t)}">${esc(t)}</span>`; };
  function toast(m, t) { let c = document.querySelector('.toasts'); if (!c) { c = document.createElement('div'); c.className = 'toasts'; document.body.appendChild(c); } const d = document.createElement('div'); d.className = 'toast ' + (t || 'ok'); d.textContent = m; c.appendChild(d); setTimeout(() => d.remove(), t === 'err' ? 5000 : 2800); }
  /** modal(opts:{judul,isi(html|Element),aksi:[{label,kelas,klik}],lebar}) → {el,tutup,body} */
  function modal(o) {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = `<div class="modal ${o.lebar || ''}" role="dialog"><div class="mh"><h2>${esc(o.judul || '')}</h2><button class="btn ghost sm" data-x aria-label="Tutup">${ic('close')}</button></div><div class="mb"></div><div class="mf"></div></div>`;
    const body = ov.querySelector('.mb'); if (o.isi instanceof Element) body.appendChild(o.isi); else body.innerHTML = o.isi || '';
    const tutup = () => { ov.remove(); document.removeEventListener('keydown', kd); if (o.saatTutup) o.saatTutup(); };
    const kd = e => { if (e.key === 'Escape') tutup(); }; document.addEventListener('keydown', kd);
    ov.addEventListener('mousedown', e => { if (e.target === ov) tutup(); }); ov.querySelector('[data-x]').onclick = tutup;
    const mf = ov.querySelector('.mf'); (o.aksi || []).forEach(a => { const b = document.createElement('button'); b.className = 'btn ' + (a.kelas || ''); b.textContent = a.label; b.onclick = async () => { if (a.klik) { const r = await busy(b, a.klik(h)); if (r === false) return; } if (!a.tetap) tutup(); }; mf.appendChild(b); });
    if (!(o.aksi || []).length) mf.remove();
    document.body.appendChild(ov); const h = { el: ov, body, tutup }; return h;
  }
  function confirm(msg, o) { o = o || {}; return new Promise(r => { let done = false; const m = modal({ judul: o.judul || 'Konfirmasi', isi: `<p>${esc(msg)}</p>`, saatTutup: () => { if (!done) r(false); }, aksi: [{ label: 'Batal', klik: () => { done = true; r(false); } }, { label: o.ok || 'Ya', kelas: o.bahaya ? 'dng' : 'pri', klik: () => { done = true; r(true); } }] }); }); }
  /** busy(btn, promise): nonaktifkan tombol + spinner sampai selesai; error → toast. */
  async function busy(btn, p) { const t = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + (btn.textContent || ''); } try { return await p; } catch (e) { if (e && e.message) toast(e.message, 'err'); return false; } finally { if (btn) { btn.disabled = false; btn.innerHTML = t; } } }
  const skel = (n, blk) => Array.from({ length: n || 3 }, () => `<div class="skel ${blk ? 'blk' : ''}"></div>`).join('');
  const empty = (i, t, m, aksi) => `<div class="empty">${ic(i || 'inbox')}<b>${esc(t || 'Belum ada data')}</b><div>${esc(m || '')}</div>${aksi || ''}</div>`;
  function hero(t, s) { return `<div class="hero"><h2>${esc(t)}</h2><p>${esc(s || '')}</p></div>`; }
  function profileCard(me, extra) { return `<div class="pcard">${avatar(me.nama, me.foto)}<div class="grow"><b>${esc(me.nama)}</b><div class="small muted">${esc(extra || '')}</div></div></div>`; }
  const tile = (icon, label, tone, id) => `<button class="tile t-${tone || 'mint'}" data-go="${esc(id)}"><span class="circ">${ic(icon)}</span>${esc(label)}</button>`;
  const stat = (v, l, tone) => `<div class="stat t-${tone || 'mint'}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
  function field(f) {
    const id = 'f_' + f.name, v = f.value == null ? '' : f.value, req = f.required ? ' required' : '', ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : '';
    let inp;
    if (f.type === 'select') inp = `<select id="${id}" name="${f.name}"${req}>${(f.options || []).map(o => { const a = typeof o === 'object' ? o : { v: o, t: o }; return `<option value="${esc(a.v)}"${String(a.v) === String(v) ? ' selected' : ''}>${esc(a.t)}</option>`; }).join('')}</select>`;
    else if (f.type === 'textarea') inp = `<textarea id="${id}" name="${f.name}"${req}${ph}>${esc(v)}</textarea>`;
    else inp = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}"${req}${ph}${f.min != null ? ` min="${f.min}"` : ''}${f.max != null ? ` max="${f.max}"` : ''}${f.step ? ` step="${f.step}"` : ''}${f.readonly ? ' readonly' : ''}>`;
    return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? ' <span class="flag">*</span>' : ''}</label>${inp}${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}</div>`;
  }
  const fields = a => a.map(field).join('');
  function formData(root) { const o = {}; root.querySelectorAll('[name]').forEach(e => { o[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); return o; }
  /** table({kolom:[{k,l,r?(row),rata?}], baris, kosong}) → html; baris ber-data-i untuk delegasi klik */
  function table(o) {
    if (!o.baris || !o.baris.length) return empty('table_rows', o.kosong || 'Belum ada data');
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${o.kolom.map(c => `<th${c.rata ? ` class="${c.rata}"` : ''}>${esc(c.l)}</th>`).join('')}</tr></thead><tbody>${o.baris.map((r, i) => `<tr${o.klik ? ` data-i="${i}"` : ''}>${o.kolom.map(c => `<td${c.rata ? ` class="${c.rata}"` : ''}>${c.r ? c.r(r, i) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function on(root, ev, sel, fn) { root.addEventListener(ev, e => { const t = e.target.closest(sel); if (t && root.contains(t)) fn(t, e); }); }
  function tabs(root, list, aktif, cb) { root.innerHTML = list.map(t => `<button data-t="${t.id}" class="${t.id === aktif ? 'on' : ''}">${esc(t.label)}</button>`).join(''); root.classList.add('tabs'); on(root, 'click', '[data-t]', b => { root.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.t); }); }
  const progress = (p, tone) => `<div class="prog"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
  const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms || 250); }; };
  const _scripts = {};
  const loadScript = u => _scripts[u] || (_scripts[u] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pustaka: ' + u)); document.head.appendChild(s); }));
  const rupiah = n => 'Rp' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const persen = (a, b) => b ? Math.round(a * 100 / b) : 0;
  function download(nama, isi, mime) { const b = new Blob([isi], { type: mime || 'text/plain' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
  const fileB64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
  return { esc, ic, tgl, jam, today, inisial, avatar, badge, grade, toast, modal, confirm, busy, skel, empty, hero, profileCard, tile, stat, field, fields, formData, table, on, tabs, progress, debounce, loadScript, rupiah, persen, download, fileB64, BLN, HR };
})();

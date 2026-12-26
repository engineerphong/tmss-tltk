/* Hàm dùng chung cho các màn hình con (chạy trong khung của HOME.html) */
const L = (() => { try { return parent !== window && parent.LTK; } catch (e) { return null; } })();
if (!L) { location.replace('HOME.html'); throw new Error('Mở từ HOME.html'); }
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const gio = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const ngay = t => { const d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
const ngayDu = t => ngay(t) + '/' + new Date(t).getFullYear();
const isoD = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const isoDT = t => isoD(t) + 'T' + gio(t);
const bien = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const LOAI = { BD: ['BD', 'Bảo dưỡng/++', '#FF33CC'], SCC: ['SCC', 'SCC/Kiểm tra', '#BF9000'], DS: ['ĐS', 'Đồng sơn', '#BF9000'], LD: ['LĐ', 'Làm đẹp', '#000'], K: ['K', 'Khác', '#C00000'] };
function bao(m, loi) { document.querySelectorAll('.bao').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'bao' + (loi ? ' loi' : ''); d.setAttribute('role', 'status'); d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), loi ? 6000 : 2800); }
const lam = async (f, ok) => { try { const r = await f(); if (ok) bao(ok); return r === undefined ? true : r; } catch (e) { console.warn(e); bao(L.loi(e), true); return false; } };
function hop(tieude, html, rong) { dongHop(); const n = document.createElement('div'); n.className = 'mnen'; n.innerHTML = `<div class="mhop" role="dialog" style="${rong ? 'width:min(' + rong + 'px,100%)' : ''}"><header><span>${esc(tieude)}</span><button aria-label="Đóng">×</button></header><div class="th">${html}</div></div>`; document.body.append(n); n.querySelector('header button').onclick = dongHop; n.onmousedown = e => { if (e.target === n) dongHop(); }; return n; }
function dongHop() { document.querySelectorAll('.mnen').forEach(e => e.remove()); }
/* mỗi CVDV chỉ tiếp 1 xe: xe khác cùng bàn đang tiếp quay về hàng chờ tiếp, báo giá đang làm vẫn giữ */
function veCho(XE, ban, id) { const a = Object.entries(XE).filter(([i, x]) => i !== id && x.tt === 'dangtiep' && x.ban === ban); return { u: Object.fromEntries(a.map(([i]) => [`xe/${i}/tt`, 'cho'])), tin: a.length ? `. Xe ${a.map(e => e[1].bs).join(', ')} về hàng chờ tiếp` : '' }; }
addEventListener('keydown', e => { if (e.key === 'Escape') dongHop(); });

/* gợi ý biển số khi gõ từ 3 ký tự (đầu, giữa hay cuối biển đều được); nguon() trả danh sách biển số, bỏ trống = toàn bộ biển số đã có dữ liệu */
function goiYBien(o, nguon, chon) {
  let el = null, vt = -1, luot = 0;
  const dong = () => { luot++; if (el) el.remove(); el = null; vt = -1; };
  const lay = b => { dong(); o.value = b; for (const s of ['input', 'change']) o.dispatchEvent(new Event(s)); dong(); if (chon) chon(); };
  const danh = i => { vt = i; [...el.children].forEach((d, j) => d.classList.toggle('sel', j === i)); if (i >= 0) el.children[i].scrollIntoView({ block: 'nearest' }); };
  const mo = async () => {
    dong(); const p = bien(o.value), n = luot; if (p.length < 3) return;
    const ds = await (nguon ? nguon() : L.bien()); if (n !== luot || document.activeElement !== o) return;
    const a = [], g = []; for (const b of new Set(ds)) { const i = b.indexOf(p); if (i < 0 || b === p) continue; (i ? g : a).push(b); }
    const kq = a.concat(g).slice(0, 12); if (!kq.length) return;
    const r = o.getBoundingClientRect(); el = document.createElement('div'); el.className = 'goiy'; el.style.cssText = `left:${r.left}px;top:${r.bottom + 2}px;min-width:${r.width}px`;
    kq.forEach(b => { const i = b.indexOf(p), d = document.createElement('div'); d.innerHTML = esc(b.slice(0, i)) + '<b>' + esc(p) + '</b>' + esc(b.slice(i + p.length)); d.onmousedown = e => { e.preventDefault(); lay(b); }; el.append(d); });
    document.body.append(el);
  };
  o.setAttribute('autocomplete', 'off'); o.addEventListener('input', mo); o.addEventListener('blur', dong);
  o.addEventListener('keydown', e => { if (!el) return; const n = el.children.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); danh(e.key === 'ArrowDown' ? (vt + 1) % n : (vt < 1 ? n : vt) - 1); }
    else if (e.key === 'Enter') { if (vt < 0) return dong(); e.preventDefault(); e.stopImmediatePropagation(); lay(el.children[vt].textContent); }
    else if (e.key === 'Escape') { e.stopPropagation(); dong(); } }, true);
}
const chonBan = (CD, v) => `<select class="i" name="ban"><option value="">— Chưa phân —</option>${(CD.ban || []).map((t, i) => `<option value="${i + 1}" ${v === i + 1 ? 'selected' : ''}>${i + 1}. ${esc(t)}</option>`).join('')}</select>`;
const chonCV = v => `<select class="i" name="cv">${Object.entries(LOAI).map(([k, a]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${a[1]}</option>`).join('')}</select>`;
const chonKhoang = (CD, v) => `<select class="i" name="k"><option value="">— Để ở Xe chờ —</option>${(CD.khoang || []).map(k => `<option ${k.ma === v ? 'selected' : ''}>${esc(k.ma)}</option>`).join('')}</select>`;
const tuGio = v => new Date(v).getTime();
/* m = {k, bd, ban, khoa:true nếu khóa ô CVDV, bang:true nếu mở từ bảng tiến độ} */
function moHen(CD, m = {}) {
  const d = m.bd || (() => { const x = new Date(L.now() + 36e5); x.setMinutes(0, 0, 0); return x.getTime(); })();
  const f = hop('Tạo hẹn', `<form><div class="f"><label>Biển số *</label><input class="i" name="bs" required autocomplete="off"><label>Khách hàng</label><input class="i" name="kh"><label>Số điện thoại</label><input class="i" name="sdt" inputmode="tel"><label>Loại CV</label>${chonCV('BD')}<label>Giờ hẹn KH tới *</label><input class="i" type="datetime-local" name="g" required value="${isoDT(d)}"><label>CVDV</label>${chonBan(CD, m.ban)}${m.bang ? `<label>Khoang</label>${chonKhoang(CD, m.k)}<label>Bắt đầu</label><input class="i" type="datetime-local" name="bd" required value="${isoDT(d)}"><label>Kết thúc</label><input class="i" type="datetime-local" name="kt" required value="${isoDT(d + 36e5)}">` : ''}</div><div class="nut"><button class="b do">Lưu hẹn</button></div></form>`).querySelector('form');
  if (m.khoa) f.ban.disabled = true; goiYBien(f.bs); f.bs.focus();
  f.onsubmit = async e => { e.preventDefault(); const nut = f.querySelector('button.do'), t = tuGio(f.g.value), bs = bien(f.bs.value), ban = +f.ban.value || null, k = m.bang && f.k.value || null, bd = k ? tuGio(f.bd.value) : null, kt = k ? tuGio(f.kt.value) : null;
    if (!bs) return bao('Nhập biển số.', true); if (k && !(kt > bd)) return bao('Giờ kết thúc phải sau giờ bắt đầu.', true); if (k && m.trung && m.trung(k, bd, kt)) return; nut.disabled = true;
    if (await lam(async () => { const sh = await L.soLenh('H'), id = L.id();
      await L.up({ ['xe/' + id]: { bs, kh: f.kh.value.trim(), sdt: f.sdt.value.trim(), cv: f.cv.value, so: '', sh, td: true, tt: 'hen', hen: true, giohen: t, ngay: L.ngayKey(t), ban },
        ['tiendo/' + id]: { bs, cv: f.cv.value, hen: true, sh, tt: 'hen', mo: 1, toi: t, cvdv: (CD.ban || [])[ban - 1] || '', ban, k, bd, kt, dai: 60 } }); }, 'Đã tạo hẹn ' + bs)) dongHop(); else nut.disabled = false; };
}

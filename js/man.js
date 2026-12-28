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
/* xe Đồng sơn nằm ở bảng Tiến độ đồng sơn; xe Đồng sơn cũ còn nằm trong khoang GJ thì vẫn ở bảng Sửa chữa chung cho tới khi xong */
const laDS = x => x.cv === 'DS' && !x.k;
/* công đoạn, tổ, khoang Đồng sơn lấy theo TMSS; Quản trị sửa ở mục Cài đặt Đồng sơn. cd trống = khoang đa năng */
const CDOAN = { dong: ['Đồng', '#000000'], nen: ['Nền', '#2ADF36'], son: ['Sơn', '#1E76C2'], lap: ['Lắp ráp', '#EDE60C'], pat: ['Pat', '#DD5427'] };
const DS_GOC = { ktv: [],
  to: [['Tổ Body1', 'dong'], ['Tổ Body2', 'dong'], ['Đồng 2', 'dong'], ['Đồng 1', 'dong'], ['Nhóm Body', 'dong'], ['Sơn 2 (nặng) NỀN', 'nen'], ['Sơn nhanh (NỀN)', 'nen'], ['Sơn 2 (nặng)', 'son'], ['Sơn nhanh', 'son'], ['Nhóm Paint1', 'son'], ['Nhóm Paint2', 'son'], ['Tổ lắp ráp 1', 'lap'], ['Tổ lắp ráp 2', 'lap'], ['Nhóm đánh bóng', 'pat']].map(([ma, cd]) => ({ ma, cd })),
  khoang: [['Sơn nặng 3 (SƠN)', 'son'], ['Sơn nhanh 4 (SƠN)', 'son'], ['Pat2', 'pat'], ['Pat3', 'pat'], ['TBS2', 'pat'], ...['Đồng 1', 'Đồng 2', 'Đồng 3', 'Đồng 4', 'Đồng 5', 'Pat1', 'Sơn nặng 1 (NỀN)', 'Sơn nặng 2 (NỀN)', 'Sơn nhanh 1 (NỀN)', 'Sơn nhanh 2 (NỀN)', 'Sơn nhanh 3 (NỀN)', 'TBS1'].map(m => [m, ''])].map(([ma, cd]) => ({ ma, cd })) };
const dsCD = CD => ({ ...DS_GOC, ...(CD && CD.ds) });
function bao(m, loi) { document.querySelectorAll('.bao').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'bao' + (loi ? ' loi' : ''); d.setAttribute('role', 'status'); d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), loi ? 6000 : 2800); }
const lam = async (f, ok) => { try { const r = await f(); if (ok) bao(ok); return r === undefined ? true : r; } catch (e) { console.warn(e); bao(L.loi(e), true); return false; } };
function hop(tieude, html, rong) { dongHop(); const n = document.createElement('div'); n.className = 'mnen'; n.innerHTML = `<div class="mhop" role="dialog" style="${rong ? 'width:min(' + rong + 'px,100%)' : ''}"><header><span>${esc(tieude)}</span><button aria-label="Đóng">×</button></header><div class="th">${html}</div></div>`; document.body.append(n); n.querySelector('header button').onclick = dongHop; n.onmousedown = e => { if (e.target === n) dongHop(); }; return n; }
/* hộp chọn vài dòng hoặc tất cả để xóa. dong = [[id, [ô…]]…]; xoa(ids) trả false nếu lỗi; mo(id): bấm vào dòng (ngoài ô chọn) thì mở chi tiết, bỏ trống thì bấm dòng = chọn */
function chonXoa(tieude, dau, dong, dv, tin, xoa, mo) {
  const n = hop(tieude, `<p style="margin:0 0 8px">${tin}</p><div style="max-height:52vh;overflow:auto;border:1px solid var(--line)"><table class="t"><tr><th><input type="checkbox" id="xTat" aria-label="Chọn tất cả" ${dong.length ? '' : 'disabled'}></th>${dau.map(d => `<th>${d}</th>`).join('')}</tr>${dong.map(([id, o]) => `<tr><td><input type="checkbox" class="xCh" value="${esc(id)}"></td>${o.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${dau.length + 1}">Không có ${dv} nào.</td></tr>`}</table></div><div class="nut" style="margin-top:12px"><button type="button" class="b" id="xBo">Đóng</button><button type="button" class="b rd" id="xOk"></button></div>`, 820);
  const o = [...n.querySelectorAll('.xCh')], nut = n.querySelector('#xOk'), tat = n.querySelector('#xTat'), chon = () => o.filter(c => c.checked).map(c => c.value);
  const ve = () => { const k = chon().length; nut.disabled = !o.length; delete nut.dataset.c; nut.className = 'b rd'; nut.style.cssText = ''; nut.textContent = k === o.length && k ? `Xóa tất cả ${k} ${dv}` : k ? `Xóa ${k} ${dv}` : `Xóa ${dv}`; tat.checked = !!k && k === o.length; tat.indeterminate = !!k && k < o.length; };
  tat.onchange = () => { o.forEach(c => c.checked = tat.checked); ve(); }; o.forEach(c => c.onchange = ve); n.querySelector('#xBo').onclick = dongHop;
  n.querySelectorAll('tr').forEach(r => r.onclick = e => { const c = r.querySelector('.xCh'); if (c && mo && !e.target.closest('td:first-child')) return mo(c.value); if (c && e.target !== c) { c.checked = !c.checked; ve(); } });
  nut.onclick = async () => { const a = chon(); if (!a.length) return bao(`Tick ô ở đầu dòng để chọn ${dv} cần xóa.`, true); if (!nut.dataset.c) { nut.dataset.c = 1; nut.style.cssText = 'background:#C62828;color:#fff'; nut.textContent = `Bấm lần nữa để xóa ${a.length} ${dv}, không lấy lại được`; return; } nut.disabled = true; if (await xoa(a) !== false) dongHop(); else ve(); };
  ve(); return n;
}
const ghiNhieu = async u => { const k = Object.keys(u); for (let i = 0; i < k.length; i += 300) await L.up(Object.fromEntries(k.slice(i, i + 300).map(x => [x, u[x]]))); };
/* đọc nhiều nhánh nhỏ, 50 nhánh mỗi lượt */
const docNhieu = async (ids, f) => { const r = {}; for (let i = 0; i < ids.length; i += 50) await Promise.all(ids.slice(i, i + 50).map(async id => { r[id] = await L.get(f(id)); })); return r; };
/* Quản trị xóa chip khỏi 1 bảng tiến độ. Chip hẹn mà khách chưa tới: xóa luôn hẹn ở Dashboard. Xe đã vào xưởng: chỉ xóa chip, xe và báo giá giữ nguyên */
const xoaChip = ids => lam(async () => { const tt = await docNhieu(ids, id => `xe/${id}/tt`), u = {}; let h = 0;
  for (const id of ids) { u['tiendo/' + id] = null; if (tt[id] === 'hen') { u['xe/' + id] = null; h++; } else if (tt[id]) u[`xe/${id}/td`] = null; }
  await ghiNhieu(u); bao(`Đã xóa ${ids.length} chip khỏi bảng tiến độ` + (h ? `, trong đó ${h} hẹn cũng đã xóa ở Dashboard lễ tân` : '')); });
/* xe đã in LXPT hoặc LSC thì không hủy, không cho ra cổng: chỉ rời Đại lý bằng Quyết toán (luật máy chủ cũng chặn). Trả '' | 'LXPT' | 'LSC' | 'LXPT và LSC' */
async function daInPhieu(id, x) { const q = p => L.get(p).catch(() => null), [lx, c] = await Promise.all([x.lx || q(`xuatpt/${id}/yc/lan`), x.lsc || q(`tiendo/${id}/tt`)]); return [lx && 'LXPT', c && c !== 'hen' && 'LSC'].filter(Boolean).join(' và '); }
const VIECQT = p => (p === 'LSC' ? '' : 'Khách không làm nữa thì CVDV trừ hết phụ tùng (nhập SL âm, in lại Xuất P.Tùng), ') + (p === 'LSC' ? 'Điều phối bấm Kết thúc' : 'in LSC, Điều phối bấm Kết thúc') + ', rồi CVDV bấm Quyết toán.';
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
  const f = hop('Tạo hẹn', `<form><div class="f"><label>Biển số *</label><input class="i" name="bs" required autocomplete="off"><label>Khách hàng</label><input class="i" name="kh"><label>Số điện thoại</label><input class="i" name="sdt" inputmode="tel"><label>Loại CV</label>${chonCV(m.cv || 'BD')}<label>Giờ hẹn KH tới *</label><input class="i" type="datetime-local" name="g" required value="${isoDT(d)}"><label>CVDV</label>${chonBan(CD, m.ban)}${m.bang ? `<label>Khoang</label>${chonKhoang(CD, m.k)}<label>Bắt đầu</label><input class="i" type="datetime-local" name="bd" required value="${isoDT(d)}"><label>Kết thúc</label><input class="i" type="datetime-local" name="kt" required value="${isoDT(d + 36e5)}">` : ''}</div><div class="nut"><button class="b do">Lưu hẹn</button></div></form>`).querySelector('form');
  if (m.khoa) f.ban.disabled = true; goiYBien(f.bs); f.bs.focus();
  f.onsubmit = async e => { e.preventDefault(); const nut = f.querySelector('button.do'), t = tuGio(f.g.value), bs = bien(f.bs.value), ban = +f.ban.value || null, k = m.bang && f.cv.value !== 'DS' && f.k.value || null, /* hẹn Đồng sơn xếp ở bảng Tiến độ đồng sơn */ bd = k ? tuGio(f.bd.value) : null, kt = k ? tuGio(f.kt.value) : null;
    if (!bs) return bao('Nhập biển số.', true); if (k && !(kt > bd)) return bao('Giờ kết thúc phải sau giờ bắt đầu.', true); if (k && m.trung && m.trung(k, bd, kt)) return; nut.disabled = true;
    if (await lam(async () => { const sh = await L.soLenh('H'), id = L.id();
      await L.up({ ['xe/' + id]: { bs, kh: f.kh.value.trim(), sdt: f.sdt.value.trim(), cv: f.cv.value, so: '', sh, td: true, tt: 'hen', hen: true, giohen: t, ngay: L.ngayKey(t), ban },
        ['tiendo/' + id]: { bs, cv: f.cv.value, hen: true, sh, tt: 'hen', mo: 1, toi: t, cvdv: (CD.ban || [])[ban - 1] || '', ban, k, bd, kt, dai: 60 } }); }, 'Đã tạo hẹn ' + bs)) dongHop(); else nut.disabled = false; };
}

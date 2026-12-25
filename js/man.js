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
addEventListener('keydown', e => { if (e.key === 'Escape') dongHop(); });

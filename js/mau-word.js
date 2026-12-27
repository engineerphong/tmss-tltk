/* Mẫu in bằng Word (.docx): nhận mẫu, đổi phần thay đổi thành ô trống {{…}}, điền thông tin xe rồi dựng thành trang in */
const MauWord = (() => {
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', TRANG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
  const LOAI = { 'bg-gj': 'Báo giá sửa chữa chung', 'bg-bp': 'Báo giá đồng sơn', 'lsc-gj': 'Lệnh sửa chữa chung', 'lsc-bp': 'Lệnh sửa chữa đồng sơn', pkx: 'Phiếu kiểm tra xe' };
  const TEN = { soPhieu: 'Số phiếu', ngay: 'Ngày', tenKH: 'Tên KH', bienSo: 'Biển số', congTy: 'Công ty', kieuXe: 'Mã kiểu xe', tenXe: 'Kiểu xe', model: 'Mã kiểu xe', diaChi: 'Địa chỉ', vin: 'Số VIN', dienThoai: 'Điện thoại KH', maMau: 'Mã màu', ctyBH: 'Cty bảo hiểm', loaiMay: 'Loại máy', nguoiMX: 'Người mang xe', dtMX: 'Điện thoại người mang xe', soKM: 'Số KM', kmTruoc: 'Số km lần trước', ngayGX: 'Ngày giao xe mới', hetBH: 'Hết hạn BH', ttTD: 'TT tích điểm', sdtTD: 'SĐT tích điểm', tgToi: 'Thời gian KH tới', dkGX: 'Dự kiến giao xe', dkBD: 'Dự kiến bắt đầu', dkKT: 'Dự kiến kết thúc', yeuCau: 'Yêu cầu', cvdv: 'CVDV', cvdvPhone: 'Điện thoại CVDV', khCho: 'KH chờ', ruaXe: 'Rửa xe', layPT: 'Lấy PT cũ', qc1: 'QC 1', qc2: 'QC 2', qc3: 'QC 3', tC: 'C. Sau giảm giá', tD: 'D. VAT', tG: 'G. Giảm giá', tH: 'H. Bảo hiểm', tK: 'K. Nội bộ', tE: 'E. KH thanh toán' };
  const NHOM = { cv: 'Bảng công việc', than: 'Bảng công thân xe', son: 'Bảng công sơn', pt: 'Bảng phụ tùng', ps: 'Bảng phát sinh' };
  /* nhãn trên mẫu → ô dữ liệu; "điện thoại" tùy đang ở phần chủ xe hay người mang xe */
  const NHAN = { 'so phieu': 'soPhieu', 'ngay': 'ngay', 'ngay tiep': 'ngay', 'ten kh': 'tenKH', 'bien so': 'bienSo', 'cong ty': 'congTy', 'ma kieu xe': 'kieuXe', 'kieu xe': 'tenXe', 'dia chi': 'diaChi', 'so vin/khung': 'vin', 'vin': 'vin', 'dien thoai': 'dienThoai', 'ma mau': 'maMau', 'cty bao hiem': 'ctyBH', 'loai may': 'loaiMay', 'nguoi m/xe': 'nguoiMX', 'nguoi mang xe den': 'nguoiMX', 'khach hang(chu xe)': 'tenKH', 'so km': 'soKM', 'so km lan truoc': 'kmTruoc', 'ngay g/x moi': 'ngayGX', 'ngay g/xe moi': 'ngayGX', 'ngay het han bh': 'hetBH', 'tt tich diem': 'ttTD', 'sdt tich diem': 'sdtTD', 'thoi gian kh toi': 'tgToi', 'du kien g/x': 'dkGX', 'du kien bat dau': 'dkBD', 'du kien ket thuc': 'dkKT' };
  const DUOI = { 'yeu cau s/c': 'yeuCau', 'yeu cau khach hang': 'yeuCau', 'yeu cau khach hang/ ghi nhan khac': 'yeuCau' }, TRUOC = { 'kh cho': 'khCho', 'yeu cau rua xe': 'ruaXe', 'kh lay pt cu': 'layPT' };
  const CAT = ['bienSo', 'dkGX', 'cvdv', 'tenKH', 'soPhieu', 'vin'];
  const bd = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').replace(/ ?: ?$/, '').trim();
  const con = (n, t) => [...n.childNodes].filter(x => x.localName === t), moi = (n, t) => [...n.getElementsByTagNameNS(W, t)];
  const at = (n, k) => n.getAttributeNS(W, k) || n.getAttribute('w:' + k);
  const chu = n => moi(n, 't').map(t => t.textContent).join('').replace(/\u00a0/g, ' ').trim();
  const boVang = n => ['highlight'].forEach(k => moi(n, k).forEach(x => x.remove()));
  const cot = c => { const g = con(c, 'tcPr').flatMap(p => con(p, 'gridSpan'))[0]; return g ? +at(g, 'val') : 1; };
  /* ghi chữ vào 1 ô (tc hoặc p), giữ kiểu chữ của ô; ô trống lấy kiểu chữ của nhãn */
  function ghi(o, s, nhan) {
    const D = o.ownerDocument, ps = o.localName === 'p' ? [o] : moi(o, 'p'), p = ps.find(x => chu(x)) || ps[0]; if (!p) return;
    const r0 = moi(o, 'r').find(r => moi(r, 't').some(t => t.textContent.trim())) || moi(o, 'r')[0], pr = r0 && con(r0, 'rPr')[0]; let kieu = pr && pr.cloneNode(true);
    if (!kieu && nhan) { const r = moi(nhan, 'r').find(r => con(r, 'rPr')[0]); if (r) { kieu = con(r, 'rPr')[0].cloneNode(true); ['b', 'bCs'].forEach(k => con(kieu, k).forEach(x => x.remove())); } }
    ps.forEach(x => { if (x !== p) x.remove(); }); [...p.childNodes].forEach(x => { if (x.localName !== 'pPr') x.remove(); });
    const r = D.createElementNS(W, 'w:r'); if (kieu) { boVang(kieu); con(kieu, 'color').forEach(x => x.remove()); r.append(kieu); }
    String(s).split('\n').forEach((d, i) => { if (i) r.append(D.createElementNS(W, 'w:br')); const t = D.createElementNS(W, 'w:t'); t.setAttribute('xml:space', 'preserve'); t.textContent = d; r.append(t); }); p.append(r);
  }
  const so = s => /^[\d.,]+$/.test(s), o = k => '{{' + k + '}}';

  /* ---------- nhận mẫu: đổi phần thay đổi thành {{ô}}; trả danh sách ô đã nhận và chữ tô vàng chưa hiểu ---------- */
  function nhan(doc) {
    const co = new Set(), gt = {}, la = []; let nguoi = false;
    const dat = (c, k, n) => { const s = chu(c); if (/\{\{/.test(s)) return; if (s && !/^\.+$/.test(s) && !gt[s]) gt[s] = k; ghi(c, o(k), n); co.add(k); };
    const nhanCua = t => { const k = NHAN[bd(t)]; if (k === 'tenKH' || k === 'congTy') nguoi = false; if (k === 'nguoiMX') nguoi = true; return k === 'dienThoai' && nguoi ? 'dtMX' : k; };
    const laNhan = t => { const b = bd(t); return NHAN[b] || DUOI[b] || TRUOC[b] || /:$/.test(t.trim()) && !/^[(.]/.test(t); };
    moi(doc, 't').forEach(t => (t.textContent.match(/\{\{([\w.]+)\}\}/g) || []).forEach(x => co.add(x.slice(2, -2)))); // mẫu đã có sẵn {{ô}}
    for (const T of moi(doc, 'tbl')) {
      const R = con(T, 'tr').map(tr => { let g = con(tr, 'trPr').flatMap(p => con(p, 'gridBefore')).reduce((a, x) => a + +at(x, 'val'), 0); return { tr, c: con(tr, 'tc').map(tc => { const x = { tc, g, n: cot(tc), s: chu(tc) }; g += x.n; return x; }) }; });
      let tieu = ''; const trong = new Set();
      for (let i = 0; i < R.length; i++) { const r = R[i], day = r.c.filter(x => x.s);
        if (day.length && day.length <= 3 && /than xe|\bson\b|phu tung|cong viec/.test(bd(day[0].s)) && day[0].s === day[0].s.toUpperCase()) tieu = bd(day[0].s);
        if (day[0] && bd(day[0].s) === 'stt') { // bảng nhiều dòng
          const dau = [r]; let j = i + 1; while (R[j] && !/^\d+$/.test((R[j].c.find(x => x.s) || {}).s || '') && !/\{\{\w+\.stt/.test((R[j].c.find(x => x.s) || {}).s || '') && j - i < 3) dau.push(R[j++]);
          if (!R[j] || !/^\d+$|\{\{\w+\.stt/.test((R[j].c.find(x => x.s) || {}).s || '')) continue;
          const nh = /phat sinh/.test(tieu) ? 'ps' : /than xe/.test(tieu) ? 'than' : /\bson\b/.test(tieu) ? 'son' : /phu tung|vat tu/.test(tieu) ? 'pt' : 'cv';
          const ten = y => { let k = ''; for (const h of dau) { let m = 0, t = ''; for (const x of h.c) { const c = Math.min(x.g + x.n, y.g + y.n) - Math.max(x.g, y.g); if (c > m) { m = c; t = x.s; } } if (t) k = bd(t); } return k; };
          const khoa = k => k === 'stt' ? 'stt' : /^ma /.test(k) ? 'ma' : /^ten /.test(k) ? 'ten' : /^don gia/.test(k) ? 'gia' : /^giam gia/.test(k) ? 'giam' : /^thanh tien/.test(k) ? 'tien' : /^thue/.test(k) ? 'thue' : /^ghi chu/.test(k) ? 'note' : k === 'ban' ? 'ban' : /^(sl|so luong|can|nhan)$/.test(k) ? 'sl' : /^(dv|d\/v)$/.test(k) ? 'dv' : /^phat sinh/.test(k) ? 'ps' : /^lam som/.test(k) ? 'ls' : '';
          const d = R[j]; if (/\{\{/.test(d.c.map(x => x.s).join(''))) { i = j; continue; }
          const mauChu = d.c.find(x => x.s && !so(x.s)) || d.c.find(x => x.s);
          d.c.forEach(x => { let k = khoa(ten(x)); if (k === 'stt' && x !== d.c.find(y => y.s)) k = khoa(ten({ g: x.g + x.n - 1, n: 1 })); if (k) ghi(x.tc, o(nh + '.' + k), mauChu && mauChu.tc); else if (x.s) ghi(x.tc, ''); }); co.add(nh);
          let z = j + 1; while (R[z] && /^\d+$/.test((R[z].c.find(x => x.s) || {}).s || '') && R[z].c.length >= d.c.length - 2) { R[z].tr.remove(); z++; }
          if (R[z]) R[z].c.forEach(x => { const k = khoa(ten(x)); if (so(x.s) && (k === 'giam' || k === 'tien')) ghi(x.tc, o(nh + (k === 'giam' ? '.tgiam' : '.ttien'))); });
          i = z - (R[z] && R[z].c.some(x => so(x.s)) ? 0 : 1); continue; }
        const qc = r.c.some(x => bd(x.s) === 'cap qc');
        r.c.forEach((x, a) => { if (!x.s || trong.has(x)) return; const n = r.c[a + 1], b = bd(x.s), m = x.s.match(/^([CDGHKE])\. /);
          if (qc && /^[123]$/.test(x.s) && n && (!n.s || n.s === 'X')) { ghi(n.tc, o('qc' + x.s), x.tc); co.add('qc' + x.s); trong.add(n); return; }
          if (m) { const v = r.c.slice(a + 1).find(y => so(y.s)) || n; if (v) { ghi(v.tc, o('t' + m[1]), x.tc); co.add('t' + m[1]); trong.add(v); } return; }
          if (TRUOC[b] && a) { ghi(r.c[a - 1].tc, o(TRUOC[b]), x.tc); co.add(TRUOC[b]); return; }
          if (DUOI[b]) { const v = R[i + 1] && R[i + 1].c.find(y => y.g === x.g); if (v) { dat(v.tc, DUOI[b], x.tc); trong.add(v); } return; }
          const k = nhanCua(x.s); if (!k || !n || n.s && laNhan(n.s)) return; dat(n.tc, k, x.tc); trong.add(n); });
      }
      /* chữ ký CVDV: dòng "(Điện thoại: …)" và họ tên ngay phía trên */
      for (let i = 0; i < R.length; i++) for (const x of R[i].c) if (/^\(Điện thoại: ?[\d. ]*\)$/i.test(chu(x.tc))) { dat(x.tc, 'cvdvPhone');
        for (let j = i - 1; j >= 0; j--) { const v = R[j].c.find(y => { const s = chu(y.tc); return s && !/\{\{|:|^\(/.test(s) && y.g < x.g + x.n && y.g + y.n > x.g && s !== s.toUpperCase(); }); if (v) { dat(v.tc, 'cvdv'); break; } if (R[j].c.some(y => /CỐ VẤN/.test(chu(y.tc)))) break; } }
    }
    /* phiếu có chữ đặt theo tọa độ (phiếu kiểm tra xe) */
    const F = moi(doc, 'framePr').map(f => ({ p: f.parentNode.parentNode, x: +at(f, 'x') || 0, y: +at(f, 'y') || 0, w: +at(f, 'w') || 0 })); F.forEach(f => f.s = chu(f.p)); const dung = new Set();
    const phai = f => { const a = F.filter(q => q !== f && Math.abs(q.y - f.y) < 40 && q.x >= f.x + f.w - 60 && !dung.has(q)).sort((a, b) => a.x - b.x || b.s.length - a.s.length); const n = a.find(q => q.s); return n && !laNhan(n.s) && n.x < f.x + f.w + 400 ? n : a.find(q => !q.s && q.x < f.x + f.w + 400) || null; };
    const datF = (q, k, f) => { if (!q) return; dat(q.p, k, f.p); dung.add(q); q.s = o(k); };
    for (const f of F) { if (!f.s || dung.has(f)) continue; const b = bd(f.s), k = nhanCua(f.s);
      if (DUOI[b]) { datF(F.filter(q => q.y > f.y && Math.abs(q.x - f.x) < 40).sort((a, b) => a.y - b.y)[0], DUOI[b], f); continue; }
      if (f.s === 'CVDV') { datF(F.filter(q => q.y > f.y && q.y < f.y + 1500 && Math.abs(q.x - f.x) < 40).sort((a, b) => a.y - b.y || b.s.length - a.s.length)[0], 'cvdv', f); continue; }
      if (!k) continue; const v = phai(f); if (!v) continue; datF(v, k, f);
      if (k === 'tenXe') datF(phai(v), 'model', f); if (k === 'tenKH') datF(phai(v), 'dienThoai', f); if (k === 'nguoiMX') datF(phai(v), 'dtMX', f); }
    /* chỗ không có nhãn nhưng trùng giá trị đã biết (khung biển số, giờ giao, tên CVDV ở góc trên) */
    const CK = new Map(Object.entries(gt).filter(([s, k]) => CAT.includes(k) && s.length > 4)); let khung = 0;
    for (const c of [...moi(doc, 'tc'), ...F.map(f => f.p)]) { const s = chu(c); if (CK.has(s) && !moi(c, 'tbl').length) { ghi(c, o(CK.get(s))); khung++; } }
    /* chữ tô vàng còn lại: bỏ màu; không phải nhãn thì để trống và báo */
    for (const p of moi(doc, 'p')) { const v = moi(p, 'highlight').map(h => h.closest ? h.parentNode.parentNode : h).filter(r => r.localName === 'r'); if (!v.length) continue; const s = v.map(chu).join('').trim(); if (/^\d{2}[A-Z]{1,2}[- ]?[\d.]{4,6}$/.test(s)) { ghi(p, o('bienSo')); co.add('bienSo'); continue; } if (s && !/[:]$/.test(s) && !/^\([A-Z]\)$/.test(s) && !/\{\{/.test(s)) { la.push(s); v.forEach(r => r.remove()); } }
    boVang(doc); return { co: [...co], la };
  }

  /* ---------- điền: D = {f:{ô:chữ}, b:{nhóm:[dòng]}, t:{'than.ttien':…}} ---------- */
  function dien(doc, D) {
    for (const tr of moi(doc, 'tr')) { const m = chu(tr).match(/\{\{(\w+)\.stt\}\}/); if (!m) continue; const a = D.b[m[1]] || []; 
      if (m[1] === 'pt' && D.an && !a.length) { boBang(tr); continue; }
      a.forEach((x, i) => { const n = tr.cloneNode(true); tr.before(n); thay(n, k => { const [g, c] = k.split('.'); return g === m[1] && c ? c === 'stt' ? i + 1 : x[c] ?? '' : undefined; }); }); tr.remove(); }
    thay(doc, k => D.t[k] ?? D.f[k] ?? '');
  }
  function boBang(tr) { const T = tr.parentNode, a = con(T, 'tr'), i = a.indexOf(tr); let x = i; while (x > 0 && bd(chu(con(a[x], 'tc').find(c => chu(c)) || a[x])) !== 'stt') x--; x--; if (x <= 0 && a.slice(i + 1).every(r => /\{\{pt\./.test(chu(r)))) return T.remove(); for (let j = Math.max(0, x); j <= i || a[j] && /\{\{pt\./.test(chu(a[j])); j++) a[j].remove(); }
  function thay(n, lay) { const D = n.ownerDocument || n; for (const t of moi(n, 't')) { if (!t.textContent.includes('{{')) continue; const s = t.textContent.replace(/\{\{([\w.]+)\}\}/g, (m, k) => { const v = lay(k); return v === undefined ? m : v; }), d = s.split('\n'); t.textContent = d[0]; t.setAttribute('xml:space', 'preserve'); let sau = t; d.slice(1).forEach(x => { const br = D.createElementNS(W, 'w:br'), t2 = D.createElementNS(W, 'w:t'); t2.setAttribute('xml:space', 'preserve'); t2.textContent = x; sau.after(br); br.after(t2); sau = t2; }); } }

  const XML = 'word/document.xml', mo = async b => { const z = await JSZip.loadAsync(b, typeof b === 'string' ? { base64: true } : {}); if (!z.file(XML)) throw new Error('file không phải Word .docx'); const d = new DOMParser().parseFromString(await z.file(XML).async('string'), 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('file Word bị lỗi nội dung'); return { z, d }; };
  /* hình ở dòng tổng tiền là QR thanh toán; hình nhỏ thứ 2 ở đầu trang (sau logo) là QR thông tin */
  async function timQR(z, d) { let thu = 0; const rel = new DOMParser().parseFromString(await z.file('word/_rels/document.xml.rels').async('string'), 'application/xml'), R = {}; [...rel.getElementsByTagName('Relationship')].forEach(r => R[r.getAttribute('Id')] = 'word/' + r.getAttribute('Target').replace(/^\/?(word\/)?/, '')); const qr = {};
    for (const g of moi(d, 'drawing')) { const e = g.getElementsByTagNameNS('*', 'extent')[0], b = g.getElementsByTagNameNS('*', 'blip')[0]; if (!e || !b) continue; const x = +e.getAttribute('cx'), y = +e.getAttribute('cy'); thu++; let tr = g; while (tr && tr.localName !== 'tr') tr = tr.parentNode; const id = [...b.attributes].find(a => a.localName === 'embed'); if (!id) continue; if (tr && /^C\. /m.test(moi(tr, 'tc').map(chu).join('\n'))) qr.pay = R[id.value]; else if (thu > 1 && x < 1.1e6) qr.info = R[id.value]; }
    return qr; }
  /* file Word → mẫu sạch: không còn dữ liệu khách, không còn hình QR của khách cũ */
  async function nap(file, loai) {
    const { z, d } = await mo(file), chuA = bd(chu(d.documentElement));
    const la = /kiem tra khi tiep nhan/.test(chuA) ? 'pkx' : (/lenh sua chua/.test(chuA) ? 'lsc-' : /bao gia/.test(chuA) ? 'bg-' : '') + (/cong s\/c than xe|than xe va son/.test(chuA) ? 'bp' : 'gj'); if (!LOAI[la]) throw new Error('không nhận ra đây là báo giá, lệnh sửa chữa hay phiếu kiểm tra xe');
    const qr = la.startsWith('bg') ? await timQR(z, d) : {}, r = nhan(d); for (const k in qr) z.file(qr[k], TRANG, { base64: true });
    const giu = new JSZip(); z.file(XML, new XMLSerializer().serializeToString(d));
    for (const n in z.files) if (!z.files[n].dir && !/^(docProps|customXml)\//.test(n)) giu.file(n, await z.file(n).async('uint8array'));
    for (const n of ['[Content_Types].xml', '_rels/.rels', 'word/_rels/document.xml.rels']) if (giu.file(n)) giu.file(n, (await giu.file(n).async('string')).replace(/<(Override|Relationship)\b[^>]*(docProps|customXml)[^>]*\/>/g, ''));
    return { loai: la, co: r.co, la: r.la, qr, b64: await giu.generateAsync({ type: 'base64', compression: 'DEFLATE' }) };
  }
  /* dựng trang in vào phần tử el */
  async function dung(mau, D, el) {
    const { z, d } = await mo(mau.b64); dien(d, D); moi(d, 'instrText').forEach(t => { if (!/SYMBOL 163/.test(t.textContent)) return; const x = d.createElementNS(W, 'w:t'); x.textContent = '□'; t.replaceWith(x); x.parentNode.parentNode.querySelectorAll('*').forEach(f => f.localName === 'fldChar' && f.remove()); }); z.file(XML, new XMLSerializer().serializeToString(d));
    for (const k in mau.qr || {}) if (D.qr && D.qr[k]) z.file(mau.qr[k], D.qr[k].split(',')[1], { base64: true });
    el.innerHTML = ''; const css = document.createElement('div'), than = document.createElement('div'); el.append(css, than);
    await docx.renderAsync(await z.generateAsync({ type: 'uint8array' }), than, css, { inWrapper: false, useBase64URL: true, renderFooters: true, renderHeaders: false, ignoreLastRenderedPageBreak: true, className: 'mw' });
    const pt = v => (v || 0) / 20 + 'pt', sec = than.querySelector('section'), mg = moi(d, 'pgMar')[0], L = k => +at(mg, k) || 0;
    const chan = than.querySelector('footer'); if (chan) { chan.querySelectorAll('p').forEach(p => { if (/^\s*Trang\s*\d+\s*\/\s*\d+\s*$/.test(p.textContent)) p.remove(); }); chan.style.cssText = 'margin:8px 0 0;min-height:0;break-inside:avoid'; chan.querySelectorAll('p').forEach(p => { p.style.minHeight = '0'; if (!p.textContent.trim()) p.remove(); }); if (!chan.textContent.trim()) chan.remove(); }
    const P = moi(d, 'p'), H = [...than.querySelectorAll('p')], khung = moi(d, 'framePr').length > 20;
    [...than.querySelectorAll('tr')].forEach((h, i) => { const x = moi(d, 'tr')[i]; if (!x) return; h.querySelectorAll('td').forEach(td => { if (!td.textContent.trim() && !td.querySelector('img')) td.querySelectorAll('p').forEach(p => { p.style.cssText += ';min-height:0;line-height:0;font-size:0'; }); }); });
    for (const h of [...than.querySelectorAll('article > *')].reverse()) { if (h.localName !== 'p' || h.textContent.trim() || h.querySelector('img')) break; if (!khung) h.remove(); }
    let lop = '';
    if (khung) { lop = '@page{margin:0!important;@bottom-right{content:""}}'; sec.style.cssText += ';position:relative;padding:0;min-height:0;height:' + pt(16800) + ';overflow:hidden'; let truoc = null, tk = '';
      P.forEach((p, i) => { const f = moi(p, 'framePr')[0], h = H[i]; if (!h) return; if (!f) return h.remove(); const k = ['x', 'y', 'w', 'h'].map(a => at(f, a)).join();
        if (k !== tk) { truoc = document.createElement('div'); truoc.style.cssText = `position:absolute;left:${pt((+at(f, 'x') || 0) + (at(f, 'hAnchor') === 'margin' ? L('left') : 0))};top:${pt(+at(f, 'y') || 0)};width:${pt(+at(f, 'w'))};${at(f, 'h') ? 'height:' + pt(+at(f, 'h')) : ''}`; sec.append(truoc); tk = k; } h.style.margin = '0'; h.style.minHeight = '0'; if (!h.textContent.trim() && !h.querySelector('img')) h.style.cssText += ';height:100%;box-sizing:border-box'; truoc.append(h); }); }
    else { lop = `@page{margin:${pt(L('top'))} ${pt(L('right'))} ${pt(Math.min(L('bottom'), 720))} ${pt(L('left'))}!important}`; sec.style.cssText += ';display:block;padding:0;min-height:0'; }
    document.getElementById('mwTrang')?.remove(); const tr = document.createElement('style'); tr.id = 'mwTrang'; tr.textContent = lop; document.head.append(tr); // @page phải nằm ngoài shadow root
    const st = document.createElement('style'); st.textContent = '*{box-sizing:border-box}.mw{background:none;color:#000}.mw p{margin:0}.mw img{object-fit:contain}.mw tr{break-inside:avoid}'; el.append(st);
    /* dài hơn 1 trang chút ít thì thu nhỏ cho vừa 1 trang, như bản Word */
    const vo = el.host || el; if (!khung) { const cu = vo.style.cssText; vo.style.cssText += ';display:block!important;position:absolute;left:-9999px;top:0;width:794px'; const cao = sec.getBoundingClientRect().height, vua = (16833 - L('top') - Math.min(L('bottom'), 720)) / 15 - 6; vo.style.cssText = cu; if (cao > vua && cao < vua * 1.18) sec.style.zoom = (vua / cao).toFixed(3); }
  }
  return { LOAI, TEN, NHOM, nap, dung };
})();

/* Đọc và ghi .xlsx ngay trong trình duyệt. Đọc theo dòng chảy nên file KPI trên 100 MB (sau giải nén) vẫn chạy được */
const Excel = (() => {
  const KT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
  const go = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, k) => k[0] === '#' ? String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : +k.slice(1)) : KT[k] ?? m).replace(/_x000D_/g, '').replace(/\r\n?/g, '\n');
  const chu = s => { let r = ''; for (const m of s.replace(/<(?:\w+:)?rPh\b.*?<\/(?:\w+:)?rPh>/gs, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>(.*?)<\/(?:\w+:)?t>/gs)) r += m[1]; return go(r); };
  const kd = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').replace(/ ?\/ ?/g, '/').trim();
  async function mo(file) {
    const doan = async (a, b) => new DataView(await file.slice(a, b).arrayBuffer()), n = file.size, d = await doan(Math.max(0, n - 66000), n); let e = d.byteLength - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('file không phải Excel .xlsx');
    const F = {}, so = d.getUint16(e + 10, true), o = d.getUint32(e + 16, true), c = await doan(o, o + d.getUint32(e + 12, true)), D = new TextDecoder(); let p = 0;
    for (let i = 0; i < so; i++) { const l = c.getUint16(p + 28, true); F[D.decode(new Uint8Array(c.buffer, p + 46, l))] = { m: c.getUint16(p + 10, true), c: c.getUint32(p + 20, true), o: c.getUint32(p + 42, true) }; p += 46 + l + c.getUint16(p + 30, true) + c.getUint16(p + 32, true); }
    const dong = async k => { const f = F[k], h = await doan(f.o, f.o + 30), s = f.o + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = file.slice(s, s + f.c).stream(); return f.m ? b.pipeThrough(new DecompressionStream('deflate-raw')) : b; };
    const het = async k => F[k] ? new Response(await dong(k)).text() : '';
    const rel = {}; for (const m of (await het('xl/_rels/workbook.xml.rels')).matchAll(/<(?:\w+:)?Relationship\b[^>]*>/g)) rel[(m[0].match(/\bId="([^"]*)"/) || [])[1]] = (m[0].match(/\bTarget="([^"]*)"/) || [])[1];
    const ten = {}; for (const m of (await het('xl/workbook.xml')).matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)) { const t = rel[(m[0].match(/r:id="([^"]*)"/) || [])[1]]; if (t) ten[go(m[0].match(/\bname="([^"]*)"/)[1])] = t[0] === '/' ? t.slice(1) : 'xl/' + t; }
    let S = null; const chuoi = async () => { if (S) return; S = []; const t = await het('xl/sharedStrings.xml'); for (const m of t.matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>(.*?)<\/(?:\w+:)?si>)/gs)) S.push(m[1] ? chu(m[1]) : ''); };
    const cot = {}; const soCot = a => cot[a] ?? (cot[a] = [...a].reduce((x, k) => x * 26 + k.charCodeAt(0) - 64, 0) - 1);
    /* gọi f(dòng, số dòng) cho từng dòng; f trả false thì dừng; can = tập cột cần đọc (đặt sau khi thấy dòng tiêu đề) */
    async function doc(sheet, f, tien) {
      await chuoi(); const r = (await dong(ten[sheet])).pipeThrough(new TextDecoderStream()).getReader(); let b = '', da = 0; const o = { can: null };
      const O = /<(?:\w+:)?c\b([^>]*?)(?:\/>|>(.*?)<\/(?:\w+:)?c>)/gs;
      for (;;) { const { done, value } = await r.read(); if (value) { b += value; da += value.length; } const z = b.lastIndexOf('</row>') + 1 || b.lastIndexOf(':row>') + 1; if (!z && !done) continue;
        const khoi = b.slice(0, z || b.length); b = z ? b.slice(z) : '';
        for (const m of khoi.matchAll(/<(?:\w+:)?row\b([^>]*[^/])>(.*?)(?=<(?:\w+:)?row\b|$)/gs)) { const a = []; let i = -1;
          for (const c of m[2].matchAll(O)) { const k = c[1].match(/\br="([A-Z]+)/); i = k ? soCot(k[1]) : i + 1; if (o.can && !o.can.has(i) || c[2] === undefined) continue; const t = (c[1].match(/\bt="(\w+)"/) || [])[1];
            if (t === 'inlineStr') { a[i] = chu(c[2]); continue; } const v = c[2].match(/<(?:\w+:)?v(?:\s[^>]*)?>(.*?)<\/(?:\w+:)?v>/s); if (!v || t === 'e') continue; a[i] = t === 's' ? S[+v[1]] : t === 'str' ? go(v[1]) : +v[1]; }
          if (f(a, o, +(m[1].match(/\br="(\d+)"/) || [])[1]) === false) { r.cancel(); return; } }
        if (tien) { tien(da); await new Promise(x => setTimeout(x)); } if (done) return; }
    }
    return { ten: Object.keys(ten), doc };
  }

  /* ---------- ghi: sheets = [{ten, cot:[rộng], dong:[[ô…]], loc, dauDong}] ; ô = giá trị | {v,k,f} ; k: kiểu; f: công thức ---------- */
  const KIEU = { '': 0, dau: 1, so: 2, ngay: 3, gio: 4, chu: 5, ten: 6, tong: 7, tongso: 8, ghi: 9 };
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
  const cot = i => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
  const ngaySo = t => (t - new Date(t).getTimezoneOffset() * 6e4) / 864e5 + 25569;
  async function ghi(sheets) {
    const z = new JSZip(), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/';
    z.file('[Content_Types].xml', H + `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', H + `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    z.file('xl/_rels/workbook.xml.rels', H + `<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/workbook.xml', H + `<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.ten)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${sheets.map((s, i) => s.loc ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(s.ten)}'!$A$1:$${cot(s.dong[0].length - 1)}$${s.dong.length}</definedName>` : '').join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`.replace('<definedNames></definedNames>', ''));
    const f = (b, m, c = 10) => `<font>${b ? '<b/>' : ''}<sz val="${c}"/><color rgb="${m}"/><name val="Roboto"/><family val="2"/></font>`, xf = (n, o, v, a) => `<xf numFmtId="${n}" fontId="${o}" fillId="0" borderId="${v}" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${a || ''}/></xf>`;
    z.file('xl/styles.xml', H + `<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy\\ hh:mm"/><numFmt numFmtId="165" formatCode="[h]:mm"/></numFmts><fonts count="4">${f(0, 'FF1B1F2A')}${f(1, 'FF0B2E6F')}${f(1, 'FF0B2E6F', 15)}${f(0, 'FF667085', 9)}</fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map(k => `<${k} style="thin"><color rgb="FFD5DDEA"/></${k}>`).join('')}<diagonal/></border><border><left/><right/><top style="medium"><color rgb="FF0B2E6F"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">${xf(0, 0, 1)}${xf(0, 1, 1, ' horizontal="center" wrapText="1"')}${xf(3, 0, 1)}${xf(164, 0, 1)}${xf(165, 0, 1)}${xf(49, 0, 1)}${xf(0, 2, 0)}${xf(0, 1, 2)}${xf(3, 1, 2)}${xf(0, 3, 0)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    const o = (c, i, j) => { if (c === null || c === undefined || c === '') c = { v: '', k: '' }; else if (typeof c !== 'object') c = { v: c, k: typeof c === 'number' ? 'so' : 'chu' }; const a = `r="${cot(j)}${i + 1}" s="${KIEU[c.k || '']}"`, F = c.f ? `<f>${x(c.f)}</f>` : '';
      return c.v === '' || c.v === null || c.v === undefined ? (F ? `<c ${a} t="str">${F}<v></v></c>` : c.k === 'trong' ? '' : `<c ${a}/>`) : typeof c.v === 'number' ? `<c ${a}>${F}<v>${c.v}</v></c>` : F ? `<c ${a} t="str">${F}<v>${x(c.v)}</v></c>` : `<c ${a} t="inlineStr"><is><t xml:space="preserve">${x(c.v)}</t></is></c>`; };
    sheets.forEach((s, i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, H + `<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView showGridLines="0" workbookViewId="0"${i ? '' : ' tabSelected="1"'}>${s.loc ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols>${s.cot.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.dong.map((r, n) => `<row r="${n + 1}"${s.loc && !n ? ' ht="42" customHeight="1"' : ''}>${r.map((c, j) => o(c, n, j)).join('')}</row>`).join('')}</sheetData>${s.loc ? `<autoFilter ref="A1:${cot(s.dong[0].length - 1)}${s.dong.length}"/>` : ''}</worksheet>`));
    return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  return { mo, ghi, kd, cot, ngaySo };
})();

/* ---------- Excel → dữ liệu web ---------- */
const Nguon = (() => {
  const { kd } = Excel, K = s => String(s).replace(/[\s\-.]/g, '').toUpperCase(), so = v => { const n = parseFloat(typeof v === 'string' ? v.replace(/,/g, '') : v); return isNaN(n) ? 0 : n; }, tron = v => Number.isInteger(v) ? v : Math.round(v * 1e4) / 1e4, ch = v => String(v ?? '').trim();
  const cotCua = (a, ds) => { const h = Array.from(a, kd), r = {}; for (const k in ds) { r[k] = -1; for (const t of ds[k]) { r[k] = h.indexOf(t); if (r[k] >= 0) break; } } return r; };
  /* gói công việc + mã phụ tùng + giá. cu = bảng giá đang chạy; day = file đầy đủ, bỏ mã không còn trong file */
  async function gia(E, cu, day, tien) {
    const tim = f => E.ten.find(t => f.test(kd(t))), sV = tim(/^gia vat tu/), sC = tim(/ma cv/), sM = tim(/model code/); if (!sV && !sC) throw new Error('không thấy sheet "Giá vật tư" hoặc "Full data mã CV"');
    const g = { P: day && sV ? {} : { ...cu.P }, A: day && sV ? {} : { ...cu.A }, J: day && sC ? {} : { ...cu.J }, N: day && sC ? {} : { ...cu.N } }, meta = { ...cu.meta }, kq = { vt: 0, vtMoi: 0, vtGia: 0, goi: 0, goiMoi: 0, goiSua: 0, vtBo: 0, goiBo: 0 }, mau = new Set();
    if (sV) { let C = null, dong = 0; tien('Đang đọc sheet ' + sV); await E.doc(sV, a => { dong++;
      if (!C) { const c = cotCua(a, { ma: ['ma', 'ma phu tung', 'ma pt'], gia: ['gia ban'], thue: ['thue'], ten: ['vat tu', 'ten vat tu', 'ten phu tung'] }); if (c.ma >= 0 && c.gia >= 0) C = c; else { const i = a.findIndex(x => kd(x) === 'ngay cap nhat'); if (i >= 0 && a[i + 1]) meta.updated = typeof a[i + 1] === 'number' ? ngayChu(a[i + 1]).slice(0, 10) : ch(a[i + 1]); } return dong < 40; }
      const ma = ch(a[C.ma]); if (!ma) return; if (ma === 'GC') { meta.labor = Math.trunc(so(a[C.gia])) || meta.labor; return; }
      let ten = ''; for (let i = C.ma - 1; i >= Math.max(0, C.ten) && !ten; i--) if (typeof a[i] !== 'undefined') ten = ch(a[i]); if (C.ten > C.ma) ten = ch(a[C.ten]);
      const u = ma.toUpperCase(); g.P[u] = [ma, ten, tron(so(a[C.gia])), C.thue < 0 && cu.P[u] ? cu.P[u][3] : tron(so(a[C.thue]))]; g.A[K(ma)] = u; }, () => {}); if (!C) throw new Error(`sheet "${sV}" thiếu cột Mã hoặc Giá bán`); }
    const thue = {}, ten1 = {}; let ds = [];
    if (sC) { let C = null; tien('Đang đọc sheet ' + sC); const goi = {}, tenCV = {};
      await E.doc(sC, a => { if (!C) { const c = cotCua(a, { model: ['ma kieu xe'], cv: ['ma cv'], xe: ['ten xe'], gio: ['flat rate time'], tien: ['tien cong'], tpt: ['ten phu tung'], pt: ['parts no'], gpt: ['gia phu tung'], uu: ['uu tien dai ly'], sl: ['so luong'], thpt: ['thue phu tung'], ten: ['ten cong viec'], thcv: ['thue tien cong'] }); if (c.model < 0 || c.cv < 0) return; const t = ['tien', 'pt', 'uu', 'sl', 'ten'].filter(k => c[k] < 0); if (t.length) throw new Error(`sheet "${sC}" thiếu cột: ` + t.map(k => ({ tien: 'Tiền công', pt: 'Parts No', uu: 'Ưu tiên đại lý', sl: 'Số lượng', ten: 'Tên công việc' })[k]).join(', ')); C = c; return; }
        const m = String(a[C.model] ?? '').replace(/\s/g, ''), cv = ch(a[C.cv]).toUpperCase(), t = ch(a[C.ten]); if (t) tenCV[cv] = t; if (!m) return; if (ch(a[C.xe]) && !ten1[m]) ten1[m] = ch(a[C.xe]);
        const k = goi[m] = goi[m] || {}, o = k[cv] = k[cv] || { ten: t, tien: Math.round(so(a[C.tien])), gio: ch(a[C.gio]) === '' ? null : tron(so(a[C.gio])), thue: tron(so(a[C.thcv])), pt: [] }, ma = ch(a[C.pt]).toUpperCase(); if (ma) thue[ma] = tron(so(a[C.thpt])); if (so(a[C.uu]) !== 1) return; o.pt.push([ma, a]); });
      if (!C) throw new Error(`sheet "${sC}" thiếu cột Mã kiểu xe hoặc Mã CV`); Object.assign(g.N, tenCV);
      for (const m in goi) { const cuM = cu.J[m] || {}; g.J[m] = { ...(g.J[m] || {}) }; for (const cv in goi[m]) { const o = goi[m][cv], pt = [];
        for (const [ma, a] of o.pt) { const k = g.P[ma] ? ma : g.A[K(ma)] || ma; if (!g.P[k]) { g.P[k] = [ch(a[C.pt]), ch(a[C.tpt]), tron(so(a[C.gpt])), tron(so(a[C.thpt]))]; } if (!pt.some(p => p[0] === k)) pt.push([k, tron(so(a[C.sl]))]); }
        const v = [o.ten || tenCV[cv] || g.N[cv] || '', o.tien, o.gio, pt, o.thue], c = cuM[cv]; g.J[m][cv] = v; kq.goi++; if (!c) kq.goiMoi++; else if (JSON.stringify(c) !== JSON.stringify(v)) kq.goiSua++; } }
      for (const r in thue) { const k = g.P[r] ? r : g.A[K(r)] || r; if (g.P[k]) g.P[k] = [...g.P[k].slice(0, 3), thue[r]]; } }
    if (sM) await E.doc(sM, a => { const m = String(a[0] ?? '').replace(/\s/g, ''); if (m && !/^\d+$/.test(m) && kd(a[0]) !== 'full model code') ds.push(m); });
    const TX = Object.fromEntries(cu.M); let M = day && ds.length ? [...new Set(ds)].map(m => [m, ten1[m] || TX[m] || '']) : cu.M.map(([m, t]) => [m, t || ten1[m] || '']); const co = new Set(M.map(x => x[0])); for (const m of [...ds, ...Object.keys(g.J)]) if (!co.has(m)) { co.add(m); M.push([m, ten1[m] || '']); }
    for (const k in g.P) { const c = cu.P[k]; if (!c) kq.vtMoi++; else if (c[2] !== g.P[k][2] || c[3] !== g.P[k][3]) kq.vtGia++; } for (const k in cu.P) if (!g.P[k]) kq.vtBo++;
    for (const m in cu.J) for (const c in cu.J[m]) if (!g.J[m] || !g.J[m][c]) kq.goiBo++;
    const A = {}; for (const k in g.A) if (k !== g.A[k]) A[k] = g.A[k];
    kq.vt = Object.keys(g.P).length; meta.models = M.length; meta.parts = kq.vt; meta.pairs = Object.values(g.J).reduce((a, x) => a + Object.keys(x).length, 0);
    return { D: { ...cu, meta, M, J: g.J, N: g.N, P: g.P, A }, kq };
  }
  const p2 = n => String(n).padStart(2, '0');
  function ngayChu(v) { if (typeof v !== 'number') return ch(v); const d = new Date(Math.floor((v - 25569) * 86400 + .001) * 1000); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; }
  /* khách hàng, xe, lịch sử: mỗi dòng 1 RO → [ro,bs,cvdv,vào,quyết toán,model,vin,km,nội dung,[khách],doanh thu] */
  async function kpi(E, tien) {
    const s = E.ten.find(t => /^kpi nam/.test(kd(t))) || E.ten.find(t => /^(data|daily ro)/.test(kd(t))) || E.ten[0], R = []; let C = null, dong = 0;
    const c1 = v => ch(v).replace(/,+$/, '').trim();
    await E.doc(s, (a, o) => { dong++;
      if (!C) { const c = cotCua(a, { ro: ['lenh sua chua'], bs: ['bien so xe'], cvdv: ['cvdv'], vao: ['ngay vao'], qt: ['ngay quyet toan'], model: ['ma kieu xe'], vin: ['so vin'], km: ['so km'], nd: ['nd cong viec'], ten: ['ten chu xe'], dc: ['dia chi chu xe'], quan: ['quan/huyen moi', 'quan/huyen'], tinh: ['tinh/thanh moi', 'tinh/thanh'], lh: ['ten nguoi lien he'], sdt: ['so dien thoai nguoi lien he'], dt: ['doanh thu thuc te'] });
        if (c.ro < 0 || c.bs < 0) { if (dong > 15) throw new Error(`sheet "${s}" không có cột "Lệnh sửa chữa" và "Biển số xe"`); return; } const t = Object.keys(c).filter(k => c[k] < 0); if (t.length) throw new Error(`sheet "${s}" thiếu cột: ` + t.map(k => ({ cvdv: 'CVDV', vao: 'NGÀY VÀO', qt: 'NGÀY QUYẾT TOÁN', model: 'MÃ KIỂU XE', vin: 'SỐ VIN', km: 'SỐ KM', nd: 'ND CÔNG VIỆC', ten: 'Tên chủ xe', dc: 'Địa chỉ chủ xe', quan: 'Quận/Huyện', tinh: 'Tỉnh/Thành', lh: 'Tên người liên hệ', sdt: 'Số điện thoại người liên hệ', dt: 'Doanh thu thực tế' })[k]).join(', ')); C = c; o.can = new Set(Object.values(c)); return; }
      const ro = c1(a[C.ro]); if (!ro || !/\d/.test(ro)) return; const km = c1(a[C.km]);
      R.push([ro, c1(a[C.bs]), c1(a[C.cvdv]), ngayChu(a[C.vao]), ngayChu(a[C.qt]), c1(a[C.model]), c1(a[C.vin]), km !== '' && !isNaN(km) ? Math.trunc(+km) : km, c1(a[C.nd]), ['ten', 'dc', 'quan', 'tinh', 'lh', 'sdt'].map(k => c1(a[C[k]])), Math.round(so(a[C.dt]))]); if (dong % 500 === 0) tien(`Đang đọc sheet ${s}: ${dong.toLocaleString('en-US')} dòng`); }, () => {});
    if (!C) throw new Error(`sheet "${s}" không có cột "Lệnh sửa chữa" và "Biển số xe"`); return { R, sheet: s };
  }
  /* giá công sơn: các dòng dưới ô "CÔNG S/C SƠN", cột ngay bên phải là đơn giá (file Báo giá BP.xlsx) */
  const laSon = a => a.findIndex(x => kd(x) === 'cong s/c son');
  async function son(E) {
    const m = new Map(), thieu = []; for (const t of E.ten) { let c = -1; await E.doc(t, a => { a = Array.from(a); if (c < 0) { c = laSon(a); return; } const ten = ch(a[c]).replace(/\s+/g, ' '); if (!ten) return; if (/^cong s\/c /.test(kd(ten))) { c = -1; return; } const g = Math.round(so(a[c + 1])); if (g > 0) m.set(ten, g); else thieu.push(ten); }); if (m.size) break; }
    if (!m.size) throw new Error('không thấy hạng mục nào dưới dòng "CÔNG S/C SƠN"'); return { ds: [...m].map(([ten, gia]) => ({ ten, gia })), thieu };
  }
  return { gia, kpi, son, laSon };
})();

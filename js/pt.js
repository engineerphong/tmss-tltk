/* Phụ tùng: phần dùng chung cho màn Báo giá (CVDV in Xuất PT) và màn Phụ tùng (NVPT xuất kho).
   xuatpt/<xe> = { yc: phiếu CVDV yêu cầu, xuat: {phiếu NVPT đã xuất}, v: số lần ghi, khop: đã xuất đủ, t }
   Cần = tổng SL CVDV đã in Xuất PT theo mã (dòng nhập trừ là số âm); Nợ = Cần - Đã xuất; khớp khi mọi mã Nợ = 0 */
const PT = (() => {
  const r3 = n => Math.round(n * 1000) / 1000, nk = s => String(s || '').replace(/[\s\-.]/g, '').toUpperCase();
  const khoa = o => nk(o.ma) || '~' + String(o.ten || '').trim().toLowerCase();
  const kFB = ma => nk(ma).replace(/[^A-Z0-9_]/g, '_');
  function tinh(x) {
    const R = new Map();
    for (const o of Object.values(x && x.yc && x.yc.d || {})) { const k = khoa(o); if (!R.has(k)) R.set(k, { k, ma: o.ma || '', ten: o.ten || '', dv: o.dv || '', gia: +o.gia || 0, thue: +o.thue || 0, can: 0, da: 0 }); R.get(k).can += +o.sl || 0; }
    for (const p of Object.values(x && x.xuat || {})) for (const o of Object.values(p.d || {})) { const r = R.get(o.k); if (r) r.da += +o.sl || 0; }
    return [...R.values()].map(r => ({ ...r, can: r3(r.can), da: r3(r.da), no: r3(r.can - r.da) }));
  }
  const khop = x => tinh(x).every(r => !r.no);
  /* số kiểu phiếu mẫu: tiền 2.689.000; số lượng 1.00 (LXPT) hoặc 1,00 (phiếu xuất) */
  const tien = n => (Math.round(+n || 0) || 0).toLocaleString('de-DE');
  const sl = (n, dau) => { const s = r3(+n || 0), t = s.toFixed(Math.abs(s - Math.round(s * 100) / 100) > 1e-6 ? 3 : 2); return dau ? t.replace('.', dau) : t; };
  const so = n => String(r3(+n || 0));
  const p2 = n => String(n).padStart(2, '0');
  const luc = t => { const d = new Date(t); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const maLuc = t => { const d = new Date(t); return String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + p2(d.getHours()) + p2(d.getMinutes()); };
  const pt100 = v => String(Math.round((+v || 0) * 1000) / 10);
  /* phiếu xuất kho: P = các lần xuất cần in */
  function phieuXuat(x, P, nay) {
    const y = x.yc; let t1 = 0, t2 = 0;
    const pt = P.flatMap(p => Object.values(p.d || {}).map(o => { const g = (+o.gia || 0) * o.sl; t1 += g; t2 += g * (+o.thue || 0); return { ma: o.ma || '', ten: o.ten || '', vt: o.vt || '', dv: o.dv || '', can: sl(o.can, ','), sl: sl(o.sl, ','), gia: tien(o.gia), tien: tien(g), thue: pt100(o.thue), ngay: luc(p.t) }; }));
    return { f: { ngayIn: luc(nay), ro: y.ro, bs: y.bs, model: y.model || '', cvdv: y.cvdv || '', kh: y.kh || '', dc: y.dc || '', yeuCau: y.yeucau || '', t1: tien(t1), t2: tien(t2), t3: tien(Math.round(t1) + Math.round(t2)) }, b: { pt }, t: {} };
  }
  return { tinh, khop, khoa, kFB, nk, tien, sl, so, luc, maLuc, pt100, r3, phieuXuat };
})();

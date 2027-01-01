/* Tự đặt khoang Sửa chữa chung (Anh Phong yêu cầu 01/01/2027). Nguồn: "Hệ số thời gian thực tại khoang EM-GR.xlsx". Đổi quy định thì chỉ sửa bảng QD. */
const XepKhoang = (() => {
  const P = 60000, H = 60 * P;
  const QD = {
    donGia: 416000, donGiaLexus: 600000,              // đơn giá giờ công
    nhom: { EM: { heSo: .5, so: [2, 3, 4, 5] }, GR: { heSo: .8, so: [6, 7, 8, 9, 10, 11] } }, // số đầu tên khoang; khoang còn lại = dự phòng
    /* sản phẩm làm kèm lần bảo dưỡng thì xe vẫn vào khoang EM; mã khác ngoài gói BD và CBD là việc GR (kể cả VSHN, VSDPF, ACQ) */
    kem: ['CBD', 'VSKP', 'SDC-DUNGDICH', 'VSDC-CAP', 'NRK', 'VSLT', 'VSLS', 'VSBD', 'BS1(GJ)', 'BS16(GJ)', 'BS7(GJ)'],
    grNhe: 180,                                       // GR nhẹ: tới 180 phút trong khoang, trên đó là GR nặng
    ca: [7.5, 17], cuoi: 20,                          // giờ xếp xe; riêng ngày giao xe được xếp tới Dự kiến g/x, không quá 20 giờ
    chuanBi: 10, treThem: 30                          // xếp sớm nhất sau 10 phút; xe đang làm quá giờ thì tính còn 30 phút
  };
  const UT = ['', 'Xe có hẹn', 'Xe sửa chữa lại', 'Bảo dưỡng 1.000 km', 'Bảo dưỡng cấp nhỏ', 'Khách chờ tại công ty', 'Bảo dưỡng thông thường (PM)', 'GR nhẹ', 'GR nặng'];
  const ma = s => String(s || '').toUpperCase().replace(/\s+/g, '');
  /* cấp bảo dưỡng của 1 dòng công việc: 0 = 1.000 km, 1 = nhỏ, 2 trở lên = PM, null = không phải bảo dưỡng. KHÔNG nhận theo 2 chữ "BD" vì BDP, BDBS… là thay bóng đèn, bạc đạn */
  function capBD(j, capCua) { const m = ma(j.code), k = /^BD(\d+)K\.?$/.exec(m); if (k) return +k[1] === 1 ? 0 : +k[1] % 10 ? 1 : 2; if (m === 'BDN') return 1; return m ? null : capCua(j.name); }
  /* jobs = [{code, name, price}]; o = {lexus, hen, lai: sửa chữa lại, cho: khách chờ, capCua}. Trả {n: nhóm khoang, phut, r: thứ tự ưu tiên, tien} */
  function tinh(jobs, o) {
    const J = jobs.filter(j => j.code || String(j.name || '').trim()), cap = J.map(j => capBD(j, o.capCua)), co = cap.some(c => c !== null), vo = J.some(j => ma(j.code) === 'CBD');
    const n = J.length && (co || vo) && J.every((j, i) => cap[i] !== null || QD.kem.includes(ma(j.code))) ? 'EM' : 'GR', q = QD.nhom[n];
    const tien = J.reduce((a, j) => a + (+j.price || 0), 0), donGia = o.lexus ? QD.donGiaLexus : QD.donGia, phut = Math.ceil(Math.round(tien * q.heSo / donGia * 60 * 100) / 100 / 5) * 5, c = Math.max(...cap.map(x => x === null ? -1 : x));
    const r = o.hen ? 1 : o.lai ? 2 : n === 'EM' && c === 0 ? 3 : n === 'EM' && c === 1 ? 4 : o.cho ? 5 : n === 'EM' ? 6 : phut <= QD.grNhe ? 7 : 8;
    return { n, phut, r, tien, donGia, heSo: q.heSo };
  }
  const so = k => parseInt(k, 10) || 0, thuoc = (k, n) => n === 'DP' ? !thuoc(k, 'EM') && !thuoc(k, 'GR') : QD.nhom[n].so.includes(so(k));
  const nua = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }, mai = d => { const x = new Date(d); x.setDate(x.getDate() + 1); return x.getTime(); };
  /* bắt đầu lúc a, làm phut phút thì xong lúc nào. null = phải dời a sang hôm sau. Việc dài hơn 1 ca thì làm tiếp ca sau */
  function xongLuc(a, phut, gx) {
    const moi = QD.ca[1] - QD.ca[0]; let d = nua(a), con = phut * P;
    const het = x => { const k = x + QD.ca[1] * H; return gx < mai(x) ? Math.max(k, Math.min(gx, x + QD.cuoi * H)) : k; };
    if (a < d + QD.ca[0] * H || a >= het(d)) return null;
    if (con <= het(d) - a) return a + con;
    if (con <= moi * H) return null;
    for (let i = 0; i < 60; i++) { const r = het(d) - a; if (con <= r) return a + con; con -= r; d = mai(d); a = d + QD.ca[0] * H; }
    return null;
  }
  const bd = x => x.bdtt || x.bd;
  /* khoảng giờ khoang đang bị giữ; xe dừng trong khoang chưa biết khi nào xong nên coi như giữ luôn */
  const giu = (x, nay) => [bd(x), x.tt === 'dung' ? Infinity : x.tt === 'dangsua' ? (x.kt > nay ? x.kt : nay + QD.treThem * P) : x.kt];
  const ban = (T, k, nay) => Object.values(T).filter(x => x.k === k && x.tt !== 'xong' && x.bd && x.kt).map(x => giu(x, nay));
  /* giờ trống sớm nhất của 1 khoang, từ lúc tu */
  function trong(T, k, phut, tu, gx, nay) {
    const B = ban(T, k, nay); let a = Math.ceil(tu / (5 * P)) * 5 * P;
    for (let i = 0; i < 2000; i++) {
      const z = xongLuc(a, phut, gx);
      if (z === null) { const d = nua(a), s = d + QD.ca[0] * H; a = a < s ? s : mai(d) + QD.ca[0] * H; if (a - tu > 60 * 24 * H) return null; continue; }
      const v = B.filter(b => a < b[1] && z > b[0]); if (!v.length) return { k, bd: a, kt: z };
      const m = Math.max(...v.map(b => b[1])); if (m === Infinity) return null; a = Math.ceil(m / (5 * P)) * 5 * P;
    }
    return null;
  }
  const som = a => a.filter(Boolean).sort((x, y) => x.bd - y.bd || x.kt - y.kt)[0] || null; // cùng giờ thì giữ thứ tự khoang
  /* được dời: chip do hệ thống tự đặt, chưa Bắt đầu, chưa tới giờ, thứ tự ưu tiên đứng sau, Điều phối chưa đánh dấu * */
  const doiDuoc = (x, c, nay) => x.tx && x.tx.r > c.r && !x.bdtt && ['hen', 'kehoach'].includes(x.tt) && x.bd > nay && x.gx && !x.ut && (!c.ban || x.ban === c.ban);
  /* T = các chip đang mở {id: chip}; c = {id, n, phut, r, gx, ban: chỉ dời xe của bàn này, bỏ trống = mọi bàn}; K = [tên khoang].
     Trả {k, bd, kt, dp: khoang dự phòng, doi: [{id, bs, k, bd, kt}]} hoặc {som: giờ sớm nhất nếu không kịp g/x} */
  function xep(T, c, K, nay) {
    T = { ...T }; delete T[c.id]; const tu = nay + QD.chuanBi * P, g = K.filter(k => thuoc(k, c.n));
    const tim = (B, x, ks, t) => som(ks.map(k => trong(B, k, x.phut, t, x.gx, nay))), kip = s => s && s.kt <= c.gx ? s : null;
    const s1 = tim(T, c, g, tu), ung = [];
    /* xe ưu tiên cao hơn: thử lấy chỗ của xe ưu tiên thấp hơn, chỉ khi mọi xe bị dời vẫn kịp Dự kiến g/x của xe đó */
    const nhe = Object.fromEntries(Object.entries(T).filter(([, x]) => !doiDuoc(x, c, nay)));
    for (const k of g) { const s = kip(trong(nhe, k, c.phut, tu, c.gx, nay)); if (s && (!kip(s1) || s.bd < s1.bd)) ung.push(s); }
    for (const s of ung.sort((a, b) => a.bd - b.bd)) {
      const B = { ...T, [c.id]: { ...s, tt: 'hen' } }, dung = Object.entries(T).filter(([, x]) => doiDuoc(x, c, nay) && x.k === s.k && x.bd < s.kt && x.kt > s.bd).sort((a, b) => a[1].tx.r - b[1].tx.r || a[1].bd - b[1].bd);
      dung.forEach(([id]) => delete B[id]); const doi = [];
      for (const [id, x] of dung) {
        const phut = Math.round((x.kt - x.bd) / P), m = nua(x.bd) === nua(x.kt - 1) ? tim(B, { phut, gx: x.gx }, K.filter(k => thuoc(k, x.tx.n)), x.bd) : null; if (!m || m.kt > x.gx || m.kt - m.bd !== x.kt - x.bd) { doi.length = 0; break; }
        B[id] = { ...x, ...m }; doi.push({ id, bs: x.bs, ban: x.ban, ...m });
      }
      if (doi.length === dung.length) return { ...s, doi };
    }
    if (kip(s1)) return { ...s1, doi: [] };
    const dp = kip(tim(T, c, K.filter(k => thuoc(k, 'DP')), tu)); if (dp) return { ...dp, dp: true, doi: [] };
    return { som: s1 };
  }
  /* chip khác đang chồng giờ với chip id (2 người đặt cùng lúc) */
  const chong = (T, id, nay) => { const c = T[id]; return !c || !c.k ? null : Object.entries(T).find(([i, x]) => { if (i === id || x.k !== c.k || x.tt === 'xong' || !x.bd) return false; const [a, z] = giu(x, nay); return c.bd < z && c.kt > a; }) || null; };
  return { QD, UT, tinh, xep, chong };
})();
if (typeof module !== 'undefined') module.exports = XepKhoang;

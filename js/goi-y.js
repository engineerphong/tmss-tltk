/* Gợi ý báo giá theo Km / thời gian (Anh Phong yêu cầu 29/12/2026).
   Cấp bảo dưỡng: "Tiêu chuẩn bảo dưỡng định kỳ.pdf". Sản phẩm chuỗi giá trị: bảng QD_SP bên dưới; đổi quy định thì chỉ sửa bảng này. */
const GoiY = (() => {
  const bo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ');
  /* cấp 0 = 1.000 km, 1 = nhỏ, 2 = trung bình, 3 = trung bình lớn, 4 = lớn */
  const CAP = [['BD1K.', 'Bảo dưỡng 1.000 km'], ['BD5K.', 'Bảo dưỡng cấp nhỏ'], ['BD10K.', 'Bảo dưỡng cấp trung bình'], ['BD20K.', 'Bảo dưỡng cấp trung bình lớn'], ['BD40K.', 'Bảo dưỡng cấp lớn']];
  const THANG = [0, 6, 12, 24, 48]; // chu kỳ theo tháng của từng cấp
  /* km = chu kỳ km, dau = mốc km lần đầu, thang = chu kỳ tháng, thangDau = lần đầu theo tháng (tính từ Ngày g/x mới); nd / pt = cách nhận ra lần đã làm trong lịch sử */
  const QD_SP = [
    { ma: 'CBD', ten: 'Đảo vỏ + cân bằng động 2 bánh xe trước', km: 10000, nd: /dao (vo|lop)|can mam|can bang dong|bam chi/ },
    { ma: 'VSKP', ten: 'Vệ sinh kim phun bằng hóa chất Toyota', km: 10000, nd: /(ve sinh|hoa chat)[^,]*kim phun|suc kim phun|lam sach kim phun/, pt: /^08813(80019|80020|80100)$/ },
    { ma: 'SDC-DUNGDICH', ten: 'Dung dịch súc động cơ', km: 10000, nd: /suc (rua )?dong co/, pt: /^(08814(80061|80090)|VTVSNDC)$/ },
    { ma: 'VSDC-CAP', ten: 'Súc rửa động cơ bằng máy súc rửa (công nghệ Nhật)', km: 20000, nd: /suc rua dong co[^,]*(may suc|nhat)/, pt: /^VTVSNDC$/, thay: 'SDC-DUNGDICH', boPT: ['0881480061', '0881480090'] },
    { ma: 'NRK', ten: 'Nước rửa kính', km: 10000, nd: /nuoc rua kinh/, tru: /(binh|bom|motor|voi|ong) [^,]*nuoc rua kinh/, pt: /^0880880101$/ },
    { ma: 'VSLT', ten: 'Vệ sinh dàn lạnh trước bằng hóa chất Toyota Air Care', km: 20000, dau: 30000, thang: 24, nd: /ve sinh [dg]i?an lanh(?! sau)/, pt: /^(0882180890|AIRCARE)$/ },
    { ma: 'VSLS', ten: 'Vệ sinh dàn lạnh sau bằng hóa chất Toyota Air Care', km: 20000, dau: 30000, thang: 24, nd: /ve sinh [dg]i?an lanh sau/, canGoi: true },
    { ma: 'VSBD', ten: 'Vệ sinh buồng đốt động cơ', km: 20000, nd: /ve sinh buong dot/, pt: /^VTVSBD\d?$/ },
    { ma: 'ACQ', ten: 'Thay bình ắc quy', km: 50000, thang: 24, nd: /thay[^,]*(binh dien|binh ac|ac[ -]?quy)/, pt: /^(GSMF|GSDIN|GSNS|DKDIN|SBDIN|NS\d)/ },
    { pt1: '0882380050', ten: 'Dầu phanh', km: 40000, thang: 48, nd: /thay[^,]*dau (phanh|thang)/, pt: /^0882380050$/ },
    { pt1: '0888980400', ten: 'Nước làm mát', km: 160000, thang: 192, nd: /thay (ket nuoc[^,]*)?nuoc (lam )?mat/, pt: /^08889(80400|80080)$/, ghiChu: 'Kiểm số lượng theo xe' },
    { ma: 'VSHN', ten: 'Vệ sinh họng nạp nâng cao hiệu suất động cơ (công nghệ bắn trấu bằng máy)', km: 50000, dau: 150000, thang: 60, thangDau: 60, nd: /ban trau|vshn/, pt: /^TRAU$/ },
    { ma: 'VSDPF', ten: 'Làm sạch bộ lọc khí thải DPF/Catalytic', km: 50000, dau: 150000, thang: 60, thangDau: 60, nd: /dpf|catalytic/, pt: /^DDVSDPF$/ },
    { ma: 'BS1(GJ)', ten: 'TBS1: Vệ sinh động cơ bằng máy hơi nước nóng, bảo dưỡng chi tiết nhựa khoang động cơ', km: 10000, nd: /ve sinh dong co bang may hoi nuoc|\bt?bs ?1(?![\d-])/ },
    { ma: 'BS16(GJ)', ten: 'TBS16: Khử mùi khoang hành khách', km: 10000, nd: /khu mui|\bt?bs ?16\b/ },
    { ma: 'BS7(GJ)', ten: 'TBS7: Hút bụi nội thất (sàn, cửa, tappie, cốp) + Vệ sinh tấm lót chân bằng nhựa', km: 5000, nd: /hut bui|\bt?bs ?7\b/ },
  ];
  /* cấp bảo dưỡng ghi trong nội dung lệnh; null = không phải lần bảo dưỡng */
  function capCua(nd) {
    let c = null; const them = x => { if (c === null || x > c) c = x; };
    for (const s of bo(nd).split(/[,;\n]/)) {
      if (/(khong|ko|k) (co )?(bao duong|bd)\b/.test(s) || /bao gia bao duong|bao duong (cac|chi tiet)|muc bao duong/.test(s)) continue;
      if (/trung binh lon|bd ?20k/.test(s)) them(3);
      else if (/bao duong [^,]*trung binh|cap trung binh|bd ?10k|bd ?50k/.test(s)) them(2);
      else if (/bao duong (cap )?lon|cap lon|bd ?40k/.test(s)) them(4);
      else if (/bao duong (cap )?nho|cap nho|bd ?5k/.test(s)) them(1);
      else if (/bao duong/.test(s)) { const m = /\b(\d{1,3})(?:[. ]?000|k)/.exec(s); if (m && +m[1] === 1) them(0); else if (m && m[1] % 5 === 0 && +m[1]) them(capMoc(m[1] / 5)); else if (/(khong|ko) thay vat tu/.test(s)) them(1); }
    }
    return c;
  }
  const thangGiua = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m; };
  const capMoc = n => n % 8 === 0 ? 4 : n % 4 === 0 ? 3 : n % 2 === 0 ? 2 : 1;
  const gan = (x, b) => Math.floor(x / b + .5); // chia khoảng: mốc gần nhất, đúng giữa thì lên mốc trên
  const so = n => Math.round(n).toLocaleString('vi-VN');

  /* o = {km, nay: Date, ls: [{d: Date, km, nd, pt: [mã]}], lexus, giaoXe: Date | null, coGoi: mã => có gói cho model không} */
  function tinh(o) {
    const { km, nay } = o, B = o.lexus ? 10000 : 5000;
    const ls = o.ls.filter(r => r.d && !isNaN(r.d) && r.d <= nay).map(r => ({ ...r, km: +r.km > 0 ? Math.min(+r.km, km) : null, cap: capCua(r.nd), t: bo(r.nd) })).sort((a, b) => b.d - a.d);
    const kms = ls.filter(r => r.km !== null), dauTien = kms.length ? Math.min(...kms.map(r => r.km)) : null, lonNhat = Math.max(0, ...o.ls.map(r => +r.km || 0));
    const kq = { B, R: gan(km, B), bd: null, sp: [], cu: ls[0] || null, dauTien, kmLui: lonNhat > km ? lonNhat : 0 };

    /* ----- cấp bảo dưỡng ----- */
    const da = ls.filter(r => r.cap !== null && r.km !== null).map(r => { let n = gan(r.km, B); if (r.cap && (n < 1 || capMoc(n) < r.cap) && capMoc(n + 1) === r.cap) n++; return { ...r, n }; });
    const cuoi = da[0] || null, R = kq.R; kq.cuoi = cuoi;
    const kmTu = cuoi ? km - cuoi.km : km, thTu = cuoi ? thangGiua(cuoi.d, nay) : null;
    const denKm = cuoi ? gan(kmTu, B) >= 1 : R >= 1, denTh = thTu !== null && thTu >= 6;
    const roi = M => da.some(r => r.cap >= capMoc(M) && r.n >= M);
    if (!cuoi && R < 1) { if (km < 2500) kq.bd = { cap: 0, ly: 'Xe mới, chưa có lần bảo dưỡng 1.000 km', sau: 1 }; }
    else if (denKm || denTh) {
      /* mốc bị bỏ nằm trước lần đầu có dữ liệu thì chưa chắc khách chưa làm: xe đã có lần bảo dưỡng trong dữ liệu thì chỉ nhắc hỏi khách (kq.nghi), không tự lên cấp */
      const mo = n => n < R && (dauTien === null || dauTien > n * B + B / 2);
      let M = 0, N = 0; for (let n = R; n >= 1 && n > R - 8; n--) if (!roi(n)) { if (cuoi && mo(n)) { if (!N || capMoc(n) > capMoc(N)) N = n; } else if (!M || capMoc(n) > capMoc(M)) M = n; }
      let b;
      if (M) b = { cap: capMoc(M), moc: M, sau: R + 1, ly: M < R ? `Chưa làm ${CAP[capMoc(M)][1].slice(10)} ở mốc ${so(M * B)} km` : `Tới mốc ${so(M * B)} km` };
      else { const n = Math.max(R, cuoi.n + 1); b = { cap: capMoc(n), moc: n, sau: n + 1, ly: denKm ? `Đã chạy ${so(kmTu)} km từ lần bảo dưỡng trước` : `Đã ${thTu} tháng từ lần bảo dưỡng trước` }; }
      for (let g = 4; g > Math.max(1, b.cap); g--) { const r = da.find(x => x.cap >= g); if (r && thangGiua(r.d, nay) >= THANG[g]) { Object.assign(b, { cap: g, ly: `Đã ${thangGiua(r.d, nay)} tháng từ lần ${CAP[r.cap][1].slice(10)} trước` }); break; } }
      if (M && mo(M) && b.moc === M && b.cap === capMoc(M)) b.hoi = true;
      if (N && capMoc(N) > b.cap) kq.nghi = { cap: capMoc(N), km: N * B };
      kq.bd = b;
    }
    kq.mocSau = kq.bd ? kq.bd.sau : (cuoi ? Math.max(R, cuoi.n) + 1 : R + 1);

    kq.capSau = capMoc(kq.mocSau);

    /* ----- sản phẩm chuỗi giá trị ----- */
    for (const q of QD_SP) {
      const lan = ls.find(r => (q.nd.test(r.t) && !(q.tru && q.tru.test(r.t))) || (q.pt && r.pt.some(c => q.pt.test(c)))), dau = q.dau || q.km;
      if (q.canGoi && !lan && !o.coGoi(q.ma)) continue; // xe không có dàn lạnh sau
      let den = false, ly = '', hoi = false;
      if (lan) {
        const k = lan.km === null ? 0 : km - lan.km, th = thangGiua(lan.d, nay);
        if (gan(k, 5000) * 5000 >= q.km) { den = true; ly = `Lần trước ${so(lan.km)} km, đã chạy ${so(k)} km`; }
        else if (q.thang && th >= q.thang) { den = true; ly = `Lần trước cách đây ${th} tháng`; }
      } else {
        const tuoi = o.giaoXe ? thangGiua(o.giaoXe, nay) : null, thD = q.thangDau || q.thang;
        if (gan(km, 5000) * 5000 >= dau) { den = true; ly = `Quá mốc ${so(dau)} km, chưa thấy làm trong lịch sử`; }
        else if (thD && tuoi !== null && tuoi >= thD) { den = true; ly = `Xe đã ${tuoi} tháng, chưa thấy làm trong lịch sử`; }
        if (den) hoi = !(dauTien !== null && (dauTien < dau || km - dauTien >= q.km));
      }
      if (den) kq.sp.push({ q, ly, hoi, chon: !(hoi && q.thang) }); // chu kỳ từ 2 năm mà dữ liệu chưa đủ dài: không tự tick, hỏi khách
    }
    for (const s of kq.sp) if (s.q.thay) for (const x of kq.sp) if (x.q.ma === s.q.thay) Object.assign(x, { chon: false, bi: s.q.ma }); // trùng tính chất: làm gói này thì không làm gói kia
    return kq;
  }
  return { tinh, capCua, CAP, QD_SP, so };
})();
if (typeof module !== 'undefined') module.exports = GoiY;

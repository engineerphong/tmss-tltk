/* Dữ liệu mẫu cho chế độ chạy thử. Tên, số điện thoại, giá đều là GIẢ ĐỊNH. */
window.MAU = () => {
  const n = Date.now(), p = 60000, d = new Date(), g = (h, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
  const nk = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const ban = ['Hồng', 'Tài', 'Phúc', '88', 'Thanh', 'Việt (6)', 'Đông', 'Tấn', 'Việt (9)', 'Chờ_Bảo hiểm', 'Bảo_Hành'];
  const danhba = { m: { ten: 'Quản trị', vaitro: 'master' }, lt1: { ten: 'Lễ tân 1', vaitro: 'letan', email: 'lt1' }, lt2: { ten: 'Lễ tân 2', vaitro: 'letan', email: 'lt2' }, dp1: { ten: 'Điều phối 1', vaitro: 'dieuphoi', email: 'dp1' }, hl1: { ten: 'Hotline', vaitro: 'hotline', email: 'hl1' }, ktv: { ten: 'Kỹ thuật viên', vaitro: 'ktv', email: 'ktv' }, pt1: { ten: 'Phụ tùng 1', vaitro: 'phutung', email: 'pt1' } };
  const hoso = {};
  ban.slice(0, 9).forEach((t, i) => danhba['cv' + (i + 1)] = { ten: t, vaitro: 'cvdv', email: 'cv' + (i + 1), ban: i + 1 });
  for (const u in danhba) hoso[u] = { ten: danhba[u].ten, sdt: '09000000' + String(danhba[u].ban || 0).padStart(2, '0') };
  const x = (bs, kh, cv, so, phut, o = {}) => ({ bs, kh, sdt: '0900000000', cv, so, tt: 'cho', vao: n - phut * p, ngay: nk, ...o });
  const xe = {
    a1: x('51A00001', 'Cty Mẫu Một', 'BD', 'BD001', 4), a2: x('51K00002', 'Nguyễn Văn Mẫu', 'SCC', 'SCC001', 22), a3: x('51H00003', 'Trần Thị Mẫu', 'BD', 'BD002', 8, { ban: 1 }),
    a4: x('51L00004', 'Lê Mẫu', 'LD', 'LĐ001', 12, { ban: 1, tt: 'dangtiep', tiepluc: n - 5 * p, hen: true }), a5: x('51G00005', 'Phạm Mẫu', 'K', 'K001', 31, { ban: 2 }),
    h1: x('51F00006', 'Hoàng Mẫu', 'BD', '', 0, { tt: 'hen', hen: true, giohen: g(9, 30), vao: null, ban: 3, sh: 'H08060-MAU-1', td: true }), h2: x('51M00007', 'Đỗ Mẫu', 'SCC', '', 0, { tt: 'hen', hen: true, giohen: g(16), vao: null, sh: 'H08060-MAU-2', td: true })
  };
  const k = (bs, cv, tt, o = {}) => ({ bs, cv, so: cv + '0', cvdv: 'Hồng', ban: 1, tt, mo: 1, toi: g(7, 30), gx: g(17), ...o });
  const tiendo = {
    t1: k('51B10001', 'BD', 'kehoach', { kc: true, ut: true, k: '2.EM2', bd: n + 40 * p, kt: n + 100 * p, hen: true, ro: 'S08060-MAU-1' }), t2: k('51B10002', 'SCC', 'dangsua', { k: '6.GJ6', bd: n - 90 * p, kt: n + 60 * p, bdtt: n - 90 * p }),
    t3: k('51B10003', 'SCC', 'dangsua', { ban: 2, cvdv: 'Tài', k: '7.GJ7', bd: n - 180 * p, kt: n - 30 * p, bdtt: n - 180 * p, gx: n - 10 * p }), t4: k('51B10004', 'LD', 'dung', { k: '8.GJ8', bd: n - 60 * p, kt: n + 60 * p, bdtt: n - 60 * p, lydo: 'Chờ phụ tùng' }),
    t5: k('51B10005', 'BD', 'cho', { hen: true, dai: 60 }), t6: k('51B10006', 'SCC', 'cho', { kc: true, dai: 120 }), t7: k('51B10007', 'SCC', 'dungngoai', { lydo: 'Chờ ý kiến khách hàng', dai: 90 })
  };
  tiendo.h1 = { bs: '51F00006', cv: 'BD', hen: true, sh: 'H08060-MAU-1', tt: 'hen', mo: 1, toi: g(9, 30), cvdv: 'Phúc', ban: 3, k: '3.EM3', bd: g(10), kt: g(11), dai: 60 };
  tiendo.h2 = { bs: '51M00007', cv: 'SCC', hen: true, sh: 'H08060-MAU-2', tt: 'hen', mo: 1, toi: g(16), cvdv: '', dai: 60 };
  const ds = (bs, tt, cd, o = {}) => k(bs, 'DS', tt, { ro: 'S08060-' + bs.slice(-3), cd, ...o }), c = (to, ktv, a, z, o = {}) => ({ to, ktv: [ktv], bd: a, kt: z, ...o });
  const H = 60 * p, r = Math.floor(n / (15 * p)) * 15 * p;
  Object.assign(tiendo, {
    d1: ds('51D30001', 'dangsua', { dong: c('Tổ Body1', 'KTV Mẫu A', r - 4 * H, r - 2 * H, { bdtt: r - 4 * H, kttt: r - 2 * H }), nen: c('Sơn nhanh (NỀN)', 'KTV Mẫu B', r - 1 * H, r + 2 * H, { bdtt: r - 0.5 * H }), son: c('Sơn nhanh', 'KTV Mẫu C', r + 3 * H, r + 5 * H) }, { gx: r + 26 * H }),
    d2: ds('51D30002', 'dangsua', { dong: c('Tổ Body2', 'KTV Mẫu A', r - 3 * H, r - 1 * H, { bdtt: r - 3 * H }) }, { gx: r + 4 * H, ut: true }),
    d3: ds('51D30003', 'kehoach', { lap: c('Tổ lắp ráp 1', 'KTV Mẫu A', r + H, r + 3 * H) }, { gx: r + 2 * H }),
    d4: ds('51D30004', 'dung', { pat: c('Nhóm đánh bóng', 'KTV Mẫu D', r - 2 * H, r + H, { bdtt: r - 2 * H, tt: 'dung', lydo: 'Chờ phụ tùng' }) }, { gx: r - H }),
    d5: ds('51D30005', 'dungngoai', { son: { bdtt: r - 3 * H, tt: 'dung', lydo: 'Chờ ý kiến khách hàng' } }, { gx: r + 30 * H }),
    d6: ds('51D30006', 'cho', null, { gx: r + 28 * H, kc: true })
  });
  const khoang = ['1.GJ1', '2.EM2', '3.EM3', '4.EM4', '5.EM5', '6.GJ6', '7.GJ7', '8.GJ8', '9.GJ9', '10.GJ10', '11.GJ11', 'DP1', 'DP2', 'DP3', 'DP4'].map((ma, i) => ({ ma, ktv: 'KTV ' + (i + 1) }));
  const M = 'MAU100L-XYZ', J = { BD5K: ['Bảo dưỡng cấp nhỏ (mẫu)', 200000, .5, [['MAU-DAU', 4], ['MAU-LOC', 1]], .08], BD20K: ['Bảo dưỡng cấp trung bình (mẫu)', 600000, 1.5, [['MAU-DAU', 4], ['MAU-LOC', 1], ['MAU-GIO', 1]], .08] };
  const gia = { meta: { models: 1, pairs: 2, parts: 3, updated: 'dữ liệu mẫu', labor: 400000 }, M: [[M, 'XE MẪU']], J: { [M]: J }, N: { BD5K: J.BD5K[0], BD20K: J.BD20K[0] }, P: { 'MAU-DAU': ['MAU-DAU', 'Dầu máy (mẫu)', 100000, .08], 'MAU-LOC': ['MAU-LOC', 'Lọc dầu (mẫu)', 150000, .08], 'MAU-GIO': ['MAU-GIO', 'Lọc gió (mẫu)', 300000, .08] }, A: {}, pn: {}, kh: { ro: 2, ptro: 1 } };
  gia.pn = { 'MAU-DAU': 'Dầu máy (mẫu)' };
  const kh = { '51H00003': JSON.stringify({ c: [['Trần Thị Mẫu', '1 Đường Mẫu', 'Phường Mẫu', 'TP.HCM', 'Trần Thị Mẫu', '0900000000']], v: ['Hồng', 'Tài'], r: [['S-MAU-2', '51H-000.03', 0, '02/10/2026 08:10', '02/10/2026 10:30', M, 'MAUVIN00000000003', 20150, 'Bảo dưỡng 20.000 km (mẫu)', 0, 1450000], ['S-MAU-1', '51H-000.03', 1, '05/04/2026 09:00', '05/04/2026 10:00', M, 'MAUVIN00000000003', 10020, 'Bảo dưỡng 10.000 km (mẫu)', 0, 800000]], pt: { 'S-MAU-2': [['MAU-DAU', 4]] } }) };
  return { TLTK: { danhba, hoso, xe, tiendo, kh, bien: '51H00003,51H00013,51K00003,60A00003', vin: { MAUVIN00000000003: '51H00003' }, gia: { ver: 1, tho: gia, bp: { ds: ['Sơn cản trước', 'Sơn cản trước phải', 'Sơn ca pô', 'Sơn vè trước phải', 'Sơn ốp gương phải', 'Sơn cửa trước phải', 'Sơn cản sau', 'Sơn cốp sau', 'Sơn cửa sau trái', 'Sơn ốp gương trái'].map(ten => ({ ten, gia: /gương/.test(ten) ? 100000 : 1000000 })) } }, caidat: { ds: { ktv: ['KTV Mẫu A', 'KTV Mẫu B', 'KTV Mẫu C', 'KTV Mẫu D'] }, cholau: 15, giulog: 90, ban, khoang }, dem: { [nk]: { BD: 2, SCC: 1, LD: 1, K: 1 } } } };
};

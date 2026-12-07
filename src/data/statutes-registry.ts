export type StatuteStatus = 'ACTIVE' | 'SUPERSEDED' | 'EXPIRING_SOON';

export type StatuteDomain =
  | 'ACCOUNTING'
  | 'VAT'
  | 'CIT'
  | 'PIT'
  | 'EINVOICE'
  | 'TAX_ADMIN'
  | 'SOCIAL_INSURANCE'
  | 'ECOMMERCE'
  | 'FCT'
  | 'GMT'
  | 'LABOR'
  | 'EXCISE';

export interface StatuteEntry {
  id: string;
  code: string;
  titleVi: string;
  domain: StatuteDomain;
  effectiveDate: string;
  expiryDate?: string;
  status: StatuteStatus;
  replaces?: string[];
  supersededBy?: string[];
  summaryVi: string;
}

export const EDUCATIONAL_SIMULATION_DISCLAIMER_VI =
  'Lưu ý ranh giới chuyên môn: Công cụ và số liệu mô phỏng chỉ phục vụ mục đích đào tạo thực hành kế toán — không cấu thành tư vấn thuế, ý kiến pháp lý hay ý kiến kiểm toán độc lập. Doanh nghiệp cần đối chiếu hồ sơ thực tế cùng Kế toán trưởng hoặc chuyên gia tư vấn thuế đủ điều kiện.';

export const STATUTES_REGISTRY: Record<string, StatuteEntry> = {
  // ==================== ACCOUNTING ====================
  LAW_88_2015: {
    id: 'LAW_88_2015',
    code: 'Luật Kế toán số 88/2015/QH13',
    titleVi: 'Luật Kế toán 2015',
    domain: 'ACCOUNTING',
    effectiveDate: '2017-01-01',
    status: 'ACTIVE',
    summaryVi: 'Khung pháp lý nền tảng về chứng từ kế toán, tài khoản, sổ sách, BCTC và nguyên tắc bảo toàn lưu trữ.',
  },
  TT_200_2014: {
    id: 'TT_200_2014',
    code: 'Thông tư 200/2014/TT-BTC',
    titleVi: 'Chế độ kế toán doanh nghiệp (Lịch sử trước 01/01/2026)',
    domain: 'ACCOUNTING',
    effectiveDate: '2015-01-01',
    expiryDate: '2025-12-31',
    status: 'SUPERSEDED',
    supersededBy: ['TT_99_2025'],
    summaryVi: 'Chế độ kế toán doanh nghiệp lịch sử gồm 156 tài khoản cấp 1/2; đã được thay thế bởi Thông tư 99/2025/TT-BTC từ năm tài chính 2026.',
  },
  TT_99_2025: {
    id: 'TT_99_2025',
    code: 'Thông tư 99/2025/TT-BTC',
    titleVi: 'Chế độ kế toán doanh nghiệp (Hiệu lực 01/01/2026)',
    domain: 'ACCOUNTING',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    replaces: ['TT_200_2014'],
    summaryVi:
      'Thay thế TT 200/2014 cho năm tài chính từ 01/01/2026: 71 TK cấp 1 (bỏ 142/144/223; thêm 215, 2295, 2414, 332, 82112 và TK 1383 thuế TTĐB hàng nhập khẩu), bỏ trích trước sửa chữa lớn TSCĐ (Khoản 4 Điều 30), đổi tên TK 112 và B01-DN "Báo cáo tình hình tài chính".',
  },
  TT_133_2016: {
    id: 'TT_133_2016',
    code: 'Thông tư 133/2016/TT-BTC',
    titleVi: 'Chế độ kế toán doanh nghiệp nhỏ và vừa (SME)',
    domain: 'ACCOUNTING',
    effectiveDate: '2017-01-01',
    status: 'ACTIVE',
    summaryVi: 'Chế độ kế toán tinh giản 57 tài khoản cho DNNVV; nghiêm cấm sử dụng 13 tài khoản (621, 622, 623, 627, 641, 521, 413, 157, 212, 213, 113, 243, 347).',
  },
  TT_58_2026: {
    id: 'TT_58_2026',
    code: 'Thông tư 58/2026/TT-BTC',
    titleVi: 'Chế độ kế toán doanh nghiệp siêu nhỏ (Hiệu lực 01/07/2026)',
    domain: 'ACCOUNTING',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    replaces: ['TT_132_2018'],
    summaryVi:
      'Thay thế TT 132/2018: bãi bỏ hệ thống tài khoản Nợ/Có, ghi trực tiếp 11 mẫu sổ S1–S4d-DNSN, BCTC chỉ còn B01-DNSN và B02-DNSN (nhóm % doanh thu miễn BCTC), cho phép bố trí người thân làm kế toán.',
  },
  TT_101_2026: {
    id: 'TT_101_2026',
    code: 'Thông tư 101/2026/TT-BTC',
    titleVi: 'Chứng chỉ bồi dưỡng Kế toán trưởng (Hiệu lực 01/01/2027)',
    domain: 'ACCOUNTING',
    effectiveDate: '2027-01-01',
    status: 'ACTIVE',
    summaryVi: 'Quy định chương trình bồi dưỡng kế toán trưởng 152 giờ (cập nhật) / 180 giờ (đầy đủ) và chứng chỉ có thời hạn 5 năm.',
  },
  TT_118_2026: {
    id: 'TT_118_2026',
    code: 'Thông tư 118/2026/TT-BTC',
    titleVi: 'Áp dụng Chuẩn mực báo cáo tài chính quốc tế IFRS (Hiệu lực 01/01/2027)',
    domain: 'ACCOUNTING',
    effectiveDate: '2027-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Ban hành ngày 18/08/2026: hướng dẫn áp dụng nguyên mẫu IFRS theo cơ chế tự nguyện lựa chọn cho doanh nghiệp/tổ chức kinh tế là thành viên Trung tâm tài chính quốc tế tại Việt Nam (NQ 222/2025/QH15 & NĐ 324/2025/NĐ-CP); thông báo Bộ Tài chính trước 30 ngày, chuyển đổi lần đầu theo IFRS 1 và độc lập với nghĩa vụ thuế Việt Nam.',
  },
  TT_152_2025: {
    id: 'TT_152_2025',
    code: 'Thông tư 152/2025/TT-BTC',
    titleVi: 'Chế độ kế toán hộ kinh doanh, cá nhân kinh doanh (Thay TT 88/2021)',
    domain: 'ACCOUNTING',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    replaces: ['TT_88_2021'],
    summaryVi:
      'Thay thế TT 88/2021/TT-BTC từ 01/01/2026 đồng bộ ngưỡng 1 tỷ đồng/năm: nhóm <= 1 tỷ/năm lập Sổ doanh thu S1a-HKD & thông báo doanh thu Mẫu 01/TKN-CNKD; nhóm > 1 tỷ/năm nộp thuế theo lợi nhuận lập 4 sổ S2b-HKD, S2c-HKD, S2d-HKD, S2e-HKD.',
  },
  TT_30_2025: {
    id: 'TT_30_2025',
    code: 'Thông tư 30/2025/TT-BTC',
    titleVi: 'Sửa đổi bổ sung TT 45/2013/TT-BTC về khấu hao TSCĐ (VBHN 12/VBHN-BTC)',
    domain: 'ACCOUNTING',
    effectiveDate: '2025-07-15',
    status: 'ACTIVE',
    summaryVi:
      'Ban hành ngày 30/05/2025 (hợp nhất tại VBHN 12/VBHN-BTC): sửa đổi, bổ sung TT 45/2013/TT-BTC về TSCĐ hữu hình tạm thời chưa có công năng sử dụng; TT 45/2013 vẫn đang hiệu lực áp dụng trong năm 2026 trong khi chờ Thông tư thay thế.',
  },

  // ==================== VAT ====================
  TT_219_2013: {
    id: 'TT_219_2013',
    code: 'Thông tư 219/2013/TT-BTC',
    titleVi: 'Hướng dẫn Luật Thuế GTGT cũ (Ngưỡng 20 triệu lịch sử)',
    domain: 'VAT',
    effectiveDate: '2014-01-01',
    expiryDate: '2025-06-30',
    status: 'SUPERSEDED',
    supersededBy: ['TT_69_2025'],
    summaryVi: 'Văn bản GTGT lịch sử trước 01/07/2025 quy định ngưỡng thanh toán không dùng tiền mặt >= 20 triệu đồng.',
  },
  LAW_48_2024_VAT: {
    id: 'LAW_48_2024_VAT',
    code: 'Luật Thuế GTGT số 48/2024/QH15',
    titleVi: 'Luật Thuế Giá trị gia tăng 2024 (Hiệu lực 01/07/2025)',
    domain: 'VAT',
    effectiveDate: '2025-07-01',
    status: 'ACTIVE',
    summaryVi: 'Điểm b Khoản 2 Điều 14 hạ ngưỡng thanh toán không dùng tiền mặt xuống từ 5 triệu đồng trở lên để khấu trừ thuế GTGT đầu vào.',
  },
  ND_181_2025: {
    id: 'ND_181_2025',
    code: 'Nghị định 181/2025/NĐ-CP',
    titleVi: 'Hướng dẫn chi tiết Luật Thuế GTGT 48/2024/QH15',
    domain: 'VAT',
    effectiveDate: '2025-07-01',
    status: 'ACTIVE',
    summaryVi: 'Quy định chi tiết điều kiện thanh toán không dùng tiền mặt từ 5 triệu đồng trở lên (bao gồm mua nhiều lần trong cùng một ngày từ một nhà cung cấp).',
  },
  TT_69_2025: {
    id: 'TT_69_2025',
    code: 'Thông tư 69/2025/TT-BTC',
    titleVi: 'Hướng dẫn chi tiết Luật Thuế GTGT & Nghị định 181/2025/NĐ-CP',
    domain: 'VAT',
    effectiveDate: '2025-07-01',
    status: 'ACTIVE',
    replaces: ['TT_219_2013'],
    summaryVi: 'Thay thế TT 219/2013/TT-BTC từ 01/07/2025, thực thi ngưỡng thanh toán không dùng tiền mặt từ 5 triệu đồng.',
  },
  ND_174_2025: {
    id: 'ND_174_2025',
    code: 'Nghị định 174/2025/NĐ-CP',
    titleVi: 'Chính sách giảm 2% thuế suất GTGT (01/07/2025 – 31/12/2026)',
    domain: 'VAT',
    effectiveDate: '2025-07-01',
    expiryDate: '2026-12-31',
    status: 'EXPIRING_SOON',
    summaryVi: 'Giảm 2% thuế suất GTGT (10% -> 8%; hộ kinh doanh hàng hóa 1% -> 0,8%) đến hết 31/12/2026; quay về 10% từ 01/01/2027.',
  },

  // ==================== CIT & GMT ====================
  TT_78_2014: {
    id: 'TT_78_2014',
    code: 'Thông tư 78/2014/TT-BTC',
    titleVi: 'Hướng dẫn Luật Thuế TNDN cũ',
    domain: 'CIT',
    effectiveDate: '2014-08-02',
    expiryDate: '2026-03-11',
    status: 'SUPERSEDED',
    supersededBy: ['TT_20_2026'],
    summaryVi: 'Thông tư TNDN lịch sử; đã được thay thế bởi Thông tư 20/2026/TT-BTC áp dụng từ kỳ tính thuế 2025 trở đi.',
  },
  TT_96_2015: {
    id: 'TT_96_2015',
    code: 'Thông tư 96/2015/TT-BTC',
    titleVi: 'Sửa đổi bổ sung Thông tư 78/2014/TT-BTC về Thuế TNDN',
    domain: 'CIT',
    effectiveDate: '2015-08-06',
    expiryDate: '2026-03-11',
    status: 'SUPERSEDED',
    supersededBy: ['TT_20_2026'],
    summaryVi: 'Thông tư TNDN lịch sử (ngưỡng 20 triệu cũ, trần 36 tháng TK 242); đã được thay thế bởi Thông tư 20/2026/TT-BTC.',
  },
  LAW_67_2025_CIT: {
    id: 'LAW_67_2025_CIT',
    code: 'Luật Thuế TNDN số 67/2025/QH15',
    titleVi: 'Luật Thuế Thu nhập doanh nghiệp 2025 (Áp dụng kỳ 2025+)',
    domain: 'CIT',
    effectiveDate: '2025-10-01',
    status: 'ACTIVE',
    summaryVi: 'Thuế suất 15% (DT <= 3 tỷ), 17% (3–50 tỷ), 20% phổ thông; quỹ KH&CN tối đa 20%; ưu đãi khấu trừ bổ sung R&D lên tới 200%.',
  },
  ND_320_2025: {
    id: 'ND_320_2025',
    code: 'Nghị định 320/2025/NĐ-CP',
    titleVi: 'Hướng dẫn chi tiết Luật Thuế TNDN 67/2025/QH15',
    domain: 'CIT',
    effectiveDate: '2025-12-15',
    status: 'ACTIVE',
    summaryVi:
      'Hạ ngưỡng thanh toán không dùng tiền mặt xuống từ 5 triệu đồng để tính chi phí được trừ TNDN; quy định R&D khấu trừ tối đa 200% nhưng không được làm phát sinh lỗ.',
  },
  TT_20_2026: {
    id: 'TT_20_2026',
    code: 'Thông tư 20/2026/TT-BTC',
    titleVi: 'Hướng dẫn thi hành Luật Thuế TNDN & Nghị định 320/2025/NĐ-CP',
    domain: 'CIT',
    effectiveDate: '2026-03-12',
    status: 'ACTIVE',
    replaces: ['TT_78_2014', 'TT_96_2015'],
    summaryVi: 'Thay thế TT 78/2014 và TT 96/2015 cho kỳ tính thuế từ năm 2025 trở đi; chuẩn hóa hồ sơ chi phí được trừ, R&D và ngưỡng 5 triệu đồng.',
  },
  ND_236_2025: {
    id: 'ND_236_2025',
    code: 'Nghị định 236/2025/NĐ-CP',
    titleVi: 'Thuế tối thiểu toàn cầu 15% (Pillar Two — QDMTT/IIR)',
    domain: 'GMT',
    effectiveDate: '2025-10-15',
    status: 'ACTIVE',
    summaryVi: 'Hướng dẫn NQ 107/2023/QH15 về thuế tối thiểu toàn cầu 15% cho tập đoàn >= 750 triệu EUR, hạch toán bổ sung qua TK 82112 (TT 99/2025).',
  },
  ND_398_2026: {
    id: 'ND_398_2026',
    code: 'Nghị định 398/2026/NĐ-CP',
    titleVi: 'Giảm 30% thuế TNDN/TNCN cho DN & hộ KD doanh thu <= 10 tỷ (2026–2027)',
    domain: 'CIT',
    effectiveDate: '2026-10-29',
    expiryDate: '2027-12-31',
    status: 'ACTIVE',
    summaryVi:
      'Chi tiết NQ 43/2026/QH16: giảm 30% số thuế TNDN/TNCN phải nộp kỳ 2026–2027 cho đối tượng có doanh thu năm <= 10 tỷ đồng (TNDN tính trên số thuế sau khi trừ ưu đãi khác; không áp dụng cho DN hình thành từ chia/tách sau NQ 43/2026 mà tổng doanh thu năm các DN sau chia tách > 10 tỷ đồng).',
  },
  LAW_33_2026_TAX: {
    id: 'LAW_33_2026_TAX',
    code: 'Luật số 33/2026/QH16',
    titleVi: 'Luật sửa đổi Luật Thuế TNDN, Luật Thuế SDĐPNN & Luật Thuế TNCN (20/11/2026)',
    domain: 'CIT',
    effectiveDate: '2027-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Thông qua ngày 20/11/2026 (Kỳ họp thứ 2 QH khóa XVI), hiệu lực từ 01/01/2027: miễn thuế TNDN 03 năm kể từ ngày cấp GCN ĐKDN lần đầu cho DNNVV mới thành lập; nâng ngưỡng DN được chọn tính thuế TNDN theo tỷ lệ % doanh thu lên <= 10 tỷ đồng/năm; bổ sung chi phí được trừ hỗ trợ DNNVV chuỗi giá trị; miễn thuế TNDN/TNCN cung cấp suất ăn cho cơ sở giáo dục & y tế.',
  },

  // ==================== PIT & SOCIAL INSURANCE ====================
  LAW_109_2025_PIT: {
    id: 'LAW_109_2025_PIT',
    code: 'Luật Thuế TNCN số 109/2025/QH15',
    titleVi: 'Luật Thuế Thu nhập cá nhân 2025 (Biểu 5 bậc)',
    domain: 'PIT',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi: 'Áp dụng cho kỳ tính thuế 2026: rút gọn biểu lũy tiến từ 7 bậc xuống 5 bậc (5%, 10%, 20%, 30%, 35%) với mốc 10 / 30 / 60 / 100 triệu/tháng.',
  },
  NQ_110_2025: {
    id: 'NQ_110_2025',
    code: 'Nghị quyết 110/2025/UBTVQH15',
    titleVi: 'Điều chỉnh mức giảm trừ gia cảnh thuế TNCN từ kỳ 2026',
    domain: 'PIT',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    summaryVi: 'Mức giảm trừ gia cảnh 15,5 triệu đồng/tháng cho bản thân (186 triệu/năm) và 6,2 triệu đồng/tháng cho mỗi người phụ thuộc.',
  },
  ND_253_2026: {
    id: 'ND_253_2026',
    code: 'Nghị định 253/2026/NĐ-CP',
    titleVi: 'Hướng dẫn thi hành Luật Thuế TNCN 109/2025/QH15',
    domain: 'PIT',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi: 'Quy định chi tiết thi hành Luật Thuế TNCN 109/2025/QH15.',
  },
  TT_87_2026: {
    id: 'TT_87_2026',
    code: 'Thông tư 87/2026/TT-BTC',
    titleVi: 'Hướng dẫn thủ tục kê khai, khấu trừ thuế TNCN',
    domain: 'PIT',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi: 'Thay thế TT 111/2013/TT-BTC về hồ sơ giảm trừ gia cảnh và kê khai thuế TNCN.',
  },
  LAW_41_2024_BHXH: {
    id: 'LAW_41_2024_BHXH',
    code: 'Luật Bảo hiểm xã hội số 41/2024/QH15',
    titleVi: 'Luật BHXH 2024 (Mức tham chiếu thay lương cơ sở)',
    domain: 'SOCIAL_INSURANCE',
    effectiveDate: '2025-07-01',
    status: 'ACTIVE',
    summaryVi: 'Thay thế khái niệm "mức lương cơ sở" bằng "mức tham chiếu"; trần đóng BHXH/BHYT bằng 20 lần mức tham chiếu.',
  },
  ND_161_2026: {
    id: 'ND_161_2026',
    code: 'Nghị định 161/2026/NĐ-CP',
    titleVi: 'Điều chỉnh mức lương cơ sở / mức tham chiếu từ 01/07/2026',
    domain: 'SOCIAL_INSURANCE',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi: 'Mức tham chiếu từ 01/07/2026 là 2.530.000 VNĐ/tháng (trước 01/07/2026 là 2.340.000 VNĐ/tháng), nâng trần đóng BHXH/BHYT lên 50.600.000 VNĐ/tháng.',
  },
  LAW_74_2025_EMPLOYMENT: {
    id: 'LAW_74_2025_EMPLOYMENT',
    code: 'Luật Việc làm số 74/2025/QH15',
    titleVi: 'Luật Việc làm 2025 (Đóng & trần hưởng BHTN 5× LTTV)',
    domain: 'SOCIAL_INSURANCE',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Điều 33 quy định mức đóng BHTN 1% NLĐ + 1% NSDLĐ (trần tiền lương đóng bằng 20× lương tối thiểu vùng); Điều 39 quy định mức hưởng trợ cấp thất nghiệp tối đa bằng 5× mức lương tối thiểu vùng (Vùng I từ 01/01/2027 = 28.500.000 VNĐ/tháng).',
  },

  // ==================== LABOR (REGIONAL MINIMUM WAGE) ====================
  ND_293_2025: {
    id: 'ND_293_2025',
    code: 'Nghị định 293/2025/NĐ-CP',
    titleVi: 'Mức lương tối thiểu vùng năm 2026 (01/01/2026 – 31/12/2026)',
    domain: 'LABOR',
    effectiveDate: '2026-01-01',
    expiryDate: '2026-12-31',
    status: 'EXPIRING_SOON',
    supersededBy: ['ND_399_2026'],
    summaryVi:
      'Ban hành ngày 10/11/2025: lương tối thiểu tháng năm 2026 gồm Vùng I 5.310.000đ, Vùng II 4.730.000đ, Vùng III 4.140.000đ, Vùng IV 3.700.000đ (trần BHTN Vùng I = 106.200.000 VNĐ/tháng).',
  },
  ND_399_2026: {
    id: 'ND_399_2026',
    code: 'Nghị định 399/2026/NĐ-CP',
    titleVi: 'Mức lương tối thiểu vùng từ 01/01/2027 (Thay NĐ 293/2025)',
    domain: 'LABOR',
    effectiveDate: '2027-01-01',
    status: 'ACTIVE',
    replaces: ['ND_293_2025'],
    summaryVi:
      'Ban hành ngày 02/11/2026, hiệu lực 01/01/2027: Vùng I 5.700.000đ (27.400đ/giờ), Vùng II 5.080.000đ (24.400đ/giờ), Vùng III 4.450.000đ (21.400đ/giờ), Vùng IV 4.040.000đ (19.400đ/giờ); trần BHTN Vùng I = 114.000.000 VNĐ/tháng.',
  },

  // ==================== EXCISE (SPECIAL CONSUMPTION TAX) ====================
  LAW_66_2025_SCT: {
    id: 'LAW_66_2025_SCT',
    code: 'Luật Thuế tiêu thụ đặc biệt số 66/2025/QH15',
    titleVi: 'Luật Thuế TTĐB 2025 (Điều hòa > 24k–90k BTU & nước giải khát có đường từ 2027)',
    domain: 'EXCISE',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Hiệu lực chung 01/01/2026: chỉ thu thuế TTĐB với điều hòa công suất trên 24.000 đến 90.000 BTU; riêng nước giải khát theo TCVN có hàm lượng đường > 5g/100ml bắt đầu chịu thuế suất 8% từ 01/01/2027.',
  },

  // ==================== E-INVOICE, TAX ADMIN, FCT, E-COMMERCE ====================
  LAW_108_2025_TAX_ADMIN: {
    id: 'LAW_108_2025_TAX_ADMIN',
    code: 'Luật Quản lý thuế số 108/2025/QH15',
    titleVi: 'Luật Quản lý thuế 2025 (Thay thế Luật 38/2019/QH14)',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    replaces: ['LAW_38_2019'],
    summaryVi: 'Thay thế Luật Quản lý thuế 38/2019/QH14; phân nhóm người nộp thuế theo mức độ rủi ro và hiện đại hóa quản lý giao dịch điện tử.',
  },
  ND_254_2026: {
    id: 'ND_254_2026',
    code: 'Nghị định 254/2026/NĐ-CP',
    titleVi: 'Hóa đơn điện tử, chứng từ điện tử (Thay NĐ 123/2020 & 70/2025)',
    domain: 'EINVOICE',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    replaces: ['ND_123_2020', 'ND_70_2025'],
    summaryVi: 'Quy định 3 nhóm hóa đơn điện tử (có mã CQT, không mã, khởi tạo từ máy tính tiền) và mở rộng trường hợp luân chuyển nội bộ không phải lập hóa đơn.',
  },
  TT_91_2026: {
    id: 'TT_91_2026',
    code: 'Thông tư 91/2026/TT-BTC',
    titleVi: 'Hướng dẫn thi hành hóa đơn, chứng từ điện tử',
    domain: 'EINVOICE',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    replaces: ['TT_32_2025', 'TT_78_2021'],
    summaryVi: 'Thay thế TT 32/2025/TT-BTC và TT 78/2021/TT-BTC từ 01/07/2026 về quy trình lập, truyền nhận và xử lý sai sót hóa đơn điện tử.',
  },
  TT_89_2026: {
    id: 'TT_89_2026',
    code: 'Thông tư 89/2026/TT-BTC',
    titleVi: 'Hướng dẫn quản lý thuế & thủ tục Thuế nhà thầu (Bãi bỏ TT 103/2014)',
    domain: 'FCT',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    replaces: ['TT_103_2014'],
    summaryVi: 'Khoản 3 Điều 99 bãi bỏ TT 103/2014/TT-BTC từ 01/07/2026; chuẩn hóa tờ khai 01/NTNN và quyết toán 02/NTNN kết hợp tỷ lệ thuế theo Luật GTGT/TNDN mới.',
  },
  ND_117_2025: {
    id: 'ND_117_2025',
    code: 'Nghị định 117/2025/NĐ-CP',
    titleVi: 'Quản lý thuế đối với hoạt động kinh doanh TMĐT của hộ/cá nhân',
    domain: 'ECOMMERCE',
    effectiveDate: '2025-07-01',
    status: 'ACTIVE',
    summaryVi: 'Sàn TMĐT có chức năng thanh toán khấu trừ, kê khai và nộp thay thuế GTGT/TNCN cho hộ, cá nhân kinh doanh.',
  },
  ND_68_2026: {
    id: 'ND_68_2026',
    code: 'Nghị định 68/2026/NĐ-CP',
    titleVi: 'Chính sách thuế đối với hộ kinh doanh, cá nhân kinh doanh',
    domain: 'ECOMMERCE',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi: 'Sửa đổi, đồng bộ quy định quản lý thuế hộ/cá nhân kinh doanh và giao dịch nền tảng số.',
  },
  ND_141_2026: {
    id: 'ND_141_2026',
    code: 'Nghị định 141/2026/NĐ-CP',
    titleVi: 'Nâng ngưỡng doanh thu hộ kinh doanh lên 1 tỷ đồng/năm',
    domain: 'ECOMMERCE',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    summaryVi: 'Sửa đổi NĐ 68/2026/NĐ-CP và NĐ 320/2025/NĐ-CP: nâng ngưỡng doanh thu hộ kinh doanh bắt buộc đăng ký MST và hóa đơn máy tính tiền lên 1 tỷ đồng/năm.',
  },
  ND_245_2026: {
    id: 'ND_245_2026',
    code: 'Nghị định 245/2026/NĐ-CP',
    titleVi: 'Gia hạn thời hạn nộp thuế GTGT, TNDN, TNCN và tiền thuê đất năm 2026',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-06-27',
    expiryDate: '2026-12-30',
    status: 'EXPIRING_SOON',
    summaryVi: 'Hiệu lực từ 27/06/2026 đến hết 30/12/2026; không kéo dài sang năm tài chính 2027.',
  },
  NQ_198_2025: {
    id: 'NQ_198_2025',
    code: 'Nghị quyết 198/2025/QH15',
    titleVi: 'Cơ chế đặc biệt phát triển kinh tế tư nhân (Bãi bỏ lệ phí môn bài từ 01/01/2026)',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Khoản 7 Điều 10 chính thức chấm dứt thu, nộp lệ phí môn bài trên toàn quốc kể từ ngày 01/01/2026 đối với toàn bộ doanh nghiệp, tổ chức và hộ/cá nhân kinh doanh.',
  },
  NQ_63_2026: {
    id: 'NQ_63_2026',
    code: 'Nghị quyết 63/2026/QH16',
    titleVi: 'Xử lý nợ lệ phí môn bài và tiền chậm nộp (21/11/2026 – 30/06/2028)',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-11-21',
    expiryDate: '2028-06-30',
    status: 'ACTIVE',
    summaryVi:
      'Tự động xóa nợ lệ phí môn bài & tiền chậm nộp (không cần NNT nộp hồ sơ) đối với NNT ngừng hoạt động chưa đóng MST (trạng thái 03) hoặc bỏ địa chỉ đăng ký (trạng thái 06) tính đến hết 23/10/2026.',
  },
  ND_252_2026: {
    id: 'ND_252_2026',
    code: 'Nghị định 252/2026/NĐ-CP',
    titleVi: 'Hướng dẫn thi hành Luật Quản lý thuế 108/2025/QH15',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-07-01',
    status: 'ACTIVE',
    summaryVi:
      'Ban hành ngày 30/06/2026: chuẩn hóa ngưỡng tạm hoãn xuất cảnh (DN nợ >= 500 triệu quá hạn > 120 ngày gồm cả chủ sở hữu hưởng lợi; HKD/cá nhân nợ >= 50 triệu quá hạn > 120 ngày), thời hạn đăng ký thuế 10 ngày làm việc & đối chiếu doanh thu TMĐT hàng tháng.',
  },
  ND_310_2025: {
    id: 'ND_310_2025',
    code: 'Nghị định 310/2025/NĐ-CP',
    titleVi: 'Sửa đổi NĐ 125/2020/NĐ-CP về xử phạt VPHC thuế, hóa đơn (Từ 16/01/2026)',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-01-16',
    status: 'ACTIVE',
    summaryVi:
      'Khai sai nhiều chỉ tiêu trong cùng một ngày chỉ bị xử phạt một lần ở khung phạt cao nhất (bỏ tình tiết tăng nặng nhiều lần cho nhóm thủ tục thuế), bổ sung trường hợp bất khả kháng và phân loại chi tiết vi phạm lập hóa đơn sai thời điểm.',
  },
  ND_291_2026: {
    id: 'ND_291_2026',
    code: 'Nghị định 291/2026/NĐ-CP',
    titleVi: 'Sửa đổi NĐ 125/2020/NĐ-CP — Bổ sung Điều 19a trao đổi thông tin thuế quốc tế',
    domain: 'TAX_ADMIN',
    effectiveDate: '2026-07-21',
    status: 'ACTIVE',
    summaryVi:
      'Hợp nhất tại VBHN 27/2026/VBHN-NĐ-BTC (27/08/2026): bổ sung Điều 19a chế tài xử phạt vi phạm nghĩa vụ cung cấp thông tin phục vụ trao đổi thông tin thuế quốc tế và đồng bộ nguyên tắc xử phạt.',
  },
  TT_154_2026: {
    id: 'TT_154_2026',
    code: 'Thông tư 154/2026/TT-BTC',
    titleVi: 'Sửa đổi TT 80/2019/TT-BTC về thuế, hải quan thương mại biên giới',
    domain: 'TAX_ADMIN',
    effectiveDate: '2027-01-01',
    status: 'ACTIVE',
    summaryVi:
      'Ban hành ngày 15/10/2026, hiệu lực 01/01/2027: quy định chặt chẽ hơn thủ tục hải quan, khai báo thuế hàng hóa cư dân biên giới vượt định mức và hóa đơn điện tử khi đưa vào lưu thông nội địa.',
  },
  TT_172_2026: {
    id: 'TT_172_2026',
    code: 'Thông tư 172/2026/TT-BTC',
    titleVi: 'Mã số đơn vị có quan hệ với ngân sách trên nền tảng số (Thay TT 185/2015)',
    domain: 'TAX_ADMIN',
    effectiveDate: '2027-02-01',
    status: 'ACTIVE',
    replaces: ['TT_185_2015'],
    summaryVi:
      'Ban hành ngày 30/11/2026, hiệu lực 01/02/2027: số hóa toàn diện quy trình đăng ký, cấp và sử dụng mã số đơn vị có quan hệ với ngân sách.',
  },
};

export function getStatute(id: keyof typeof STATUTES_REGISTRY | string): StatuteEntry | undefined {
  return STATUTES_REGISTRY[id];
}

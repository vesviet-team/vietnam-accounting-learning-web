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
  | 'GMT';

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
      'Thay thế TT 200/2014 cho năm tài chính từ 01/01/2026: 71 TK cấp 1 (bỏ 142/144/223; thêm 215, 2295, 2414, 332, 82112), đổi tên TK 112 và B01-DN "Báo cáo tình hình tài chính".',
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
    summaryVi: 'Chi tiết NQ 43/2026/QH16: giảm 30% số thuế TNDN/TNCN phải nộp kỳ 2026–2027 cho đối tượng có doanh thu năm <= 10 tỷ đồng.',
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
};

export function getStatute(id: keyof typeof STATUTES_REGISTRY | string): StatuteEntry | undefined {
  return STATUTES_REGISTRY[id];
}

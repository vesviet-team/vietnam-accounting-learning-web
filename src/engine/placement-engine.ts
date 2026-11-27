import { AccountingRegime } from '@/types/coa';

export type LearnerTrack = 'BEGINNER_30D' | 'MIGRATION_TT200_TO_TT99' | 'MICRO_TT58';

export interface LearnerTrackMeta {
  id: LearnerTrack;
  titleVi: string;
  subtitleVi: string;
  recommendedRegime: AccountingRegime;
  focusModules: number[];
}

export const LEARNER_TRACKS: Record<LearnerTrack, LearnerTrackMeta> = {
  BEGINNER_30D: {
    id: 'BEGINNER_30D',
    titleVi: 'Người mới 30 ngày',
    subtitleVi: 'Lộ trình tuần tự từ nguyên lý kế toán kép (Ngày 1) đến BCTC tổng hợp (Ngày 30).',
    recommendedRegime: 'CIRCULAR_99',
    focusModules: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  MIGRATION_TT200_TO_TT99: {
    id: 'MIGRATION_TT200_TO_TT99',
    titleVi: 'Chuyển đổi TT 200 → TT 99/2025',
    subtitleVi: 'Dành cho kế toán đã vững nền tảng: cập nhật TK 215, 2414, 332, 82112, thuế 2026 & BCTC.',
    recommendedRegime: 'CIRCULAR_99',
    focusModules: [7, 8, 9, 10],
  },
  MICRO_TT58: {
    id: 'MICRO_TT58',
    titleVi: 'DN Siêu nhỏ TT 58/2026',
    subtitleVi: 'Ghi chép đơn giản trên 11 mẫu sổ S1–S4d-DNSN, không hạch toán kép, B01/B02-DNSN.',
    recommendedRegime: 'CIRCULAR_58',
    focusModules: [3, 4, 8, 10],
  },
};

export interface PlacementQuestion {
  id: string;
  questionVi: string;
  topicVi: string;
  options: Array<{ id: string; textVi: string; isCorrect: boolean }>;
  explanationVi: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl-01',
    topicVi: 'Phương trình kế toán',
    questionVi: 'Phương trình kế toán cơ bản nào luôn phải cân bằng tại mọi thời điểm khóa sổ?',
    options: [
      { id: 'a', textVi: 'Tổng Tài sản = Nợ phải trả + Vốn chủ sở hữu', isCorrect: true },
      { id: 'b', textVi: 'Tổng Tài sản = Doanh thu − Chi phí', isCorrect: false },
      { id: 'c', textVi: 'Nợ phải trả = Vốn góp chủ sở hữu', isCorrect: false },
    ],
    explanationVi: 'Tài sản (Mã 270) luôn bằng Tổng Nguồn vốn = Nợ phải trả (Mã 300) + Vốn CSH (Mã 400).',
  },
  {
    id: 'pl-02',
    topicVi: 'Kết cấu tài khoản',
    questionVi: 'Trong Thông tư 99/2025 & 200/2014, tài khoản Hao mòn TSCĐ (TK 214) có số dư bình thường bên nào?',
    options: [
      { id: 'a', textVi: 'Bên Nợ như các tài khoản Tài sản khác', isCorrect: false },
      { id: 'b', textVi: 'Bên Có (tài khoản điều chỉnh giảm Tài sản, trình bày số âm trên B01-DN)', isCorrect: true },
      { id: 'c', textVi: 'Không có số dư cuối kỳ', isCorrect: false },
    ],
    explanationVi: 'TK 214 là tài khoản điều chỉnh giảm tài sản dài hạn, có số dư bên Có và ghi âm trên Bảng CĐKT.',
  },
  {
    id: 'pl-03',
    topicVi: 'Luật GTGT 48/2024',
    questionVi: 'Từ 01/07/2025, hóa đơn mua hàng hóa, dịch vụ từ mức nào trở lên bắt buộc thanh toán không dùng tiền mặt để khấu trừ GTGT và trừ chi phí TNDN?',
    options: [
      { id: 'a', textVi: 'Từ 20.000.000 VNĐ trở lên', isCorrect: false },
      { id: 'b', textVi: 'Từ 5.000.000 VNĐ trở lên (đã gồm GTGT)', isCorrect: true },
      { id: 'c', textVi: 'Từ 10.000.000 VNĐ trở lên', isCorrect: false },
    ],
    explanationVi: 'Luật Thuế GTGT 48/2024/QH15 và NĐ 320/2025/NĐ-CP hạ ngưỡng bắt buộc xuống từ 5 triệu đồng trở lên.',
  },
  {
    id: 'pl-04',
    topicVi: 'Giá vốn & VAS 02',
    questionVi: 'Chuẩn mực VAS 02 (Hàng tồn kho) KHÔNG cho phép sử dụng phương pháp tính giá xuất kho nào?',
    options: [
      { id: 'a', textVi: 'Nhập trước – Xuất trước (FIFO)', isCorrect: false },
      { id: 'b', textVi: 'Bình quân gia quyền liên hoàn', isCorrect: false },
      { id: 'c', textVi: 'Nhập sau – Xuất trước (LIFO)', isCorrect: true },
    ],
    explanationVi: 'VAS 02 cấm phương pháp LIFO; doanh nghiệp dùng FIFO, Bình quân gia quyền hoặc Thực tế đích danh.',
  },
  {
    id: 'pl-05',
    topicVi: 'Rào chắn Thông tư 133',
    questionVi: 'Doanh nghiệp áp dụng Thông tư 133/2016 có được sử dụng TK 641 (Chi phí bán hàng) không?',
    options: [
      { id: 'a', textVi: 'Không, phải dùng TK 6421 thuộc TK 642', isCorrect: true },
      { id: 'b', textVi: 'Có, giống hệt Thông tư 200', isCorrect: false },
      { id: 'c', textVi: 'Chỉ dùng cuối năm khi khóa sổ', isCorrect: false },
    ],
    explanationVi: 'Thông tư 133 bãi bỏ TK 641 và chuyển sang TK 6421 (Chi phí bán hàng).',
  },
  {
    id: 'pl-06',
    topicVi: 'Thuế TNCN & BHXH 2026',
    questionVi: 'Từ kỳ tính thuế 2026 theo NQ 110/2025/UBTVQH15, mức giảm trừ gia cảnh cho bản thân và mỗi người phụ thuộc là bao nhiêu?',
    options: [
      { id: 'a', textVi: '11 triệu / 4,4 triệu đồng/tháng', isCorrect: false },
      { id: 'b', textVi: '15,5 triệu / 6,2 triệu đồng/tháng', isCorrect: true },
      { id: 'c', textVi: '15,5 triệu từ tháng 7/2026, 6 tháng đầu giữ 11 triệu', isCorrect: false },
    ],
    explanationVi: 'NQ 110/2025/UBTVQH15 nâng mức giảm trừ lên 15,5 triệu/6,2 triệu áp dụng cho cả năm 2026.',
  },
  {
    id: 'pl-07',
    topicVi: 'Thông tư 99/2025/TT-BTC',
    questionVi: 'Tài khoản nào được Thông tư 99/2025/TT-BTC bổ sung mới để phản ánh Tài sản sinh học?',
    options: [
      { id: 'a', textVi: 'TK 142', isCorrect: false },
      { id: 'b', textVi: 'TK 215 (và dự phòng TK 2295)', isCorrect: true },
      { id: 'c', textVi: 'TK 223', isCorrect: false },
    ],
    explanationVi: 'TT 99/2025 bỏ TK 142, 144, 223 và bổ sung TK 215, 2295, 2414, 332, 82112.',
  },
  {
    id: 'pl-08',
    topicVi: 'Khấu trừ R&D 2026',
    questionVi: 'Phần chi phí R&D được khấu trừ bổ sung (Luật Thuế TNDN 67/2025 & NĐ 320/2025) kê khai ở đâu trên Tờ khai 03/TNDN?',
    options: [
      { id: 'a', textVi: 'Chỉ tiêu B4 (Chi phí không được trừ)', isCorrect: false },
      { id: 'b', textVi: 'Chỉ tiêu Điều chỉnh giảm B11/B12/B12a (và không được tạo số lỗ tính thuế)', isCorrect: true },
      { id: 'c', textVi: 'Ghi tăng gấp đôi chi phí vào TK 642 trong sổ cái', isCorrect: false },
    ],
    explanationVi: 'Khấu trừ thêm R&D chỉ điều chỉnh giảm trên Tờ khai 03/TNDN (B11/B12/B12a) và bị khống chế không làm phát sinh lỗ.',
  },
  {
    id: 'pl-09',
    topicVi: 'DN Siêu nhỏ TT 58/2026',
    questionVi: 'Theo Thông tư 58/2026/TT-BTC, nhóm doanh nghiệp siêu nhỏ nộp thuế theo % doanh thu cần lập hệ thống sổ và BCTC nào?',
    options: [
      { id: 'a', textVi: 'Chỉ cần sổ S1-DNSN và được miễn lập BCTC', isCorrect: true },
      { id: 'b', textVi: 'Bắt buộc hạch toán kép toàn bộ 71 TK và nộp B01/B02/B03-DN', isCorrect: false },
      { id: 'c', textVi: 'Bắt buộc có Kế toán trưởng ký B03-DN', isCorrect: false },
    ],
    explanationVi: 'TT 58/2026 bãi bỏ hệ thống tài khoản Nợ/Có cho DN siêu nhỏ; nhóm nộp thuế theo % doanh thu chỉ dùng sổ S1-DNSN và không bắt buộc nộp BCTC.',
  },
  {
    id: 'pl-10',
    topicVi: 'Bất biến Báo cáo tài chính',
    questionVi: 'Mối quan hệ đối chiếu bắt buộc giữa Báo cáo Lưu chuyển tiền tệ (B03-DN) và Bảng Cân đối kế toán (B01-DN) là gì?',
    options: [
      { id: 'a', textVi: 'Mã 70 (B03-DN) ≡ Mã 110 (Tiền & tương đương tiền trên B01-DN)', isCorrect: true },
      { id: 'b', textVi: 'Mã 20 (B03-DN) ≡ Lợi nhuận sau thuế Mã 60 (B02-DN)', isCorrect: false },
      { id: 'c', textVi: 'Mã 50 (B03-DN) ≡ Mã 421 (B01-DN)', isCorrect: false },
    ],
    explanationVi: 'Tiền cuối kỳ trên B03-DN (Mã 70) bắt buộc khớp 100% với Mã 110 trên B01-DN.',
  },
];

export type ZpdTheta = 'NOVICE' | 'INTERMEDIATE' | 'ADVANCED';

export interface PlacementResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  zpdTheta: ZpdTheta;
  recommendedTrack: LearnerTrack;
  recommendedRegime: AccountingRegime;
  fastTrackMilestoneDay: 0 | 9 | 18;
  summaryVi: string;
}

/**
 * Evaluates the 10-question diagnostic placement quiz and maps ZPD theta to a recommended track & fast-track unlock milestone.
 */
export function evaluatePlacementQuiz(answers: Record<string, string>): PlacementResult {
  let correctCount = 0;
  for (const q of PLACEMENT_QUESTIONS) {
    const selected = answers[q.id];
    const correct = q.options.find((o) => o.isCorrect);
    if (selected && correct && selected === correct.id) {
      correctCount += 1;
    }
  }

  const totalQuestions = PLACEMENT_QUESTIONS.length;
  const score = Math.round((correctCount / totalQuestions) * 100);

  if (score >= 80) {
    return {
      score,
      correctCount,
      totalQuestions,
      zpdTheta: 'ADVANCED',
      recommendedTrack: 'MIGRATION_TT200_TO_TT99',
      recommendedRegime: 'CIRCULAR_99',
      fastTrackMilestoneDay: 18,
      summaryVi: `Đạt ${score}/100 (${correctCount}/${totalQuestions} câu) — Trình độ Vững (ZPD Nâng cao). Mở khóa nhanh đến Ngày 21 để tập trung ngay vào Khối 7–10 (Chuyển đổi TT 99/2025, Thuế 2026 & BCTC).`,
    };
  }

  if (score >= 50) {
    return {
      score,
      correctCount,
      totalQuestions,
      zpdTheta: 'INTERMEDIATE',
      recommendedTrack: 'MIGRATION_TT200_TO_TT99',
      recommendedRegime: 'CIRCULAR_99',
      fastTrackMilestoneDay: 9,
      summaryVi: `Đạt ${score}/100 (${correctCount}/${totalQuestions} câu) — Trình độ Trung cấp (ZPD Vận dụng). Mở khóa nhanh đến Ngày 12 để đi thẳng vào Hàng tồn kho VAS 02, TSCĐ, Lương BHXH & Thuế 2026.`,
    };
  }

  return {
    score,
    correctCount,
    totalQuestions,
    zpdTheta: 'NOVICE',
    recommendedTrack: 'BEGINNER_30D',
    recommendedRegime: 'CIRCULAR_99',
    fastTrackMilestoneDay: 0,
    summaryVi: `Đạt ${score}/100 (${correctCount}/${totalQuestions} câu) — Trình độ Nền tảng (ZPD Nhập môn). Bắt đầu từ Ngày 1 (Khối 1) để nắm vững phương trình kế toán và định khoản kép.`,
  };
}

export interface Dok4BaremStage {
  stageKey: 'SETUP' | 'EXECUTION' | 'BOUNDARY';
  labelVi: string;
  weightPercent: 25 | 50;
  questionVi: string;
  options: Array<{ id: string; textVi: string; isCorrect: boolean }>;
  explanationVi: string;
}

export interface Dok4CapstoneCase {
  id: string;
  titleVi: string;
  contextVi: string;
  flawedDataLinesVi: string[];
  statutoryRefs: string[];
  stages: [Dok4BaremStage, Dok4BaremStage, Dok4BaremStage];
}

export interface Dok4GradingResult {
  caseId: string;
  totalScore: number; // 0-100
  passed: boolean; // >= 75
  stageResults: Array<{
    stageKey: 'SETUP' | 'EXECUTION' | 'BOUNDARY';
    labelVi: string;
    weightPercent: number;
    earnedScore: number;
    isCorrect: boolean;
    explanationVi: string;
  }>;
  summaryVi: string;
}

export const DOK4_CAPSTONE_CASES: Dok4CapstoneCase[] = [
  {
    id: 'dok4-case-01',
    titleVi: 'Case 01: BCTC B01-DN Lệch Do Bù Trừ Công Nợ 131/331 & Quên Kết Chuyển TK 911',
    contextVi:
      'Cuối năm 2026, bảng cân đối phát sinh của Công ty ABC đang gặp sai lệch khi lập B01-DN & B03-DN. Hãy kiểm toán và sửa lỗi:',
    flawedDataLinesVi: [
      '• TK 131 chi tiết: Khách hàng X Dư Nợ 300tr; Khách hàng Y ứng trước (Dư Có) 80tr — Kế toán tự bù trừ ghi thuần TK 131 = 220tr.',
      '• TK 911 (Xác định kết quả KD) còn dư Có 150tr chưa kết chuyển sang TK 4212.',
      '• Tổng Tiền & tương đương tiền cuối kỳ (TK 111 + 112) trên Sổ cái = 620tr.',
    ],
    statutoryRefs: ['VAS 21 (Không bù trừ 131/331)', 'Thông tư 99/2025 & 200/2014', 'VAS 24 (B03-DN)'],
    stages: [
      {
        stageKey: 'SETUP',
        labelVi: 'Nhận diện lỗi thiết lập (Setup — 25%)',
        weightPercent: 25,
        questionVi: 'Hai lỗi sai nguyên lý nào khiến B01-DN không hợp lệ?',
        options: [
          {
            id: 'setup-ok',
            textVi: 'Bù trừ trái phép Dư Nợ/Dư Có TK 131 (vi phạm VAS 21) và bỏ sót kết chuyển TK 911 về TK 4212 khiến B01 mất cân đối.',
            isCorrect: true,
          },
          {
            id: 'setup-wrong',
            textVi: 'Chỉ cần giữ nguyên bù trừ 220tr trên Mã 131 và chuyển TK 911 vào Chi phí khác TK 811.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'VAS 21 cấm bù trừ số dư Nợ/Có chi tiết đối tượng công nợ; mọi tài khoản loại 5–9 (gồm TK 911) phải kết chuyển về 0 trước khi lập B01-DN.',
      },
      {
        stageKey: 'EXECUTION',
        labelVi: 'Định lượng điều chỉnh (Execution — 50%)',
        weightPercent: 50,
        questionVi: 'Sau khi tách đúng công nợ và kết chuyển TK 911, các chỉ tiêu Mã 131, Mã 312 và TK 4212 phát sinh tăng tương ứng bằng bao nhiêu?',
        options: [
          {
            id: 'exec-ok',
            textVi: 'Mã 131 (Phải thu ngắn hạn KH) = 300tr; Mã 312 (Người mua trả tiền trước) = 80tr; Có TK 4212 tăng thêm 150tr.',
            isCorrect: true,
          },
          {
            id: 'exec-wrong',
            textVi: 'Mã 131 = 220tr; Mã 312 = 0tr; Có TK 4212 tăng 150tr.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Dư Nợ TK 131 = 300tr lên Tài sản (Mã 131); Dư Có TK 131 = 80tr lên Nợ phải trả (Mã 312); Dư Có TK 911 kết chuyển Nợ 911 / Có 4212 = 150tr.',
      },
      {
        stageKey: 'BOUNDARY',
        labelVi: 'Kiểm soát bất biến biên (Boundary — 25%)',
        weightPercent: 25,
        questionVi: 'Hai điều kiện bất biến cuối cùng bắt buộc phải thỏa mãn trên bộ BCTC là gì?',
        options: [
          {
            id: 'bound-ok',
            textVi: 'Mã 270 (Tổng Tài sản) ≡ Mã 440 (Tổng Nguồn vốn), TK 911 dư = 0, và Mã 70 (B03-DN) ≡ Mã 110 (B01-DN) = 620tr.',
            isCorrect: true,
          },
          {
            id: 'bound-wrong',
            textVi: 'Chỉ cần Mã 70 (B03-DN) = Lợi nhuận sau thuế Mã 60 (B02-DN).',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Bất biến B01 là Mã 270 ≡ Mã 440 và đối chiếu liên báo cáo là Mã 70 (B03-DN) ≡ Mã 110 (B01-DN).',
      },
    ],
  },
  {
    id: 'dok4-case-02',
    titleVi: 'Case 02: Kiểm Toán Quyết Toán Thuế 2026 — Hóa Đơn Tiền Mặt 12Tr & R&D Sai Chỉ Tiêu B4',
    contextVi:
      'Công ty phần mềm SME có tổng doanh thu năm 2026 là 8 tỷ đồng, lợi nhuận kế toán trước thuế 500tr đang rà soát quyết toán 03/TNDN:',
    flawedDataLinesVi: [
      '• Hóa đơn tháng 08/2026 mua dịch vụ thiết kế 12.000.000đ (gồm GTGT) trả bằng TIỀN MẶT nhưng vẫn khấu trừ GTGT và trừ TNDN.',
      '• Chi phí dự án R&D được Bộ KHCN phê duyệt = 200tr (phần khấu trừ thêm 100% = 200tr), kế toán kê vào Chỉ tiêu B4.',
    ],
    statutoryRefs: ['Luật GTGT 48/2024 (ngưỡng 5tr)', 'NĐ 320/2025 (R&D B11/B12/B12a)', 'NĐ 398/2026 (giảm 30% TNDN DT ≤ 10 tỷ)'],
    stages: [
      {
        stageKey: 'SETUP',
        labelVi: 'Nhận diện sai phạm thuế (Setup — 25%)',
        weightPercent: 25,
        questionVi: 'Sai phạm kép nào cần loại trừ trước khi tính thu nhập tính thuế 03/TNDN?',
        options: [
          {
            id: 'setup-ok',
            textVi: 'Hóa đơn ≥ 5 triệu trả tiền mặt bị loại cả GTGT (TK 133) và TNDN (tăng B4); phần khấu trừ thêm R&D phải kê vào B11/B12/B12a (KHÔNG kê B4).',
            isCorrect: true,
          },
          {
            id: 'setup-wrong',
            textVi: 'Hóa đơn dưới 20 triệu trả tiền mặt vẫn hợp lệ ở năm 2026 và R&D kê âm vào B4.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Từ 01/07/2025 ngưỡng không dùng tiền mặt đã hạ xuống 5 triệu (Luật 48/2024 & NĐ 320/2025); R&D kê tại Chỉ tiêu Điều chỉnh giảm B11/B12/B12a.',
      },
      {
        stageKey: 'EXECUTION',
        labelVi: 'Tính toán Thu nhập tính thuế (Execution — 50%)',
        weightPercent: 50,
        questionVi: 'Nếu thu nhập chịu thuế trước R&D = 500tr + 12tr = 512tr, mức khấu trừ thêm R&D (200tr) có chạm trần không gây lỗ không và thu nhập tính thuế còn bao nhiêu?',
        options: [
          {
            id: 'exec-ok',
            textVi: 'Không chạm trần lỗ (512tr ≥ 200tr): Thu nhập tính thuế = 512tr − 200tr = 312tr.',
            isCorrect: true,
          },
          {
            id: 'exec-wrong',
            textVi: 'Chạm trần lỗ nên chỉ được trừ 100tr; thu nhập tính thuế = 412tr.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Lợi nhuận trước khấu trừ thêm là 512tr > 200tr nên không tạo lỗ tính thuế -> trừ đủ 200tr tại B11/B12/B12a, còn 312tr.',
      },
      {
        stageKey: 'BOUNDARY',
        labelVi: 'Áp dụng thuế suất 17% & Giảm 30% NĐ 398/2026 (Boundary — 25%)',
        weightPercent: 25,
        questionVi: 'Với doanh thu 8 tỷ đồng năm 2026 (thuế suất 17% theo Luật 67/2025), số thuế TNDN thực nộp sau giảm 30% (NĐ 398/2026) là bao nhiêu?',
        options: [
          {
            id: 'bound-ok',
            textVi: '312tr × 17% = 53.040.000đ; giảm 30% còn 37.128.000đ (kê khai Mẫu 01/02 NĐ 398/2026).',
            isCorrect: true,
          },
          {
            id: 'bound-wrong',
            textVi: '312tr × 20% = 62.400.000đ và không được giảm theo NĐ 398/2026.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Doanh thu 8 tỷ (> 3 tỷ đến ≤ 50 tỷ) chịu thuế suất 17% và ≤ 10 tỷ nên được giảm tiếp 30% số thuế TNDN phải nộp theo NĐ 398/2026.',
      },
    ],
  },
  {
    id: 'dok4-case-03',
    titleVi: 'Case 03: Chuyển Đổi TT 200 → TT 99/2025 & Nghĩa Vụ QDMTT 15%',
    contextVi:
      'Từ 01/01/2026, Công ty con thuộc tập đoàn đa quốc gia (DT hợp nhất 800 triệu EUR) chuyển đổi sổ sách từ TT 200 sang TT 99/2025:',
    flawedDataLinesVi: [
      '• Số dư còn tồn: TK 142 = 30tr; TK 3388 (cổ tức phải trả) = 120tr.',
      '• Thuế suất hiệu dụng tại Việt Nam là 12%, phát sinh thuế tối thiểu toàn cầu QDMTT 15% bổ sung = 90tr.',
    ],
    statutoryRefs: ['Thông tư 99/2025/TT-BTC (hiệu lực 01/01/2026)', 'Nghị định 236/2025/NĐ-CP (QDMTT 15%)'],
    stages: [
      {
        stageKey: 'SETUP',
        labelVi: 'Nhận diện thay đổi COA TT 99/2025 (Setup — 25%)',
        weightPercent: 25,
        questionVi: 'Xử lý đúng đối với TK 142 cũ và hai nghĩa vụ phải trả cổ tức / QDMTT theo TT 99/2025 là gì?',
        options: [
          {
            id: 'setup-ok',
            textVi: 'TT 99/2025 bỏ TK 142 (chuyển về TK 242); cổ tức phải trả chuyển sang TK 332; QDMTT hạch toán vào TK 82112.',
            isCorrect: true,
          },
          {
            id: 'setup-wrong',
            textVi: 'Giữ nguyên TK 142 và ghi QDMTT vào TK 6425 (Thuế, phí, lệ phí).',
            isCorrect: false,
          },
        ],
        explanationVi:
          'TT 99/2025 bãi bỏ TK 142/144/223, tách cổ tức phải trả sang TK 332 và bổ sung TK 82112 cho chi phí thuế TNDN bổ sung QDMTT.',
      },
      {
        stageKey: 'EXECUTION',
        labelVi: 'Định khoản chuyển đổi & ghi nhận QDMTT (Execution — 50%)',
        weightPercent: 50,
        questionVi: 'Bút toán kết chuyển số dư & ghi nhận 90tr QDMTT nào chính xác tuyệt đối?',
        options: [
          {
            id: 'exec-ok',
            textVi: 'Nợ TK 242 / Có TK 142 (30tr); Nợ TK 3388 / Có TK 332 (120tr); Nợ TK 82112 / Có TK 3334 (90tr).',
            isCorrect: true,
          },
          {
            id: 'exec-wrong',
            textVi: 'Nợ TK 332 / Có TK 3388 (120tr); Nợ TK 3334 / Có TK 82112 (90tr).',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Chuyển nợ cổ tức ghi Nợ 3388 / Có 332; ghi nhận chi phí thuế bổ sung QDMTT ghi Nợ TK 82112 / Có TK 3334.',
      },
      {
        stageKey: 'BOUNDARY',
        labelVi: 'Điều kiện áp dụng & trình bày BCTC (Boundary — 25%)',
        weightPercent: 25,
        questionVi: 'Mốc ngưỡng doanh thu hợp nhất và tác động lên B02-DN / B01-DN là gì?',
        options: [
          {
            id: 'bound-ok',
            textVi: 'Ngưỡng ≥ 750 triệu EUR (NĐ 236/2025); TK 82112 kết chuyển về TK 911 lên Mã 51 (B02-DN), TK 332 trình bày riêng ở Nợ ngắn hạn (B01-DN TT 99).',
            isCorrect: true,
          },
          {
            id: 'bound-wrong',
            textVi: 'Mọi doanh nghiệp có vốn FDI đều nộp 82112 không phân biệt doanh thu hợp nhất.',
            isCorrect: false,
          },
        ],
        explanationVi:
          'Chỉ tập đoàn đa quốc gia có doanh thu hợp nhất ≥ 750 triệu EUR mới thuộc phạm vi QDMTT (NĐ 236/2025).',
      },
    ],
  },
];

/**
 * Deterministic 25% / 50% / 25% partial-credit grader for DOK 4 Inverted Bloom's Capstone Debugging Cases.
 */
export function gradeDok4CapstoneCase(
  capstoneCase: Dok4CapstoneCase,
  selectedAnswers: Partial<Record<'SETUP' | 'EXECUTION' | 'BOUNDARY', string>>
): Dok4GradingResult {
  let totalScore = 0;
  const stageResults = capstoneCase.stages.map((stage) => {
    const selectedId = selectedAnswers[stage.stageKey];
    const correctOpt = stage.options.find((o) => o.isCorrect);
    const isCorrect = Boolean(selectedId && correctOpt && selectedId === correctOpt.id);
    const earnedScore = isCorrect ? stage.weightPercent : 0;
    totalScore += earnedScore;
    return {
      stageKey: stage.stageKey,
      labelVi: stage.labelVi,
      weightPercent: stage.weightPercent,
      earnedScore,
      isCorrect,
      explanationVi: stage.explanationVi,
    };
  });

  const passed = totalScore >= 75;
  const summaryVi = passed
    ? `Xuất sắc (${totalScore}/100 điểm): Bạn đã phát hiện và xử lý chuẩn xác sai phạm theo barem 25% Thiết lập / 50% Thực thi / 25% Biên kiểm soát.`
    : `Đạt ${totalScore}/100 điểm (cần ≥ 75 điểm): Xem lại phần giải trình từng bước để khắc phục điểm nghẽn tư duy kiểm toán.`;

  return {
    caseId: capstoneCase.id,
    totalScore,
    passed,
    stageResults,
    summaryVi,
  };
}

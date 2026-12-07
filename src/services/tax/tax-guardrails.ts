/**
 * Tax Compliance & Regulatory Guardrails Service
 * Vietnam Accounting Platform (Circular 200 & Circular 133)
 *
 * Implements:
 * 1. Non-Cash Payment Threshold Check (>= 5M VND effective 01/07/2025 under VAT Law 48/2024, Decree 181/2025, Circular 69/2025 & Decree 320/2025, Circular 20/2026; legacy >= 20M VND before 01/07/2025)
 * 2. Vendor Tax Status Evaluation (Status 00 Active vs 03 Suspended vs 04 Runaway) under Decree 254/2026/ND-CP
 * 3. CIT Schedule B4 (Chỉ tiêu B4 - Chi phí không được trừ) calculation & CIT Tax Adjustment Engine
 * 4. FCT (Thuế nhà thầu) under Circular 89/2026/TT-BTC (effective 01/07/2026, Clause 3 Art 99 repeals TT 103/2014/TT-BTC)
 * 5. PIT family deduction (15.5M/6.2M) + 5-bracket progressive tax (Law 109/2025/QH15) + Social Insurance reference level (Law 41/2024/QH15 & Decree 161/2026)
 * 6. SME 30% CIT/PIT reduction for tax years 2026-2027 under Decree 398/2026/ND-CP (revenue <= 10B VND)
 * 7. VAT 2% reduction window (8% rate until 31/12/2026, back to 10% from 01/01/2027) under Decree 174/2025/ND-CP
 */

export const NON_CASH_PAYMENT_THRESHOLD = 20_000_000;
export const NON_CASH_THRESHOLD_VAT_LAW_2024 = 5_000_000;
export const STANDARD_CIT_RATE = 0.20;

export const STATUTORY_BASIS_NON_CASH =
  'Ngưỡng lịch sử trước 01/07/2025 theo Khoản 1 Điều 15 Thông tư 219/2013/TT-BTC và Điều 4 Thông tư 96/2015/TT-BTC (sửa đổi Thông tư 78/2014/TT-BTC): hóa đơn từ 20 triệu đồng trở lên bắt buộc thanh toán không dùng tiền mặt. Lưu ý: từ 01/07/2025 (Luật Thuế GTGT 48/2024/QH15, NĐ 181/2025/NĐ-CP, TT 69/2025/TT-BTC) và kỳ TNDN 2025+ (Luật Thuế TNDN 67/2025/QH15, NĐ 320/2025/NĐ-CP, TT 20/2026/TT-BTC), ngưỡng bắt buộc đã hạ xuống còn từ 5 triệu đồng trở lên.';

export const STATUTORY_BASIS_VAT_LAW_2024 =
  'Điểm b Khoản 2 Điều 14 Luật Thuế giá trị gia tăng số 48/2024/QH15, Nghị định 181/2025/NĐ-CP, Thông tư 69/2025/TT-BTC (hiệu lực 01/07/2025) và Luật Thuế TNDN số 67/2025/QH15, Nghị định 320/2025/NĐ-CP, Thông tư 20/2026/TT-BTC (kỳ tính thuế 2025 trở đi)';

// Khoản 3 Điều 99 TT 89/2026/TT-BTC bãi bỏ TT 103/2014/TT-BTC từ 01/07/2026. Thủ tục, hồ sơ khai thuế nhà thầu
// (01/NTNN, 02/NTNN) áp dụng theo TT 89/2026/TT-BTC; tỷ lệ % tính thuế GTGT/TNDN thực hiện đồng bộ theo Luật Thuế GTGT 48/2024 & Luật Thuế TNDN 67/2025.
export const STATUTORY_BASIS_FCT_89_2026 =
  'Khoản 3 Điều 99 Thông tư 89/2026/TT-BTC (hiệu lực 01/07/2026, bãi bỏ Thông tư 103/2014/TT-BTC) hướng dẫn quản lý thuế và hồ sơ khai thuế nhà thầu nước ngoài (01/NTNN, 02/NTNN), kết hợp chính sách thuế tại Luật Thuế GTGT 48/2024/QH15 và Luật Thuế TNDN 67/2025/QH15';

/** @deprecated Dùng STATUTORY_BASIS_FCT_89_2026 - TT 103/2014/TT-BTC đã bị thay thế từ 01/07/2026 */
export const STATUTORY_BASIS_FCT_103 = STATUTORY_BASIS_FCT_89_2026;

export const STATUTORY_BASIS_VENDOR_RUNAWAY =
  'Nghị định 254/2026/NĐ-CP hướng dẫn Luật Quản lý thuế số 108/2025/QH15 về hóa đơn điện tử, chứng từ điện tử';

export const STATUTORY_BASIS_VENDOR_SUSPENDED =
  'Nghị định 254/2026/NĐ-CP hướng dẫn Luật Quản lý thuế số 108/2025/QH15 về hóa đơn điện tử, chứng từ điện tử';

export const STATUTORY_BASIS_VENDOR_ACTIVE =
  'Luật Quản lý thuế số 108/2025/QH15 và Nghị định 254/2026/NĐ-CP';

export interface NonCashCheckResult {
  isViolated: boolean;
  vatCreditable: boolean;
  citDeductible: boolean;
  statutoryBasis: string;
  explanationVi: string;
  totalAmount: number;
  paymentMethod: string;
  threshold: number;
}

export type VendorTaxStatusCode = '00' | '03' | '04';

export interface VendorTaxStatusCheckResult {
  vendorTaxCode: string;
  vendorTaxStatus: VendorTaxStatusCode;
  statusNameVi: string;
  riskLevel: 'NORMAL' | 'MEDIUM' | 'HIGH';
  isFraudRisk: boolean;
  vatCreditable: boolean;
  citDeductible: boolean;
  statutoryBasis: string;
  explanationVi: string;
  recommendationVi: string;
}

export interface ScheduleB4Item {
  id?: string;
  code: string;
  amount: number;
  reasonVi: string;
  statutoryBasis?: string;
}

export interface CitCalculationResult {
  accountingProfitBeforeTax: number;
  totalB4Disallowed: number;
  taxableIncome: number;
  citRate: number;
  citPayable: number;
  items: ScheduleB4Item[];
}

/**
 * Checks if a given payment method string represents cash.
 */
export function isCashPaymentMethod(paymentMethod: string): boolean {
  if (!paymentMethod) return false;
  const clean = paymentMethod.trim().toUpperCase();
  return (
    clean === 'CASH' ||
    clean === 'TIEN_MAT' ||
    clean === 'TM' ||
    clean === '111' ||
    clean.startsWith('111') ||
    clean.includes('TIỀN MẶT') ||
    clean.includes('TIEN MAT')
  );
}

/**
 * Evaluates the mandatory non-cash payment rule for invoices >= 20,000,000 VND.
 *
 * Rules:
 * - If totalAmount >= 20,000,000 VND and payment method is CASH (or TK 111):
 *   - isViolated = true
 *   - vatCreditable = false (Cannot be deducted on TK 133)
 *   - citDeductible = false (Disallowed expense for CIT, must be added to Schedule B4)
 *
 * @param totalAmount Total invoice amount including VAT
 * @param paymentMethod Payment method ('CASH', 'BANK_TRANSFER', '111', etc.)
 */
export function evaluateNonCashRule(
  totalAmount: number,
  paymentMethod: string
): NonCashCheckResult {
  const isCash = isCashPaymentMethod(paymentMethod);
  const isViolated = totalAmount >= NON_CASH_PAYMENT_THRESHOLD && isCash;

  if (isViolated) {
    return {
      isViolated: true,
      vatCreditable: false,
      citDeductible: false,
      statutoryBasis: STATUTORY_BASIS_NON_CASH,
      explanationVi:
        'Hóa đơn có tổng thanh toán từ 20.000.000 VNĐ trở lên (đã bao gồm thuế GTGT) thanh toán bằng tiền mặt vi phạm điều kiện thanh toán không dùng tiền mặt. Thuế GTGT đầu vào không được khấu trừ (TK 133) và chi phí không được trừ khi tính thuế TNDN (phải điều chỉnh tăng tại Chỉ tiêu B4 trên Tờ khai QTT TNDN).',
      totalAmount,
      paymentMethod,
      threshold: NON_CASH_PAYMENT_THRESHOLD,
    };
  }

  const explanationVi =
    totalAmount >= NON_CASH_PAYMENT_THRESHOLD
      ? 'Hóa đơn từ 20.000.000 VNĐ trở lên đã thực hiện thanh toán qua ngân hàng (chứng từ không dùng tiền mặt), đáp ứng đầy đủ điều kiện khấu trừ thuế GTGT và tính chi phí hợp lý.'
      : 'Hóa đơn dưới 20.000.000 VNĐ thanh toán bằng tiền mặt hoặc chuyển khoản đều hợp lệ theo quy định của pháp luật thuế.';

  return {
    isViolated: false,
    vatCreditable: true,
    citDeductible: true,
    statutoryBasis: STATUTORY_BASIS_NON_CASH,
    explanationVi,
    totalAmount,
    paymentMethod,
    threshold: NON_CASH_PAYMENT_THRESHOLD,
  };
}

/**
 * Evaluates supplier tax code registration status on GDT portal.
 *
 * Status 00: Active / Đang hoạt động -> Normal compliance.
 * Status 03: Temporarily suspended / Tạm ngừng kinh doanh có thời hạn -> High audit risk, verify invoice date vs suspension period.
 * Status 04: Inactive at registered address / Bỏ trốn -> 100% tax fraud flag, illegal invoice (Nghị định 254/2026/NĐ-CP), VAT non-creditable, expense non-deductible for CIT (Schedule B4).
 *
 * @param vendorTaxCode Tax code of supplier
 * @param vendorTaxStatus Status code ('00' | '03' | '04')
 */
export function evaluateVendorTaxStatus(
  vendorTaxCode: string,
  vendorTaxStatus: VendorTaxStatusCode
): VendorTaxStatusCheckResult {
  switch (vendorTaxStatus) {
    case '00':
      return {
        vendorTaxCode,
        vendorTaxStatus,
        statusNameVi: 'NNT Đang hoạt động (đã được cấp MST)',
        riskLevel: 'NORMAL',
        isFraudRisk: false,
        vatCreditable: true,
        citDeductible: true,
        statutoryBasis: STATUTORY_BASIS_VENDOR_ACTIVE,
        explanationVi:
          'Người nộp thuế đang hoạt động bình thường theo dữ liệu đăng ký với cơ quan thuế.',
        recommendationVi:
          'Hóa đơn đủ điều kiện khấu trừ thuế GTGT và tính chi phí được trừ khi xác định thuế TNDN (nếu các tiêu thức khác hợp lệ).',
      };

    case '03':
      return {
        vendorTaxCode,
        vendorTaxStatus,
        statusNameVi: 'NNT Tạm ngừng kinh doanh có thời hạn',
        riskLevel: 'MEDIUM',
        isFraudRisk: false,
        vatCreditable: false,
        citDeductible: false,
        statutoryBasis: STATUTORY_BASIS_VENDOR_SUSPENDED,
        explanationVi:
          'Người nộp thuế đang trong thời gian tạm ngừng kinh doanh có thời hạn. Doanh nghiệp không được xuất hóa đơn GTGT trong thời gian tạm ngừng hoạt động.',
        recommendationVi:
          'Cảnh báo rủi ro thanh tra thuế cao. Bắt buộc đối chiếu ngày phát hành hóa đơn với khoảng thời gian tạm ngừng kinh doanh đã đăng ký với cơ quan thuế. Nếu hóa đơn phát sinh trong giai đoạn tạm ngừng thì đây là hành vi sử dụng không hợp pháp hóa đơn.',
      };

    case '04':
    default:
      return {
        vendorTaxCode,
        vendorTaxStatus: '04',
        statusNameVi: 'NNT Không hoạt động tại địa chỉ đã đăng ký (Bỏ trốn)',
        riskLevel: 'HIGH',
        isFraudRisk: true,
        vatCreditable: false,
        citDeductible: false,
        statutoryBasis: STATUTORY_BASIS_VENDOR_RUNAWAY,
        explanationVi:
          'Cơ quan thuế đã ban hành thông báo người nộp thuế không hoạt động tại địa chỉ đã đăng ký (doanh nghiệp bỏ trốn). Hóa đơn bị coi là sử dụng không hợp pháp hóa đơn theo Nghị định 254/2026/NĐ-CP, 100% rủi ro gian lận thuế.',
        recommendationVi:
          'Tuyệt đối KHÔNG khấu trừ thuế GTGT đầu vào (TK 133) và loại toàn bộ khỏi chi phí được trừ khi xác định thuế TNDN (phải đưa vào Mục B4 trên Tờ khai QTT TNDN). Lập biên bản giải trình và chuẩn bị hồ sơ chứng minh nghiệp vụ kinh tế có thật theo yêu cầu của cơ quan thuế.',
      };
  }
}

/**
 * Calculates Corporate Income Tax adjustments and Schedule B4 (Chỉ tiêu B4 - Các khoản chi không được trừ).
 *
 * Formula:
 * - totalB4Disallowed = Sum of non-deductible expense items
 * - taxableIncome = accountingProfitBeforeTax + totalB4Disallowed
 * - citPayable = max(0, round(taxableIncome * 20%))
 *
 * @param accountingProfitBeforeTax Pre-tax accounting profit (Mã số 50 trên B02-DN)
 * @param disallowedExpenses List of disallowed expense items (Schedule B4)
 */
export function calculateCitScheduleB4(
  accountingProfitBeforeTax: number,
  disallowedExpenses: ScheduleB4Item[] = []
): CitCalculationResult {
  const totalB4Disallowed = (disallowedExpenses || []).reduce(
    (sum, item) => sum + (Math.max(0, Number(item.amount)) || 0),
    0
  );

  const taxableIncome = accountingProfitBeforeTax + totalB4Disallowed;
  const citPayable = Math.max(0, Math.round(taxableIncome * STANDARD_CIT_RATE));

  return {
    accountingProfitBeforeTax,
    totalB4Disallowed,
    taxableIncome,
    citRate: STANDARD_CIT_RATE,
    citPayable,
    items: disallowedExpenses || [],
  };
}

/**
 * Helper to calculate CIT adjustments from simple list of non-deductible items.
 */
export function calculateCitAdjustments(
  disallowedExpenses: Array<{ amount: number; reasonVi: string; code: string }>,
  accountingProfitBeforeTax: number = 0
): CitCalculationResult {
  const items: ScheduleB4Item[] = (disallowedExpenses || []).map((d) => ({
    code: d.code,
    amount: d.amount,
    reasonVi: d.reasonVi,
    statutoryBasis: 'Khoản 2 Điều 6 Thông tư 20/2026/TT-BTC (thay thế Thông tư 78/2014/TT-BTC, Thông tư 96/2015/TT-BTC)',
  }));

  return calculateCitScheduleB4(accountingProfitBeforeTax, items);
}

/**
 * Evaluates the updated non-cash payment rule under VAT Law No. 48/2024/QH15 (effective 01/07/2025)
 * where the mandatory non-cash payment threshold is lowered to >= 5,000,000 VND.
 */
export function evaluateNonCashRuleVatLaw2024(
  totalAmount: number,
  paymentMethod: string
): NonCashCheckResult {
  const isCash = isCashPaymentMethod(paymentMethod);
  const isViolated = totalAmount >= NON_CASH_THRESHOLD_VAT_LAW_2024 && isCash;

  if (isViolated) {
    return {
      isViolated: true,
      vatCreditable: false,
      citDeductible: false,
      statutoryBasis: STATUTORY_BASIS_VAT_LAW_2024,
      explanationVi:
        'Theo Luật Thuế GTGT số 48/2024/QH15, NĐ 181/2025/NĐ-CP, TT 69/2025/TT-BTC (từ 01/07/2025) và Luật Thuế TNDN số 67/2025/QH15, NĐ 320/2025/NĐ-CP, TT 20/2026/TT-BTC (từ kỳ 2025), hóa đơn mua hàng hóa, dịch vụ từ 5.000.000 VNĐ trở lên thanh toán bằng tiền mặt vi phạm điều kiện thanh toán không dùng tiền mặt. Không được khấu trừ thuế GTGT đầu vào (TK 133) VÀ không được tính vào chi phí được trừ TNDN (phải điều chỉnh tăng tại Chỉ tiêu B4 Tờ khai 03/TNDN).',
      totalAmount,
      paymentMethod,
      threshold: NON_CASH_THRESHOLD_VAT_LAW_2024,
    };
  }

  return {
    isViolated: false,
    vatCreditable: true,
    citDeductible: true,
    statutoryBasis: STATUTORY_BASIS_VAT_LAW_2024,
    explanationVi:
      totalAmount >= NON_CASH_THRESHOLD_VAT_LAW_2024
        ? 'Hóa đơn từ 5.000.000 VNĐ trở lên đã thanh toán không dùng tiền mặt, đủ điều kiện khấu trừ thuế GTGT đầu vào và tính chi phí được trừ TNDN theo quy định hiện hành.'
        : 'Hóa đơn dưới 5.000.000 VNĐ đáp ứng điều kiện thanh toán bằng tiền mặt hoặc chuyển khoản theo Luật Thuế GTGT 48/2024/QH15 và NĐ 320/2025/NĐ-CP.',
    totalAmount,
    paymentMethod,
    threshold: NON_CASH_THRESHOLD_VAT_LAW_2024,
  };
}

function normalizeDateToIso(dateStr: string): string {
  const trimmed = (dateStr || '').trim();
  const ddmmyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (ddmmyyyy) {
    return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  }
  return trimmed || '2026-01-01';
}

/**
 * Date-aware non-cash payment check:
 * - From 2025-07-01 onwards: mandatory non-cash threshold is >= 5,000,000 VND (VAT Law 48/2024 & CIT Decree 320/2025).
 * - Before 2025-07-01: historical >= 20,000,000 VND threshold (Circular 219/2013 & Circular 96/2015).
 */
export function evaluateNonCashRuleByDate(
  totalAmount: number,
  paymentMethod: string,
  invoiceDate: string = '2026-01-01'
): NonCashCheckResult {
  const isoDate = normalizeDateToIso(invoiceDate);
  if (isoDate >= '2025-07-01') {
    return evaluateNonCashRuleVatLaw2024(totalAmount, paymentMethod);
  }
  return evaluateNonCashRule(totalAmount, paymentMethod);
}

export interface FctCalculationInput {
  contractAmount: number;
  contractType: 'NET' | 'GROSS';
  citRate?: number; // Default 0.05 (5% for general services/cloud) or 0.10 (10% for royalty/copyright)
  vatRate?: number; // Default 0.05 (5% for services) or 0 (exempt software license)
}

export interface FctCalculationResult {
  contractAmount: number;
  contractType: 'NET' | 'GROSS';
  citTaxableTurnover: number;
  citRate: number;
  citAmount: number;
  vatTaxableTurnover: number;
  vatRate: number;
  vatAmount: number;
  totalFctPayable: number;
  statutoryBasis: string;
}

/**
 * Calculates Foreign Contractor Tax (Thuế nhà thầu nước ngoài - FCT) under Circular 89/2026/TT-BTC
 * (effective 01/07/2026, replacing Circular 103/2014/TT-BTC; revenue-based % rates unchanged).
 * Supports both GROSS contracts (tax withheld from payment to vendor) and NET contracts (gross-up calculation).
 */
export function calculateForeignContractorTax(input: FctCalculationInput): FctCalculationResult {
  const amount = Math.max(0, Number(input.contractAmount) || 0);
  const citRate = input.citRate !== undefined ? input.citRate : 0.05;
  const vatRate = input.vatRate !== undefined ? input.vatRate : 0.05;

  if (input.contractType === 'GROSS') {
    const vatTaxableTurnover = amount;
    const vatAmount = Math.round(vatTaxableTurnover * vatRate);
    const citTaxableTurnover = amount - vatAmount;
    const citAmount = Math.round(citTaxableTurnover * citRate);

    return {
      contractAmount: amount,
      contractType: 'GROSS',
      citTaxableTurnover,
      citRate,
      citAmount,
      vatTaxableTurnover,
      vatRate,
      vatAmount,
      totalFctPayable: citAmount + vatAmount,
      statutoryBasis: STATUTORY_BASIS_FCT_89_2026,
    };
  }

  // NET Contract: Gross-up CIT first, then Gross-up VAT (Điều 12 & Điều 13 Thông tư 89/2026/TT-BTC, thay TT 103/2014 từ 01/07/2026)
  const citTaxableTurnover = Math.round(amount / (1 - citRate));
  const citAmount = Math.round(citTaxableTurnover * citRate);
  const vatTaxableTurnover = vatRate > 0 ? Math.round(citTaxableTurnover / (1 - vatRate)) : citTaxableTurnover;
  const vatAmount = Math.round(vatTaxableTurnover * vatRate);

  return {
    contractAmount: amount,
    contractType: 'NET',
    citTaxableTurnover,
    citRate,
    citAmount,
    vatTaxableTurnover,
    vatRate,
    vatAmount,
    totalFctPayable: citAmount + vatAmount,
    statutoryBasis: STATUTORY_BASIS_FCT_89_2026,
  };
}

// =========================================================================
// 6. PERSONAL INCOME TAX (PIT) DEDUCTION GUARDRAIL
//    Nghị quyết 110/2025/UBTVQH15 (giảm trừ gia cảnh, áp dụng từ kỳ tính thuế 2026)
//    Thủ tục kê khai TNCN: Luật Thuế TNCN số 109/2025/QH15, NĐ 253/2026/NĐ-CP
//    và Thông tư 87/2026/TT-BTC (hiệu lực 01/07/2026, thay TT 111/2013)
// =========================================================================

/** Mức giảm trừ gia cảnh cho bản thân theo pháp luật cũ (Luật Thuế TNCN số 04/2007/QH12, sửa đổi bởi Luật số 71/2014/QH13): 11.000.000 VNĐ/tháng - áp dụng cho kỳ tính thuế TRƯỚC 2026 */
export const PIT_SELF_DEDUCTION_PREV_LAW = 11_000_000;

/** Mức giảm trừ gia cảnh cho bản thân theo NQ 110/2025/UBTVQH15 (hiệu lực 2026-01-01, áp dụng CẢ NĂM 2026): 15.500.000 VNĐ/tháng */
export const PIT_SELF_DEDUCTION_2025_LAW = 15_500_000;

/** Mức giảm trừ gia cảnh cho mỗi người phụ thuộc theo NQ 110/2025/UBTVQH15 (hiệu lực 2026-01-01, áp dụng CẢ NĂM 2026): 6.200.000 VNĐ/tháng */
export const PIT_DEPENDENT_DEDUCTION_2025_LAW = 6_200_000;

export const STATUTORY_BASIS_PIT_LAW_2025 =
  'Nghị quyết 110/2025/UBTVQH15 (hiệu lực 2026-01-01, áp dụng từ kỳ tính thuế 2026): giảm trừ gia cảnh 15,5 triệu đồng/tháng cho bản thân (186 triệu đồng/năm) và 6,2 triệu đồng/tháng cho mỗi người phụ thuộc';

export type ApplicablePitLaw = 'LAW_04_2007' | 'LAW_109_2025';

export interface PitDeductionCheckResult {
  monthlyGrossSalary: number;
  dependents: number;
  applicableLaw: ApplicablePitLaw;
  selfDeduction: number;
  dependentDeduction: number;
  totalMonthlyDeduction: number;
  totalAnnualDeduction: number;
  taxableMonthlyIncome: number;
  statutoryBasis: string;
  explanationVi: string;
}

/**
 * Evaluates the personal-income-tax family deductions (giảm trừ gia cảnh) applicable
 * to a monthly gross salary, depending on the tax period.
 *
 * - From 2026-01-01 (kỳ tính thuế 2026 trở đi): Nghị quyết 110/2025/UBTVQH15
 *   → 15.500.000 VNĐ/tháng cho bản thân + 6.200.000 VNĐ/tháng cho mỗi người phụ thuộc,
 *     áp dụng CHO CẢ NĂM 2026 (retroactive toàn kỳ, không chia đôi năm).
 * - Before 2026-01-01 (kỳ tính thuế 2025 và trước đó): Luật Thuế TNCN số 04/2007/QH12
 *   (sửa đổi bởi Luật số 71/2014/QH13) → 11.000.000 VNĐ/tháng cho bản thân
 *   + 4.400.000 VNĐ/tháng cho mỗi người phụ thuộc.
 */
export function evaluatePitDeduction(
  monthlyGrossSalary: number,
  dependents: number = 0,
  asOfDate: string = '2026-01-01'
): PitDeductionCheckResult {
  const gross = Math.max(0, Number(monthlyGrossSalary) || 0);
  const dependentCount = Math.max(0, Math.floor(Number(dependents) || 0));

  const NEW_LAW_EFFECTIVE_DATE = '2026-01-01';
  const isNewLaw = asOfDate >= NEW_LAW_EFFECTIVE_DATE;

  const selfDeduction = isNewLaw ? PIT_SELF_DEDUCTION_2025_LAW : PIT_SELF_DEDUCTION_PREV_LAW;
  const dependentDeductionPerPerson = isNewLaw ? PIT_DEPENDENT_DEDUCTION_2025_LAW : 4_400_000;
  const dependentDeduction = dependentDeductionPerPerson * dependentCount;

  const totalMonthlyDeduction = selfDeduction + dependentDeduction;
  const totalAnnualDeduction = totalMonthlyDeduction * 12;
  const taxableMonthlyIncome = Math.max(0, gross - totalMonthlyDeduction);

  const applicableLaw: ApplicablePitLaw = isNewLaw ? 'LAW_109_2025' : 'LAW_04_2007';
  const statutoryBasis = isNewLaw
    ? STATUTORY_BASIS_PIT_LAW_2025
    : 'Luật Thuế TNCN số 04/2007/QH12 (sửa đổi bởi Luật số 71/2014/QH13)';

  const explanationVi = isNewLaw
    ? `Theo Nghị quyết 110/2025/UBTVQH15 (hiệu lực từ 2026-01-01, áp dụng từ kỳ tính thuế 2026), mức giảm trừ gia cảnh cho bản thân là 15.500.000 VNĐ/tháng và 6.200.000 VNĐ/tháng cho mỗi người phụ thuộc, áp dụng cho CẢ NĂM 2026 (toàn bộ kỳ tính thuế, không chia làm hai nửa năm). Áp dụng cho ngày ${asOfDate}: giảm trừ bản thân 15.500.000 VNĐ + ${dependentCount} người phụ thuộc x 6.200.000 VNĐ = tổng ${totalMonthlyDeduction.toLocaleString('vi-VN')} VNĐ/tháng. Thu nhập tính thuế tháng = max(0, ${gross.toLocaleString('vi-VN')} - ${totalMonthlyDeduction.toLocaleString('vi-VN')}) = ${taxableMonthlyIncome.toLocaleString('vi-VN')} VNĐ. Lưu ý: trước 2026-01-01 (kỳ tính thuế 2025 trở về trước) áp dụng mức cũ 11.000.000 VNĐ (bản thân) và 4.400.000 VNĐ/người phụ thuộc theo Luật Thuế TNCN số 04/2007/QH12 (sửa đổi bởi Luật số 71/2014/QH13).`
    : `Trước ngày 2026-01-01 (kỳ tính thuế 2025 trở về trước), áp dụng mức giảm trừ gia cảnh theo Luật Thuế TNCN số 04/2007/QH12 (sửa đổi bởi Luật số 71/2014/QH13): 11.000.000 VNĐ/tháng cho bản thân và 4.400.000 VNĐ/tháng cho mỗi người phụ thuộc. Áp dụng cho ngày ${asOfDate}: giảm trừ bản thân 11.000.000 VNĐ + ${dependentCount} người phụ thuộc x 4.400.000 VNĐ = tổng ${totalMonthlyDeduction.toLocaleString('vi-VN')} VNĐ/tháng. Thu nhập tính thuế tháng = max(0, ${gross.toLocaleString('vi-VN')} - ${totalMonthlyDeduction.toLocaleString('vi-VN')}) = ${taxableMonthlyIncome.toLocaleString('vi-VN')} VNĐ. Lưu ý: từ 2026-01-01, mức mới theo Nghị quyết 110/2025/UBTVQH15 là 15.500.000 VNĐ (bản thân) và 6.200.000 VNĐ/người phụ thuộc, áp dụng cho cả năm 2026.`;

  return {
    monthlyGrossSalary: gross,
    dependents: dependentCount,
    applicableLaw,
    selfDeduction,
    dependentDeduction,
    totalMonthlyDeduction,
    totalAnnualDeduction,
    taxableMonthlyIncome,
    statutoryBasis,
    explanationVi,
  };
}

// =========================================================================
// 6B. 2026 PROGRESSIVE 5-BRACKET PIT & SOCIAL INSURANCE REFERENCE LEVEL
//     Luật Thuế TNCN 109/2025/QH15 + Luật BHXH 41/2024/QH15 + NĐ 161/2026/NĐ-CP
// =========================================================================

/** Mức tham chiếu BHXH từ 01/01/2026 đến 30/06/2026 (bằng mức lương cơ sở cũ 2.340.000 VNĐ; trần 20x = 46.800.000 VNĐ) */
export const SOCIAL_INSURANCE_REFERENCE_LEVEL_H1_2026 = 2_340_000;

/** Mức tham chiếu BHXH từ 01/07/2026 theo NĐ 161/2026/NĐ-CP (2.530.000 VNĐ; trần 20x = 50.600.000 VNĐ) */
export const SOCIAL_INSURANCE_REFERENCE_LEVEL_H2_2026 = 2_530_000;

export const EMPLOYEE_INSURANCE_RATES = {
  bhxh: 0.08,
  bhyt: 0.015,
  bhtn: 0.01,
  total: 0.105,
} as const;

export type WageRegion = 'I' | 'II' | 'III' | 'IV';

/** Lương tối thiểu vùng trước 01/01/2026 (NĐ 74/2024/NĐ-CP) */
export const REGIONAL_MIN_WAGES_LEGACY_2024: Record<WageRegion, number> = {
  I: 4_960_000,
  II: 4_410_000,
  III: 3_860_000,
  IV: 3_450_000,
};

/** Lương tối thiểu vùng năm 2026: 01/01/2026–31/12/2026 (NĐ 293/2025/NĐ-CP) */
export const REGIONAL_MIN_WAGES_2026: Record<WageRegion, number> = {
  I: 5_310_000,
  II: 4_730_000,
  III: 4_140_000,
  IV: 3_700_000,
};

/** Lương tối thiểu vùng từ 01/01/2027 (NĐ 399/2026/NĐ-CP) */
export const REGIONAL_MIN_WAGES_2027: Record<WageRegion, number> = {
  I: 5_700_000,
  II: 5_080_000,
  III: 4_450_000,
  IV: 4_040_000,
};

export interface RegionalMinimumWageInfo {
  region: WageRegion;
  asOfDate: string;
  monthlyMinWage: number;
  bhtnCap: number;
  maxUnemploymentBenefit: number;
  statutoryBasis: string;
}

/**
 * Resolves the statutory regional minimum wage, 20x BHTN contribution cap,
 * and 5x unemployment benefit cap (Law 74/2025/QH15) by region and effective date.
 */
export function getRegionalMinimumWage(
  region: WageRegion = 'I',
  asOfDate = '2026-07-01'
): RegionalMinimumWageInfo {
  const normalizedDate = normalizeDateToIso(asOfDate || '2026-07-01');
  let table: Record<WageRegion, number>;
  let statutoryBasis: string;

  if (normalizedDate >= '2027-01-01') {
    table = REGIONAL_MIN_WAGES_2027;
    statutoryBasis =
      'NĐ 399/2026/NĐ-CP (02/11/2026), hiệu lực 01/01/2027 & Luật Việc làm 74/2025/QH15';
  } else if (normalizedDate >= '2026-01-01') {
    table = REGIONAL_MIN_WAGES_2026;
    statutoryBasis =
      'NĐ 293/2025/NĐ-CP (10/11/2025), hiệu lực 01/01/2026–31/12/2026 & Luật Việc làm 74/2025/QH15';
  } else {
    table = REGIONAL_MIN_WAGES_LEGACY_2024;
    statutoryBasis = 'NĐ 74/2024/NĐ-CP (giai đoạn trước 01/01/2026)';
  }

  const monthlyMinWage = table[region] ?? table.I;
  return {
    region,
    asOfDate: normalizedDate,
    monthlyMinWage,
    bhtnCap: 20 * monthlyMinWage,
    maxUnemploymentBenefit: 5 * monthlyMinWage,
    statutoryBasis,
  };
}

export interface PitBracket {
  bracket: number;
  upTo: number;
  rate: number;
}

/** Biểu thuế lũy tiến 5 bậc theo Luật Thuế TNCN 109/2025/QH15 (áp dụng kỳ tính thuế 2026+) */
export const PIT_5_BRACKETS_2026: readonly PitBracket[] = [
  { bracket: 1, upTo: 10_000_000, rate: 0.05 },
  { bracket: 2, upTo: 30_000_000, rate: 0.10 },
  { bracket: 3, upTo: 60_000_000, rate: 0.20 },
  { bracket: 4, upTo: 100_000_000, rate: 0.30 },
  { bracket: 5, upTo: Infinity, rate: 0.35 },
] as const;

export interface ProgressivePitResult {
  taxableMonthlyIncome: number;
  pitAmount: number;
  marginalRate: number;
  breakdown: Array<{ bracket: number; taxableSlice: number; rate: number; tax: number }>;
}

/**
 * Computes monthly PIT on already-reduced taxable income under the 5-bracket tariff (Law 109/2025/QH15).
 */
export function calculateProgressivePit2026(taxableMonthlyIncome: number): ProgressivePitResult {
  const taxable = Math.max(0, Number(taxableMonthlyIncome) || 0);
  if (taxable === 0) {
    return { taxableMonthlyIncome: 0, pitAmount: 0, marginalRate: 0, breakdown: [] };
  }

  let prevCap = 0;
  let totalTax = 0;
  let marginalRate = 0.05;
  const breakdown: ProgressivePitResult['breakdown'] = [];

  for (const tier of PIT_5_BRACKETS_2026) {
    if (taxable <= prevCap) break;
    const upper = tier.upTo === Infinity ? taxable : Math.min(taxable, tier.upTo);
    const slice = Math.max(0, upper - prevCap);
    const tax = slice * tier.rate;
    totalTax += tax;
    marginalRate = tier.rate;
    breakdown.push({ bracket: tier.bracket, taxableSlice: slice, rate: tier.rate, tax: Math.round(tax) });
    prevCap = tier.upTo;
  }

  return {
    taxableMonthlyIncome: taxable,
    pitAmount: Math.round(totalTax),
    marginalRate,
    breakdown,
  };
}

export interface GrossToNetPit2026Input {
  monthlyGrossSalary: number;
  dependents?: number;
  asOfDate?: string;
  wageRegion?: WageRegion;
  regionalMinWage?: number;
  insuranceSalaryBase?: number;
}

export interface GrossToNetPit2026Result {
  monthlyGrossSalary: number;
  dependents: number;
  asOfDate: string;
  wageRegion: WageRegion;
  regionalMinWage: number;
  referenceLevel: number;
  bhxhBhytCap: number;
  bhtnCap: number;
  maxUnemploymentBenefit: number;
  bhxhBhytBase: number;
  bhtnBase: number;
  employeeInsuranceTotal: number;
  selfDeduction: number;
  dependentDeduction: number;
  totalFamilyDeduction: number;
  taxableMonthlyIncome: number;
  pitAmount: number;
  netSalary: number;
  marginalRate: number;
  breakdown: ProgressivePitResult['breakdown'];
  statutoryBasis: string;
}

/**
 * Full 2026-2027 Gross-to-Net PIT calculator combining:
 * - Employee mandatory insurance 10.5% with 20x reference level cap (Law 41/2024/QH15 & ND 161/2026/ND-CP)
 * - Date- and region-aware BHTN 20x cap & 5x max unemployment benefit (ND 293/2025 -> ND 399/2026 & Law 74/2025)
 * - Family deductions 15.5M / 6.2M (NQ 110/2025/UBTVQH15)
 * - 5-bracket progressive PIT tariff (Law 109/2025/QH15)
 */
export function calculateGrossToNetPit2026(input: GrossToNetPit2026Input): GrossToNetPit2026Result {
  const gross = Math.max(0, Number(input.monthlyGrossSalary) || 0);
  const dependents = Math.max(0, Math.floor(Number(input.dependents) || 0));
  const asOfDate = normalizeDateToIso(input.asOfDate || '2026-07-01');
  const wageRegion: WageRegion = input.wageRegion || 'I';
  const regionInfo = getRegionalMinimumWage(wageRegion, asOfDate);
  const regionalMinWage =
    input.regionalMinWage !== undefined && Number(input.regionalMinWage) > 0
      ? Number(input.regionalMinWage)
      : regionInfo.monthlyMinWage;
  const salaryForInsurance =
    input.insuranceSalaryBase !== undefined ? Math.max(0, Number(input.insuranceSalaryBase) || 0) : gross;

  const referenceLevel =
    asOfDate >= '2026-07-01'
      ? SOCIAL_INSURANCE_REFERENCE_LEVEL_H2_2026
      : SOCIAL_INSURANCE_REFERENCE_LEVEL_H1_2026;
  const bhxhBhytCap = 20 * referenceLevel;
  const bhtnCap = 20 * regionalMinWage;
  const maxUnemploymentBenefit = 5 * regionalMinWage;

  const bhxhBhytBase = Math.min(salaryForInsurance, bhxhBhytCap);
  const bhtnBase = Math.min(salaryForInsurance, bhtnCap);
  const employeeInsuranceTotal = Math.round(
    bhxhBhytBase * (EMPLOYEE_INSURANCE_RATES.bhxh + EMPLOYEE_INSURANCE_RATES.bhyt) +
      bhtnBase * EMPLOYEE_INSURANCE_RATES.bhtn
  );

  const familyDeductions = evaluatePitDeduction(gross, dependents, asOfDate);
  const taxableMonthlyIncome = Math.max(
    0,
    gross - employeeInsuranceTotal - familyDeductions.totalMonthlyDeduction
  );
  const pit = calculateProgressivePit2026(taxableMonthlyIncome);
  const netSalary = Math.max(0, gross - employeeInsuranceTotal - pit.pitAmount);

  return {
    monthlyGrossSalary: gross,
    dependents,
    asOfDate,
    wageRegion,
    regionalMinWage,
    referenceLevel,
    bhxhBhytCap,
    bhtnCap,
    maxUnemploymentBenefit,
    bhxhBhytBase,
    bhtnBase,
    employeeInsuranceTotal,
    selfDeduction: familyDeductions.selfDeduction,
    dependentDeduction: familyDeductions.dependentDeduction,
    totalFamilyDeduction: familyDeductions.totalMonthlyDeduction,
    taxableMonthlyIncome,
    pitAmount: pit.pitAmount,
    netSalary,
    marginalRate: pit.marginalRate,
    breakdown: pit.breakdown,
    statutoryBasis:
      `Luật Thuế TNCN 109/2025/QH15 (biểu 5 bậc), NQ 110/2025/UBTVQH15 (giảm trừ 15,5tr/6,2tr), Thông tư 87/2026/TT-BTC; Luật BHXH 41/2024/QH15 & NĐ 161/2026/NĐ-CP (mức tham chiếu 2,34tr H1/2026 -> 2,53tr từ 01/07/2026); ${regionInfo.statutoryBasis}`,
  };
}

// =========================================================================
// 7. SME 30% CIT/PIT REDUCTION GUARDRAIL (Kỳ tính thuế 2026-2027)
//    NĐ 398/2026/NĐ-CP (chi tiết NQ 43/2026/QH16)
// =========================================================================

/** Ngưỡng doanh thu năm: DN/hộ KD/cá nhân kinh doanh có doanh thu năm <= 10 tỷ đồng được giảm 30% số thuế phải nộp */
export const SME_TAX_REDUCTION_REVENUE_THRESHOLD = 10_000_000_000;

/** Mức giảm: 30% số thuế TNCN/TNDN phải nộp (TNDN tính trên số thuế SAU ưu đãi) */
export const SME_TAX_REDUCTION_RATE = 0.30;

/** Các kỳ tính thuế được áp dụng: 2026 và 2027 */
export const SME_TAX_REDUCTION_ELIGIBLE_YEARS = [2026, 2027] as const;

export const STATUTORY_BASIS_SME_TAX_REDUCTION =
  'NĐ 398/2026/NĐ-CP, hiệu lực 2026-10-29, áp dụng kỳ tính thuế 2026-2027 (chi tiết NQ 43/2026/QH16): giảm 30% số thuế TNCN/TNDN phải nộp cho doanh nghiệp, hộ kinh doanh và cá nhân kinh doanh có doanh thu năm không vượt quá 10 tỷ đồng';

export type SmeTaxReductionStatus =
  | 'ELIGIBLE'
  | 'REVENUE_EXCEEDED'
  | 'YEAR_NOT_APPLICABLE';

export interface SmeTaxReductionResult {
  annualRevenue: number;
  taxYear: number;
  status: SmeTaxReductionStatus;
  isEligible: boolean;
  eligibleYears: readonly number[];
  revenueThreshold: number;
  reductionRate: number;
  declarationFormVi: string;
  statutoryBasis: string;
  explanationVi: string;
}

/**
 * Evaluates the 30% CIT/PIT reduction for small & medium taxpayers under NĐ 398/2026/NĐ-CP.
 *
 * Rules:
 * - Kỳ tính thuế phải là 2026 hoặc 2027; ngoài các năm này guardrail trả YEAR_NOT_APPLICABLE.
 * - Doanh thu năm <= 10 tỷ đồng → ELIGIBLE: giảm 30% số thuế phải nộp
 *   (TNDN tính trên số thuế sau ưu đãi; kê khai Mẫu 01/02 NĐ 398/2026).
 * - Doanh thu năm vượt ngưỡng → REVENUE_EXCEEDED: mất quyền giảm, phải nộp bổ sung
 *   số thuế đã giảm theo Mẫu 03 NĐ 398/2026.
 *
 * @param annualRevenue Doanh thu năm của doanh nghiệp/hộ KD/cá nhân kinh doanh (VNĐ)
 * @param taxYear Kỳ tính thuế (năm dương lịch)
 */
export function evaluateSmeTaxReduction(
  annualRevenue: number,
  taxYear: number
): SmeTaxReductionResult {
  const revenue = Math.max(0, Number(annualRevenue) || 0);
  const year = Math.floor(Number(taxYear) || 0);

  if (!SME_TAX_REDUCTION_ELIGIBLE_YEARS.includes(year as 2026 | 2027)) {
    return {
      annualRevenue: revenue,
      taxYear: year,
      status: 'YEAR_NOT_APPLICABLE',
      isEligible: false,
      eligibleYears: SME_TAX_REDUCTION_ELIGIBLE_YEARS,
      revenueThreshold: SME_TAX_REDUCTION_REVENUE_THRESHOLD,
      reductionRate: SME_TAX_REDUCTION_RATE,
      declarationFormVi: '',
      statutoryBasis: STATUTORY_BASIS_SME_TAX_REDUCTION,
      explanationVi: `NĐ 398/2026/NĐ-CP chỉ áp dụng cho kỳ tính thuế 2026 và 2027. Kỳ tính thuế ${year} không thuộc diện áp dụng nên không được giảm 30% số thuế TNCN/TNDN phải nộp.`,
    };
  }

  if (revenue > SME_TAX_REDUCTION_REVENUE_THRESHOLD) {
    return {
      annualRevenue: revenue,
      taxYear: year,
      status: 'REVENUE_EXCEEDED',
      isEligible: false,
      eligibleYears: SME_TAX_REDUCTION_ELIGIBLE_YEARS,
      revenueThreshold: SME_TAX_REDUCTION_REVENUE_THRESHOLD,
      reductionRate: SME_TAX_REDUCTION_RATE,
      declarationFormVi: 'Mẫu 03 NĐ 398/2026/NĐ-CP',
      statutoryBasis: STATUTORY_BASIS_SME_TAX_REDUCTION,
      explanationVi: `CẢNH BÁO: Doanh thu năm ${year} là ${revenue.toLocaleString('vi-VN')} VNĐ, vượt ngưỡng 10.000.000.000 VNĐ quy định tại NĐ 398/2026/NĐ-CP → doanh nghiệp/hộ kinh doanh MẤT quyền giảm 30% số thuế TNCN/TNDN phải nộp và phải NỘP BỔ SUNG toàn bộ số thuế đã giảm theo Mẫu 03 NĐ 398/2026/NĐ-CP.`,
    };
  }

  return {
    annualRevenue: revenue,
    taxYear: year,
    status: 'ELIGIBLE',
    isEligible: true,
    eligibleYears: SME_TAX_REDUCTION_ELIGIBLE_YEARS,
    revenueThreshold: SME_TAX_REDUCTION_REVENUE_THRESHOLD,
    reductionRate: SME_TAX_REDUCTION_RATE,
    declarationFormVi: 'Mẫu 01/Mẫu 02 NĐ 398/2026/NĐ-CP',
    statutoryBasis: STATUTORY_BASIS_SME_TAX_REDUCTION,
    explanationVi: `Doanh thu năm ${year} là ${revenue.toLocaleString('vi-VN')} VNĐ, không vượt ngưỡng 10.000.000.000 VNĐ → được GIẢM 30% số thuế TNCN/TNDN phải nộp theo NĐ 398/2026/NĐ-CP (kỳ tính thuế 2026-2027; TNDN tính trên số thuế sau ưu đãi). Kê khai theo Mẫu 01/Mẫu 02 NĐ 398/2026/NĐ-CP.`,
  };
}

// =========================================================================
// 8. VAT 2% REDUCTION WINDOW GUARDRAIL (8% chỉ đến 31/12/2026)
//    NĐ 174/2025/NĐ-CP
// =========================================================================

/** Thuế suất GTGT giảm 2%: 8% (hộ KD phân phối/handmade hàng hóa: 0,8%) */
export const VAT_REDUCED_RATE = 0.08;

/** Thuế suất GTGT tiêu chuẩn khi hết cửa sổ giảm 2%: 10% (hộ KD hàng hóa: 1%) */
export const VAT_STANDARD_RATE = 0.10;

export const VAT_REDUCED_RATE_VALID_UNTIL = '2026-12-31';

export const STATUTORY_BASIS_VAT_RATE_REDUCTION =
  'NĐ 174/2025/NĐ-CP, áp dụng 2025-07-01 đến 2026-12-31: giảm 2% thuế suất GTGT (10% → 8%; hộ kinh doanh phân phối/handmade hàng hóa 1% → 0,8%)';

export interface VatReductionWindowResult {
  asOfDate: string;
  isWithinReductionWindow: boolean;
  applicableRate: number;
  householdBusinessGoodsRate: number;
  warningVi: string | null;
  statutoryBasis: string;
}

/**
 * Evaluates whether the 2% VAT reduction (8% rate) is still applicable at a given date.
 *
 * - NĐ 174/2025/NĐ-CP áp dụng từ 2025-07-01 đến 2026-12-31: thuế suất 8%
 *   (hộ KD phân phối/handmade hàng hóa 0,8%).
 * - Từ 2027-01-01: hết giảm 2%, quay về 10% (hộ KD hàng hóa 1%).
 */
export function evaluateVatReductionWindow(asOfDate: string): VatReductionWindowResult {
  const REDUCTION_START = '2025-07-01';
  const REDUCTION_END = VAT_REDUCED_RATE_VALID_UNTIL; // '2026-12-31'
  const withinWindow = asOfDate >= REDUCTION_START && asOfDate <= REDUCTION_END;

  if (withinWindow) {
    return {
      asOfDate,
      isWithinReductionWindow: true,
      applicableRate: VAT_REDUCED_RATE,
      householdBusinessGoodsRate: 0.008,
      warningVi: null,
      statutoryBasis: STATUTORY_BASIS_VAT_RATE_REDUCTION,
    };
  }

  const warningVi =
    asOfDate > REDUCTION_END
      ? `CẢNH BÁO CHUYỂN GIAI ĐOẠN: Từ 2027-01-01, NĐ 174/2025/NĐ-CP hết hiệu lực (chỉ áp dụng đến 2026-12-31), thuế suất GTGT quay về 10% (hộ kinh doanh phân phối/handmade hàng hóa từ 0,8% về 1%). Hóa đơn xuất từ 01/01/2027 KHÔNG được áp dụng thuế suất 8%.`
      : 'NĐ 174/2025/NĐ-CP chỉ có hiệu lực từ 2025-07-01; trước thời điểm này thuế suất GTGT tiêu chuẩn 10%.';

  return {
    asOfDate,
    isWithinReductionWindow: false,
    applicableRate: VAT_STANDARD_RATE,
    householdBusinessGoodsRate: 0.01,
    warningVi,
    statutoryBasis: STATUTORY_BASIS_VAT_RATE_REDUCTION,
  };
}

// =========================================================================
// 9. TIERED CIT 2026-2027 (LUẬT THUẾ TNDN 67/2025/QH15 ĐIỀU 10 + NĐ 398/2026)
// =========================================================================

export const CIT_TIER_1_REVENUE_CAP = 3_000_000_000;
export const CIT_TIER_2_REVENUE_CAP = 50_000_000_000;
export const CIT_TIER_1_RATE = 0.15;
export const CIT_TIER_2_RATE = 0.17;

export const STATUTORY_BASIS_TIERED_CIT_2025 =
  'Điều 10 Luật Thuế TNDN số 67/2025/QH15, Nghị định 320/2025/NĐ-CP & Thông tư 20/2026/TT-BTC (15% với tổng DT ≤ 3 tỷ; 17% với DT > 3–50 tỷ; 20% phổ thông) kết hợp NĐ 398/2026/NĐ-CP (giảm 30% số thuế TNDN phải nộp kỳ 2026–2027 cho DT ≤ 10 tỷ) và Luật 33/2026/QH16 (hiệu lực 01/01/2027)';

export interface TieredCit2026Input {
  annualRevenue: number;
  taxableIncome: number;
  taxYear?: number;
  isNewlyEstablishedSme3YrExempt?: boolean;
  otherCitIncentivesAmount?: number;
  isFormedBySplitExceeding10B?: boolean;
}

export interface TieredCit2026Result {
  annualRevenue: number;
  taxableIncome: number;
  taxYear: number;
  tierRate: 0.15 | 0.17 | 0.20;
  tierLabelVi: string;
  citBeforeReduction: number;
  otherCitIncentivesAmount: number;
  citAfterOtherIncentives: number;
  isNewlyEstablishedSme3YrExempt: boolean;
  isFormedBySplitExceeding10B: boolean;
  canElectRevenuePercentMethod2027: boolean;
  law33NoteVi: string | null;
  smeReduction: SmeTaxReductionResult;
  reductionAmount: number;
  finalCitPayable: number;
  statutoryBasis: string;
}

/**
 * Calculates Corporate Income Tax under tiered rates (15% / 17% / 20%, Law 67/2025 Art. 10),
 * 3-year newly established SME exemption & <=10B % revenue option (Law 33/2026/QH16),
 * and the 30% SME reduction for 2026-2027 (Decree 398/2026/ND-CP after other incentives & split anti-avoidance).
 */
export function calculateTieredCit2026(input: TieredCit2026Input): TieredCit2026Result {
  const annualRevenue = Math.max(0, Number(input.annualRevenue) || 0);
  const taxableIncome = Math.max(0, Number(input.taxableIncome) || 0);
  const taxYear = input.taxYear !== undefined ? Math.floor(Number(input.taxYear) || 0) : 2026;
  const isNewlyEstablishedSme3YrExempt = Boolean(input.isNewlyEstablishedSme3YrExempt);
  const isFormedBySplitExceeding10B = Boolean(input.isFormedBySplitExceeding10B);
  const canElectRevenuePercentMethod2027 = taxYear >= 2027 && annualRevenue <= 10_000_000_000;

  let tierRate: 0.15 | 0.17 | 0.20 = 0.20;
  let tierLabelVi = 'Thuế suất phổ thông 20% (Tổng doanh thu năm > 50 tỷ đồng)';

  if (annualRevenue <= CIT_TIER_1_REVENUE_CAP) {
    tierRate = 0.15;
    tierLabelVi = 'Thuế suất ưu đãi 15% (DN nhỏ có tổng doanh thu năm ≤ 3 tỷ đồng)';
  } else if (annualRevenue <= CIT_TIER_2_REVENUE_CAP) {
    tierRate = 0.17;
    tierLabelVi = 'Thuế suất ưu đãi 17% (DN vừa có tổng doanh thu năm > 3 tỷ đến 50 tỷ đồng)';
  }

  const citBeforeReduction = Math.round(taxableIncome * tierRate);
  let smeReduction = evaluateSmeTaxReduction(annualRevenue, taxYear);
  let otherCitIncentivesAmount = 0;
  let citAfterOtherIncentives: number;
  let reductionAmount = 0;
  let finalCitPayable: number;
  let law33NoteVi: string | null = null;

  if (isNewlyEstablishedSme3YrExempt) {
    citAfterOtherIncentives = 0;
    finalCitPayable = 0;
    law33NoteVi =
      'Luật số 33/2026/QH16 (hiệu lực 01/01/2027) & NQ 198/2025/QH15: Miễn 100% thuế TNDN trong 03 năm kể từ ngày cấp Giấy chứng nhận đăng ký doanh nghiệp lần đầu đối với doanh nghiệp nhỏ và vừa (DNNVV) thành lập mới.';
  } else {
    otherCitIncentivesAmount = Math.min(
      citBeforeReduction,
      Math.max(0, Math.round(Number(input.otherCitIncentivesAmount) || 0))
    );
    citAfterOtherIncentives = Math.max(0, citBeforeReduction - otherCitIncentivesAmount);

    if (isFormedBySplitExceeding10B && smeReduction.isEligible) {
      smeReduction = {
        ...smeReduction,
        status: 'REVENUE_EXCEEDED',
        isEligible: false,
        declarationFormVi: 'Mẫu 03 NĐ 398/2026/NĐ-CP',
        explanationVi:
          'CẢNH BÁO CHỐNG CHIA/TÁCH (NĐ 398/2026/NĐ-CP): Doanh nghiệp hình thành từ việc chia, tách doanh nghiệp sau thời điểm NQ 43/2026/QH16 có hiệu lực mà tổng doanh thu năm của các doanh nghiệp sau chia, tách vượt quá 10 tỷ đồng thì KHÔNG thuộc diện giảm 30% thuế TNDN.',
      };
    }

    reductionAmount = smeReduction.isEligible
      ? Math.round(citAfterOtherIncentives * SME_TAX_REDUCTION_RATE)
      : 0;
    finalCitPayable = Math.max(0, citAfterOtherIncentives - reductionAmount);

    if (canElectRevenuePercentMethod2027) {
      law33NoteVi =
        'Luật số 33/2026/QH16 (hiệu lực 01/01/2027): Doanh nghiệp có tổng doanh thu năm ≤ 10 tỷ đồng được quyền lựa chọn phương pháp tính thuế TNDN theo tỷ lệ % trên doanh thu hoặc theo phương pháp thông thường.';
    }
  }

  return {
    annualRevenue,
    taxableIncome,
    taxYear,
    tierRate,
    tierLabelVi,
    citBeforeReduction,
    otherCitIncentivesAmount,
    citAfterOtherIncentives,
    isNewlyEstablishedSme3YrExempt,
    isFormedBySplitExceeding10B,
    canElectRevenuePercentMethod2027,
    law33NoteVi,
    smeReduction,
    reductionAmount,
    finalCitPayable,
    statutoryBasis: STATUTORY_BASIS_TIERED_CIT_2025,
  };
}

/**
 * R&D Additional Deduction Engine
 * Law on Corporate Income Tax No. 67/2025/QH15 & Decree 320/2025/NĐ-CP
 * Effective: 01/10/2025 (Law), applicable for tax period 2025 onwards
 *
 * Rules:
 * - 200% for R&D projects approved by Ministry of Science and Technology (MOST) -> +100% additional
 * - 150% for other qualifying R&D expenses -> +50% additional
 * - Additional deduction is declared in the CIT DECREASE adjustment lines (Chỉ tiêu điều chỉnh giảm
 *   lợi nhuận trước thuế B11/B12/B12a trên Tờ khai QTT TNDN mẫu 03/TNDN), NOT in Chỉ tiêu B4
 *   (B4 is strictly for non-deductible add-backs).
 * - Decree 320/2025 no-loss cap: additional R&D deduction cannot push taxable income into a loss.
 */

export type RdProjectStatus = 'MOST_APPROVED' | 'OTHER_QUALIFYING' | 'NON_QUALIFYING';

export interface RdExpenseItem {
  id: string;
  descriptionVi: string;
  amount: number;
  projectStatus: RdProjectStatus;
  mostApprovalNumber?: string;
  mostApprovalDate?: string;
}

export interface RdDeductionOptions {
  /** Taxable profit before applying the extra R&D super-deduction (enforces ND 320/2025 no-loss cap). */
  profitBeforeRdAdditional?: number;
}

export interface RdDeductionResult {
  totalRdExpenses: number;
  mostApprovedExpenses: number;
  otherQualifyingExpenses: number;
  nonQualifyingExpenses: number;
  additionalDeduction200: number; // 100% additional (200% - 100%)
  additionalDeduction150: number; // 50% additional (150% - 100%)
  uncappedAdditionalDeduction: number;
  totalAdditionalDeduction: number;
  lossCapApplied: boolean;
  citDecreaseAdjustment: number; // Positive amount decreasing pre-tax taxable income on 03/TNDN (B11/B12/B12a)
  citDeclarationLineVi: string;
  /** @deprecated Dùng citDecreaseAdjustment & citDeclarationLineVi. B4 trên 03/TNDN là Điều chỉnh TĂNG. */
  citAdjustmentB4: number;
  statutoryBasis: string;
  explanationVi: string;
}

export const STATUTORY_BASIS_RD_DEDUCTION =
  'Luật Thuế TNDN số 67/2025/QH15 (Điều 14), Nghị định 320/2025/NĐ-CP (Điều 8-10) & Thông tư 20/2026/TT-BTC, hiệu lực từ 01/10/2025, áp dụng kỳ tính thuế 2025 trở đi';

export const CIT_RD_DECLARATION_LINE_VI =
  'Chỉ tiêu điều chỉnh giảm lợi nhuận trước thuế (B11/B12/B12a) trên Tờ khai QTT TNDN mẫu 03/TNDN (KHÔNG ghi vào Chỉ tiêu B4 — B4 dành cho điều chỉnh TĂNG chi phí không được trừ)';

export const RD_ADDITIONAL_RATE_MOST = 2.0; // 200%
export const RD_ADDITIONAL_RATE_OTHER = 1.5; // 150%

/**
 * Calculates R&D additional deduction per Law 67/2025 & Decree 320/2025,
 * enforcing the no-loss cap when profitBeforeRdAdditional is supplied.
 */
export function calculateRdAdditionalDeduction(
  expenses: RdExpenseItem[],
  options?: RdDeductionOptions
): RdDeductionResult {
  const validExpenses = expenses.filter((e) => e.amount > 0);

  const mostApprovedExpenses = validExpenses
    .filter((e) => e.projectStatus === 'MOST_APPROVED')
    .reduce((sum, e) => sum + e.amount, 0);

  const otherQualifyingExpenses = validExpenses
    .filter((e) => e.projectStatus === 'OTHER_QUALIFYING')
    .reduce((sum, e) => sum + e.amount, 0);

  const nonQualifyingExpenses = validExpenses
    .filter((e) => e.projectStatus === 'NON_QUALIFYING')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalRdExpenses = mostApprovedExpenses + otherQualifyingExpenses + nonQualifyingExpenses;

  const additionalDeduction200 = mostApprovedExpenses * (RD_ADDITIONAL_RATE_MOST - 1);
  const additionalDeduction150 = otherQualifyingExpenses * (RD_ADDITIONAL_RATE_OTHER - 1);
  const uncappedAdditionalDeduction = additionalDeduction200 + additionalDeduction150;

  let totalAdditionalDeduction = uncappedAdditionalDeduction;
  let lossCapApplied = false;

  if (options?.profitBeforeRdAdditional !== undefined) {
    const maxAllowed = Math.max(0, Number(options.profitBeforeRdAdditional) || 0);
    if (uncappedAdditionalDeduction > maxAllowed) {
      totalAdditionalDeduction = maxAllowed;
      lossCapApplied = true;
    }
  }

  const citDecreaseAdjustment = totalAdditionalDeduction;
  const citAdjustmentB4 = -totalAdditionalDeduction;

  const capNote = lossCapApplied
    ? `\n- Áp dụng giới hạn NĐ 320/2025 (không làm phát sinh lỗ từ khoản chi bổ sung): trần khấu trừ thêm còn ${formatCurrencyVnd(totalAdditionalDeduction)} (thay vì ${formatCurrencyVnd(uncappedAdditionalDeduction)}).`
    : '';

  const explanationVi = `
Theo Luật Thuế TNDN số 67/2025/QH15 (Điều 14), Nghị định 320/2025/NĐ-CP (Điều 8-10) và Thông tư 20/2026/TT-BTC:
- Dự án R&D được Bộ KHCN phê duyệt: khấu trừ thêm 100% (tổng 200%) → ${formatCurrencyVnd(mostApprovedExpenses)} x 100% = ${formatCurrencyVnd(additionalDeduction200)}
- Chi phí R&D đủ điều kiện khác: khấu trừ thêm 50% (tổng 150%) → ${formatCurrencyVnd(otherQualifyingExpenses)} x 50% = ${formatCurrencyVnd(additionalDeduction150)}
- Chi phí R&D không đủ điều kiện: chỉ khấu trừ bình thường 100%${capNote}

Tổng khấu trừ thêm R&D: ${formatCurrencyVnd(totalAdditionalDeduction)}
Kê khai trên Tờ khai 03/TNDN: ${CIT_RD_DECLARATION_LINE_VI} — số tiền điều chỉnh giảm: ${formatCurrencyVnd(citDecreaseAdjustment)}.
  `.trim();

  return {
    totalRdExpenses,
    mostApprovedExpenses,
    otherQualifyingExpenses,
    nonQualifyingExpenses,
    additionalDeduction200,
    additionalDeduction150,
    uncappedAdditionalDeduction,
    totalAdditionalDeduction,
    lossCapApplied,
    citDecreaseAdjustment,
    citDeclarationLineVi: CIT_RD_DECLARATION_LINE_VI,
    citAdjustmentB4,
    statutoryBasis: STATUTORY_BASIS_RD_DEDUCTION,
    explanationVi,
  };
}

function formatCurrencyVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + ' đ';
}

/**
 * Validates if an R&D project qualifies for additional deduction per Decree 320/2025.
 * Criteria (Điều 8 NĐ 320/2025):
 * 1. Project has clear R&D objectives, content, budget, timeline
 * 2. Conducted by enterprise with R&D capacity (personnel, facilities, equipment)
 * 3. Expenses directly serve R&D: personnel, materials, equipment depreciation, outsourcing, etc.
 * 4. Not including: land use rights, financial expenses, admin overhead, marketing
 */
export function validateRdProjectQualification(
  project: {
    hasMOSTApproval: boolean;
    personnelCost: number;
    materialCost: number;
    equipmentDepreciation: number;
    outsourcingCost: number;
    otherDirectCost: number;
    adminOverhead: number;
  }
): { qualifies: boolean; totalQualifying: number; reasonVi: string } {
  const qualifyingCosts =
    project.personnelCost +
    project.materialCost +
    project.equipmentDepreciation +
    project.outsourcingCost +
    project.otherDirectCost;
  const totalCosts = qualifyingCosts + project.adminOverhead;

  if (project.hasMOSTApproval) {
    return {
      qualifies: true,
      totalQualifying: totalCosts,
      reasonVi: 'Dự án R&D được Bộ KHCN phê duyệt - áp dụng khấu trừ 200% toàn bộ chi phí đủ điều kiện.',
    };
  }

  if (qualifyingCosts > 0) {
    return {
      qualifies: true,
      totalQualifying: qualifyingCosts,
      reasonVi:
        'Chi phí R&D đủ điều kiện (nhân sự, vật liệu, khấu hao thiết bị, thuê ngoài) - áp dụng khấu trừ 150%. Chi phí quản lý chung không được tính.',
    };
  }

  return {
    qualifies: false,
    totalQualifying: 0,
    reasonVi: 'Không có chi phí R&D trực tiếp đủ điều kiện theo Điều 8 Nghị định 320/2025/NĐ-CP.',
  };
}

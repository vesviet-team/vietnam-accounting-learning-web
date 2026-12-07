import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { STATUTES_REGISTRY } from '@/data/statutes-registry';
import { COA_CIRCULAR_99, CIRCULAR_99_KEY_HIGHLIGHTS } from '@/data/coa-circular-99';
import {
  getRegionalMinimumWage,
  calculateGrossToNetPit2026,
  calculateTieredCit2026,
} from '@/services/tax/tax-guardrails';
import { buildWebMcpTools } from '@/components/layout/WebMcpProvider';
import { TaxComplianceTools } from '@/components/voucher/TaxComplianceTools';
import { calculateEcommerceSellerTaxObligation } from '@/services/tax/ecommerce-tax';

const ROOT_DIR = process.cwd();

describe('Wave 4: 2027 Statutory Readiness & Q4-2026 Compliance Audit', () => {
  it('1. STATUTES_REGISTRY includes all 15 verified Q4-2026 and 01/01/2027 entries', () => {
    const expectedIds = [
      'LAW_33_2026_TAX',
      'ND_399_2026',
      'ND_293_2025',
      'TT_118_2026',
      'TT_152_2025',
      'ND_252_2026',
      'ND_310_2025',
      'ND_291_2026',
      'LAW_66_2025_SCT',
      'NQ_198_2025',
      'NQ_63_2026',
      'TT_30_2025',
      'LAW_74_2025_EMPLOYMENT',
      'TT_154_2026',
      'TT_172_2026',
    ] as const;

    for (const id of expectedIds) {
      expect(STATUTES_REGISTRY[id], `Missing statute ${id}`).toBeDefined();
    }

    expect(STATUTES_REGISTRY.LAW_33_2026_TAX.effectiveDate).toBe('2027-01-01');
    expect(STATUTES_REGISTRY.ND_399_2026.effectiveDate).toBe('2027-01-01');
    expect(STATUTES_REGISTRY.ND_293_2025.status).toBe('EXPIRING_SOON');
    expect(STATUTES_REGISTRY.TT_118_2026.effectiveDate).toBe('2027-01-01');
    expect(STATUTES_REGISTRY.TT_172_2026.effectiveDate).toBe('2027-02-01');
  });

  it('2. getRegionalMinimumWage and calculateGrossToNetPit2026 apply ND 293/2025 (2026) and ND 399/2026 + Law 74/2025 (2027) BHTN caps', () => {
    const r2026 = getRegionalMinimumWage('I', '2026-08-01');
    expect(r2026.monthlyMinWage).toBe(5_310_000);
    expect(r2026.bhtnCap).toBe(106_200_000);
    expect(r2026.maxUnemploymentBenefit).toBe(26_550_000);

    const r2027I = getRegionalMinimumWage('I', '2027-01-01');
    const r2027II = getRegionalMinimumWage('II', '2027-01-01');
    const r2027III = getRegionalMinimumWage('III', '2027-01-01');
    const r2027IV = getRegionalMinimumWage('IV', '2027-01-01');

    expect(r2027I.monthlyMinWage).toBe(5_700_000);
    expect(r2027I.bhtnCap).toBe(114_000_000);
    expect(r2027I.maxUnemploymentBenefit).toBe(28_500_000);

    expect(r2027II.monthlyMinWage).toBe(5_080_000);
    expect(r2027II.bhtnCap).toBe(101_600_000);
    expect(r2027III.monthlyMinWage).toBe(4_450_000);
    expect(r2027III.bhtnCap).toBe(89_000_000);
    expect(r2027IV.monthlyMinWage).toBe(4_040_000);
    expect(r2027IV.bhtnCap).toBe(80_800_000);

    const high2026 = calculateGrossToNetPit2026({
      monthlyGrossSalary: 130_000_000,
      dependents: 0,
      asOfDate: '2026-08-01',
      wageRegion: 'I',
    });
    expect(high2026.bhtnCap).toBe(106_200_000);
    expect(high2026.bhtnBase).toBe(106_200_000);
    expect(high2026.bhtnCap).not.toBe(99_200_000);

    const high2027 = calculateGrossToNetPit2026({
      monthlyGrossSalary: 130_000_000,
      dependents: 0,
      asOfDate: '2027-01-01',
      wageRegion: 'I',
    });
    expect(high2027.bhtnCap).toBe(114_000_000);
    expect(high2027.bhtnBase).toBe(114_000_000);
    expect(high2027.maxUnemploymentBenefit).toBe(28_500_000);
    expect(high2027.employeeInsuranceTotal).toBe(
      Math.round(50_600_000 * 0.095 + 114_000_000 * 0.01)
    );
  });

  it('3. calculateTieredCit2026 supports Law 33/2026 SME 3-year exemption, post-incentive order, split anti-avoidance & <=10B % revenue option', () => {
    const exempt3Yr = calculateTieredCit2026({
      annualRevenue: 2_500_000_000,
      taxableIncome: 600_000_000,
      taxYear: 2027,
      isNewlyEstablishedSme3YrExempt: true,
    });
    expect(exempt3Yr.finalCitPayable).toBe(0);
    expect(exempt3Yr.law33NoteVi).toContain('33/2026/QH16');

    const postIncentive = calculateTieredCit2026({
      annualRevenue: 8_000_000_000,
      taxableIncome: 1_000_000_000,
      taxYear: 2026,
      otherCitIncentivesAmount: 70_000_000,
    });
    expect(postIncentive.citBeforeReduction).toBe(170_000_000);
    expect(postIncentive.citAfterOtherIncentives).toBe(100_000_000);
    expect(postIncentive.reductionAmount).toBe(30_000_000);
    expect(postIncentive.finalCitPayable).toBe(70_000_000);

    const splitOver10B = calculateTieredCit2026({
      annualRevenue: 8_000_000_000,
      taxableIncome: 1_000_000_000,
      taxYear: 2026,
      isFormedBySplitExceeding10B: true,
    });
    expect(splitOver10B.smeReduction.isEligible).toBe(false);
    expect(splitOver10B.smeReduction.declarationFormVi).toContain('Mẫu 03');
    expect(splitOver10B.reductionAmount).toBe(0);
    expect(splitOver10B.finalCitPayable).toBe(170_000_000);

    const year2027Option = calculateTieredCit2026({
      annualRevenue: 9_000_000_000,
      taxableIncome: 1_000_000_000,
      taxYear: 2027,
    });
    expect(year2027Option.canElectRevenuePercentMethod2027).toBe(true);
    expect(year2027Option.law33NoteVi).toContain('tỷ lệ % trên doanh thu');
  });

  it('4. COA_CIRCULAR_99 has 162 entries, includes TK 1383, documents license-fee abolition & major-repair rule, and integrates with WebMCP', async () => {
    expect(COA_CIRCULAR_99).toHaveLength(162);

    const tk1383 = COA_CIRCULAR_99.find((a) => a.code === '1383');
    expect(tk1383).toBeDefined();
    expect(tk1383?.parentCode).toBe('138');
    expect(tk1383?.level).toBe(2);

    const tk3338 = COA_CIRCULAR_99.find((a) => a.code === '3338');
    expect(tk3338?.description).toContain('198/2025/QH15');

    const majorRepairHighlight = CIRCULAR_99_KEY_HIGHLIGHTS.find(
      (h) => h.id === 'tt99-no-major-repair-accrual'
    );
    expect(majorRepairHighlight).toBeDefined();
    expect(majorRepairHighlight?.summaryVi).toContain('1383');

    const tools = buildWebMcpTools('CIRCULAR_99', 'tax');
    const lookupTool = tools.find((t) => t.name === 'lookup_vn_coa')!;
    const lookup1383 = (await lookupTool.execute({ code: '1383', regime: 'CIRCULAR_99' })) as {
      found: boolean;
      account: { code: string } | null;
    };
    expect(lookup1383.found).toBe(true);
    expect(lookup1383.account?.code).toBe('1383');

    const stateTool = tools.find((t) => t.name === 'get_accounting_workspace_state')!;
    const state = (await stateTool.execute({})) as {
      statutorySnapshotDate: string;
      upcoming2027Statutes: string[];
    };
    expect(state.statutorySnapshotDate).toBe('2026-12-04');
    expect(state.upcoming2027Statutes).toEqual(
      expect.arrayContaining(['LAW_33_2026_TAX', 'ND_399_2026', 'TT_118_2026'])
    );
  });

  it('5. TaxComplianceTools renders 2027 rollover radar and updates PIT region/year and CIT Law 33/2026 controls live', () => {
    render(<TaxComplianceTools />);

    const radar = screen.getByTestId('rollover-2027-radar');
    expect(radar).toBeInTheDocument();
    expect(radar).toHaveTextContent('30/12/2026');
    expect(radar).toHaveTextContent('31/12/2026');
    expect(radar).toHaveTextContent('01/01/2027');

    // Switch to PIT tab -> switch period to 2027-01-01 & keep Region I
    fireEvent.click(screen.getByTestId('tool-tab-pit'));
    fireEvent.change(screen.getByTestId('pit-period-select'), { target: { value: '2027-01-01' } });
    expect(screen.getByTestId('pit-region-select')).toBeInTheDocument();
    expect(screen.getByTestId('pit-bhtn-cap')).toHaveTextContent('114.000.000');

    // Switch to CIT tab -> toggle Law 33/2026 & split anti-avoidance checkboxes
    fireEvent.click(screen.getByTestId('tool-tab-cit'));
    const sme3YrCheckbox = screen.getByTestId('cit-newly-established-sme');
    const splitCheckbox = screen.getByTestId('cit-post-split-over-10b');

    fireEvent.click(sme3YrCheckbox);
    expect(screen.getByTestId('cit-final-payable')).toHaveTextContent('0 đ');
    expect(screen.getByTestId('cit-law33-note')).toHaveTextContent('33/2026/QH16');

    fireEvent.click(sme3YrCheckbox);
    fireEvent.click(splitCheckbox);
    expect(screen.getByTestId('cit-sme-reduction')).toHaveTextContent('0 đ');
    expect(screen.getByTestId('cit-final-payable')).toHaveTextContent('170.000.000');
  });

  it('6. Regression checks: zero stale 4.960.000 minimum wage in TaxComplianceTools and zero abolished 20M license-fee question in milestone-10', () => {
    const toolsSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'components', 'voucher', 'TaxComplianceTools.tsx'),
      'utf-8'
    );
    expect(toolsSource).not.toContain('4_960_000');
    expect(toolsSource).not.toContain('4960000');
    expect(toolsSource).not.toContain('4.960.000');

    const milestone10Source = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'data', 'milestone-tests', 'milestone-10.ts'),
      'utf-8'
    );
    expect(milestone10Source).not.toContain('nộp thuế môn bài');
  });

  it('7. Post-audit statutory fixes: dynamic VoucherInspector threshold, VoucherCard 5M, llms-full dependent income cap, LessonReader, module-06 & ND 141/2026 compliance', () => {
    const voucherCardSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'components', 'curriculum', 'VoucherCard.tsx'),
      'utf-8'
    );
    expect(voucherCardSource).not.toContain('20.000.000 VNĐ (TT 69/2025');
    expect(voucherCardSource).toContain('5.000.000 VNĐ');

    const voucherInspectorSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'components', 'workbench', 'VoucherInspector.tsx'),
      'utf-8'
    );
    expect(voucherInspectorSource).toContain('nonCashCheck.threshold');
    expect(voucherInspectorSource).not.toContain('Thanh toán Tiền mặt &ge; 20 Triệu');

    const llmsFullSource = fs.readFileSync(path.join(ROOT_DIR, 'public', 'llms-full.txt'), 'utf-8');
    expect(llmsFullSource).not.toContain('deduction <= 3,000,000');
    expect(llmsFullSource).toContain('income <= 3,000,000');

    const lessonReaderSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'components', 'curriculum', 'LessonReader.tsx'),
      'utf-8'
    );
    expect(lessonReaderSource).toContain('áp dụng quy định hiện hành 2026–2027 (Thông tư 99/2025/TT-BTC');

    const module06Source = fs.readFileSync(
      path.join(ROOT_DIR, 'src', 'data', 'curriculum', 'module-06.ts'),
      'utf-8'
    );
    expect(module06Source).toContain('từ 5 triệu đồng trở lên');

    const household300m = calculateEcommerceSellerTaxObligation(
      [
        {
          platform: 'SHOPEE',
          sellerType: 'HOUSEHOLD_BUSINESS',
          sellerName: 'HKD Dưới 1 Tỷ',
          grossRevenue: 300_000_000,
          platformFee: 30_000_000,
          netRevenue: 270_000_000,
          vatRate: 1,
          vatAmount: 3_000_000,
          pitRate: 0.5,
          pitAmount: 1_500_000,
          transactionDate: '2026-09-15',
          invoiceNumber: 'INV-300M',
        },
      ],
      '09/2026',
      { name: 'HKD Dưới 1 Tỷ', type: 'HOUSEHOLD_BUSINESS' }
    );
    expect(household300m.isPlatformCompliant).toBe(true);
    expect(household300m.discrepancies).toHaveLength(0);
  });
});

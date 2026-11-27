import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import {
  STATUTES_REGISTRY,
  getStatute,
  EDUCATIONAL_SIMULATION_DISCLAIMER_VI,
} from '@/data/statutes-registry';
import {
  evaluateNonCashRuleByDate,
  calculateGrossToNetPit2026,
  calculateProgressivePit2026,
  SOCIAL_INSURANCE_REFERENCE_LEVEL_H1_2026,
  SOCIAL_INSURANCE_REFERENCE_LEVEL_H2_2026,
} from '@/services/tax/tax-guardrails';
import { calculateRdAdditionalDeduction } from '@/services/tax/rd-deduction';
import {
  generateBalanceSheet,
  generateCashFlowStatement,
} from '@/services/financial-statements';
import { TaxComplianceTools } from '@/components/voucher/TaxComplianceTools';
import { VoucherInspector } from '@/components/workbench/VoucherInspector';
import { FinancialStatementsView } from '@/components/workbench/FinancialStatementsView';

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe('WAVE 0 — REGULATORY INTEGRITY & DOMAIN INVARIANTS', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');

  it('1. Statutes registry exposes canonical 2025-2026 statutory metadata', () => {
    expect(Object.keys(STATUTES_REGISTRY).length).toBeGreaterThanOrEqual(20);
    expect(getStatute('TT_99_2025')?.status).toBe('ACTIVE');
    expect(getStatute('TT_200_2014')?.status).toBe('SUPERSEDED');
    expect(getStatute('ND_254_2026')?.replaces).toContain('ND_70_2025');
    expect(getStatute('LAW_109_2025_PIT')?.effectiveDate).toBe('2026-07-01');
  });

  it('2. Source code has zero nested regex-replacement artifacts (thay thế...thay thế)', () => {
    const files = collectSourceFiles(srcRoot);
    const offenders: string[] = [];
    for (const fp of files) {
      const content = fs.readFileSync(fp, 'utf8');
      if (/thay thế.*thay thế|thay TT.*thay TT|\(thay.*\(thay/i.test(content)) {
        offenders.push(path.relative(srcRoot, fp));
      }
    }
    expect(offenders).toEqual([]);
  });

  it('3. Curriculum/test data & components have zero raw LaTeX delimiters ($\\ge$ / $\\le$)', () => {
    const dirs = [path.join(srcRoot, 'data'), path.join(srcRoot, 'components')];
    const offenders: string[] = [];
    for (const dir of dirs) {
      for (const fp of collectSourceFiles(dir)) {
        const content = fs.readFileSync(fp, 'utf8');
        if (/\$\\(ge|le|equiv|times)\$/.test(content)) {
          offenders.push(path.relative(srcRoot, fp));
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('4. Active data modules contain zero stale primary citations to 14/2008/QH12 or 38/2019/QH14', () => {
    const dataFiles = collectSourceFiles(path.join(srcRoot, 'data')).filter(
      (fp) => !fp.endsWith('statutes-registry.ts')
    );
    const offenders: string[] = [];
    for (const fp of dataFiles) {
      const content = fs.readFileSync(fp, 'utf8');
      if (/14\/2008\/QH12|38\/2019\/QH14/.test(content)) {
        offenders.push(path.relative(srcRoot, fp));
      }
    }
    expect(offenders).toEqual([]);
  });

  it('5. Date-aware non-cash threshold enforces 5M from 2025-07-01 and preserves 20M before 2025-07-01', () => {
    const cash15mIn2026 = evaluateNonCashRuleByDate(15_000_000, 'CASH', '15/03/2026');
    expect(cash15mIn2026.threshold).toBe(5_000_000);
    expect(cash15mIn2026.isViolated).toBe(true);
    expect(cash15mIn2026.vatCreditable).toBe(false);
    expect(cash15mIn2026.citDeductible).toBe(false);

    const cash4mIn2026 = evaluateNonCashRuleByDate(4_400_000, 'CASH', '15/03/2026');
    expect(cash4mIn2026.isViolated).toBe(false);
    expect(cash4mIn2026.vatCreditable).toBe(true);

    const cash15mInEarly2025 = evaluateNonCashRuleByDate(15_000_000, 'CASH', '2025-06-30');
    expect(cash15mInEarly2025.threshold).toBe(20_000_000);
    expect(cash15mInEarly2025.isViolated).toBe(false);
  });

  it('6. Progressive 5-bracket PIT + BHXH reference level matches exact 2026 payroll math (30M gross, 1 dep -> 257,500 PIT / 26,592,500 net)', () => {
    const res = calculateGrossToNetPit2026({
      monthlyGrossSalary: 30_000_000,
      dependents: 1,
      asOfDate: '2026-08-15',
    });

    expect(res.referenceLevel).toBe(SOCIAL_INSURANCE_REFERENCE_LEVEL_H2_2026);
    expect(res.bhxhBhytCap).toBe(50_600_000);
    expect(res.employeeInsuranceTotal).toBe(3_150_000);
    expect(res.totalFamilyDeduction).toBe(21_700_000);
    expect(res.taxableMonthlyIncome).toBe(5_150_000);
    expect(res.pitAmount).toBe(257_500);
    expect(res.netSalary).toBe(26_592_500);

    // Check H1 2026 cap (2.34M x 20 = 46.8M) vs H2 2026 cap (2.53M x 20 = 50.6M)
    const highEarnerH1 = calculateGrossToNetPit2026({
      monthlyGrossSalary: 60_000_000,
      dependents: 0,
      asOfDate: '2026-03-01',
    });
    expect(highEarnerH1.referenceLevel).toBe(SOCIAL_INSURANCE_REFERENCE_LEVEL_H1_2026);
    expect(highEarnerH1.bhxhBhytBase).toBe(46_800_000);

    // Multi-bracket 5-tier check: 40M taxable -> 10M*5% + 20M*10% + 10M*20% = 4,500,000
    expect(calculateProgressivePit2026(40_000_000).pitAmount).toBe(4_500_000);
  });

  it('7. R&D super-deduction declares on 03/TNDN B11/B12/B12a and caps at profitBeforeRdAdditional', () => {
    const res = calculateRdAdditionalDeduction(
      [{ id: '1', descriptionVi: 'R&D', amount: 5_000_000_000, projectStatus: 'MOST_APPROVED' }],
      { profitBeforeRdAdditional: 2_000_000_000 }
    );
    expect(res.citDeclarationLineVi).toContain('B11/B12/B12a');
    expect(res.lossCapApplied).toBe(true);
    expect(res.citDecreaseAdjustment).toBe(2_000_000_000);
  });

  it('8. B01-DN TT99 keeps Mã 312 for customer advances (TK 131 credit) separate from TK 332 dividends payable and reconciles with B03-DN', () => {
    const ledgerTT99 = {
      '112': { accountCode: '112', closingDebit: 700_000_000, closingCredit: 0, debitTotal: 700_000_000, creditTotal: 0 },
      '215': { accountCode: '215', closingDebit: 300_000_000, closingCredit: 0, debitTotal: 300_000_000, creditTotal: 0 },
      '131': { accountCode: '131', closingDebit: 0, closingCredit: 120_000_000, debitTotal: 0, creditTotal: 120_000_000 },
      '332': { accountCode: '332', closingDebit: 0, closingCredit: 80_000_000, debitTotal: 0, creditTotal: 80_000_000 },
      '411': { accountCode: '411', closingDebit: 0, closingCredit: 800_000_000, debitTotal: 0, creditTotal: 800_000_000 },
    };

    const b01 = generateBalanceSheet(ledgerTT99, 'TT99');
    expect(b01.isBalanced).toBe(true);
    expect(b01.assets.totalAssets).toBe(1_000_000_000);
    expect(b01.resources.liabilities.items['312']).toBe(120_000_000);
    expect(b01.resources.liabilities.items['332']).toBe(80_000_000);

    const b03 = generateCashFlowStatement(ledgerTT99, 'Năm 2026', 'TT99');
    expect(b03.isReconciledWithB01).toBe(true);
    expect(b03.reconciliationDiscrepancy).toBe(0);
  });

  it('9. Educational disclaimer banner renders and no TODO leaks appear in TaxComplianceTools', () => {
    const { container } = render(<TaxComplianceTools />);
    expect(screen.getByTestId('educational-disclaimer-banner')).toHaveTextContent(
      EDUCATIONAL_SIMULATION_DISCLAIMER_VI
    );
    expect(container.textContent).not.toMatch(/TODO/i);
    cleanup();

    render(<VoucherInspector currentRegime="CIRCULAR_99" />);
    expect(screen.getByTestId('educational-disclaimer-banner')).toHaveTextContent(
      EDUCATIONAL_SIMULATION_DISCLAIMER_VI
    );
    cleanup();

    render(<FinancialStatementsView currentRegime="CIRCULAR_99" />);
    expect(screen.getByTestId('educational-disclaimer-banner')).toHaveTextContent(
      EDUCATIONAL_SIMULATION_DISCLAIMER_VI
    );
  });
});

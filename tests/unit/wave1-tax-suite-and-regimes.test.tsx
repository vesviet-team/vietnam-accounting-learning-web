import { describe, it, expect, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import {
  calculateTieredCit2026,
  calculateGrossToNetPit2026,
} from '@/services/tax/tax-guardrails';
import { TaxComplianceTools } from '@/components/voucher/TaxComplianceTools';
import { Journalizer, PRACTICE_SCENARIOS } from '@/components/workbench/Journalizer';
import { SCENARIO_HINTS } from '@/data/socratic-hints';
import { ensureAccountsLoaded } from '@/data/coa-service';
import { generateBalanceSheet, DAY_27_CLOSING_DATASET } from '@/services/financial-statements';
import { FinancialStatementsView } from '@/components/workbench/FinancialStatementsView';

describe('Wave 1: Tax Compliance Suite 2026–2027 & 4-Regime Parity (TT 99 & TT 58)', () => {
  beforeAll(async () => {
    await ensureAccountsLoaded('CIRCULAR_99');
    await ensureAccountsLoaded('CIRCULAR_58');
  });

  it('calculateTieredCit2026 enforces 15%/17%/20% Law 67/2025 + ND 398/2026 30% reduction and 10B clawback boundary', () => {
    const tier1 = calculateTieredCit2026({
      annualRevenue: 2_500_000_000,
      taxableIncome: 500_000_000,
      taxYear: 2026,
    });
    expect(tier1.tierRate).toBe(0.15);
    expect(tier1.citBeforeReduction).toBe(75_000_000);
    expect(tier1.smeReduction.isEligible).toBe(true);
    expect(tier1.reductionAmount).toBe(22_500_000);
    expect(tier1.finalCitPayable).toBe(52_500_000);

    const exact10B = calculateTieredCit2026({
      annualRevenue: 10_000_000_000,
      taxableIncome: 1_000_000_000,
      taxYear: 2026,
    });
    expect(exact10B.tierRate).toBe(0.17);
    expect(exact10B.citBeforeReduction).toBe(170_000_000);
    expect(exact10B.smeReduction.isEligible).toBe(true);
    expect(exact10B.reductionAmount).toBe(51_000_000);
    expect(exact10B.finalCitPayable).toBe(119_000_000);

    const over10B = calculateTieredCit2026({
      annualRevenue: 10_000_000_001,
      taxableIncome: 1_000_000_000,
      taxYear: 2027,
    });
    expect(over10B.tierRate).toBe(0.17);
    expect(over10B.smeReduction.status).toBe('REVENUE_EXCEEDED');
    expect(over10B.smeReduction.declarationFormVi).toContain('Mẫu 03');
    expect(over10B.reductionAmount).toBe(0);
    expect(over10B.finalCitPayable).toBe(170_000_000);

    const largeFirm = calculateTieredCit2026({
      annualRevenue: 60_000_000_000,
      taxableIncome: 5_000_000_000,
      taxYear: 2026,
    });
    expect(largeFirm.tierRate).toBe(0.2);
    expect(largeFirm.finalCitPayable).toBe(1_000_000_000);

    const year2028 = calculateTieredCit2026({
      annualRevenue: 5_000_000_000,
      taxableIncome: 500_000_000,
      taxYear: 2028,
    });
    expect(year2028.smeReduction.status).toBe('YEAR_NOT_APPLICABLE');
    expect(year2028.reductionAmount).toBe(0);
  });

  it('TaxComplianceTools renders all 6 tabs and computes live PIT, CIT, VAT 2027 & FCT TT 89/2026', () => {
    render(<TaxComplianceTools />);

    expect(screen.getByTestId('tool-tab-ecommerce')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-rd')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-pit')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-cit')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-vat')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-fct')).toBeInTheDocument();

    // PIT tab
    fireEvent.click(screen.getByTestId('tool-tab-pit'));
    expect(screen.getByTestId('pit-calculator')).toBeInTheDocument();
    const expectedPit = calculateGrossToNetPit2026({
      monthlyGrossSalary: 30_000_000,
      dependents: 1,
      asOfDate: '2026-07-01',
    });
    expect(
      Number(screen.getByTestId('pit-tax-payable').textContent?.replace(/[^\d]/g, ''))
    ).toBe(expectedPit.pitAmount);

    // CIT tab
    fireEvent.click(screen.getByTestId('tool-tab-cit'));
    expect(screen.getByTestId('cit-tiered-calculator')).toBeInTheDocument();
    expect(screen.getByTestId('cit-tier-rate')).toHaveTextContent('17%');
    expect(screen.getByTestId('cit-final-payable')).toHaveTextContent('119.000.000');

    // VAT tab: switches from 8% in 2026 to 10% warning on 2027-01-01
    fireEvent.click(screen.getByTestId('tool-tab-vat'));
    expect(screen.getByTestId('vat-applicable-rate')).toHaveTextContent('8%');
    fireEvent.change(screen.getByTestId('vat-date-input'), { target: { value: '2027-01-01' } });
    expect(screen.getByTestId('vat-applicable-rate')).toHaveTextContent('10%');
    expect(screen.getByTestId('vat-2027-warning')).toBeInTheDocument();

    // FCT tab: switches contract type NET -> GROSS
    fireEvent.click(screen.getByTestId('tool-tab-fct'));
    expect(screen.getByTestId('fct-calculator')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('fct-contract-type'), { target: { value: 'GROSS' } });
    expect(screen.getByTestId('fct-total-payable')).toHaveTextContent('9.750.000');
  });

  it('Journalizer includes 4 balanced TT 99/2025 scenarios with 3-tier Socratic hints', () => {
    const tt99Ids = ['scen-tt99-215', 'scen-tt99-2414', 'scen-tt99-332', 'scen-tt99-82112'];
    for (const id of tt99Ids) {
      const scen = PRACTICE_SCENARIOS.find((s) => s.id === id);
      expect(scen).toBeDefined();
      expect(SCENARIO_HINTS[id]?.hints).toHaveLength(3);
    }

    render(<Journalizer currentRegime="CIRCULAR_99" />);
    fireEvent.click(screen.getByText(/Tài sản sinh học \(TT 99\/2025\)/i));
    expect(screen.getByText(/Bút toán đã CÂN ĐỐI/i)).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText('Mã TK')[0]).toHaveValue('215');
  });

  it('supports TT58 B01-DNSN/B02-DNSN balance invariance, 11-ledger guide & % revenue exemption banner', () => {
    const b01 = generateBalanceSheet(DAY_27_CLOSING_DATASET, 'TT58');
    expect(b01.circular).toBe('TT58');
    expect(b01.isBalanced).toBe(true);
    expect(b01.assets.totalAssets).toBe(b01.resources.totalResources);

    render(<FinancialStatementsView currentRegime="CIRCULAR_58" />);
    expect(screen.getByTestId('tt58-ledgers-guide')).toBeInTheDocument();
    expect(screen.queryByTestId('subtab-b03')).not.toBeInTheDocument();
    expect(screen.getAllByText(/B01-DNSN/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByTestId('tt58-method-revenue-pct'));
    expect(screen.getByTestId('tt58-bctc-exempt-banner')).toBeInTheDocument();
  });
});

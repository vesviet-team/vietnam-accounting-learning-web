import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildWebMcpTools } from '@/components/layout/WebMcpProvider';
import { calculateForeignContractorTax } from '@/services/tax/tax-guardrails';

const ROOT_DIR = process.cwd();

describe('Wave 3: Executable WebMCP Tools, PDPL 91/2025 & SSoT Governance', () => {
  it('executes WebMCP lookup_vn_coa across all 4 circulars including TT 99 TK 215 and TT 58', async () => {
    const tools = buildWebMcpTools('CIRCULAR_99', 'coa');
    expect(tools.map((t) => t.name)).toEqual([
      'lookup_vn_coa',
      'validate_tax_voucher_2026',
      'calculate_fct_89_2026',
      'calculate_fct_103',
      'get_accounting_workspace_state',
    ]);

    const coaTool = tools.find((t) => t.name === 'lookup_vn_coa')!;
    const tk215 = (await coaTool.execute({ code: '215', regime: 'CIRCULAR_99' })) as {
      found: boolean;
      account: { code: string; nameVi: string } | null;
    };
    expect(tk215.found).toBe(true);
    expect(tk215.account?.code).toBe('215');

    const tt58 = (await coaTool.execute({ code: '511', regime: 'CIRCULAR_58' })) as {
      found: boolean;
      account: { code: string } | null;
    };
    expect(tt58.found).toBe(true);
    expect(tt58.account?.code).toBe('511');
  });

  it('executes validate_tax_voucher_2026 (date-aware 5M vs 20M + vendor 04) and FCT tools matching engine', async () => {
    const tools = buildWebMcpTools('CIRCULAR_99', 'voucher');
    const voucherTool = tools.find((t) => t.name === 'validate_tax_voucher_2026')!;

    const breach2026 = (await voucherTool.execute({
      totalAmount: 6_000_000,
      paymentMethod: 'CASH',
      invoiceDate: '2026-03-01',
    })) as { overallVatCreditable: boolean; overallCitDeductible: boolean };
    expect(breach2026.overallVatCreditable).toBe(false);
    expect(breach2026.overallCitDeductible).toBe(false);

    const legacy2025 = (await voucherTool.execute({
      totalAmount: 6_000_000,
      paymentMethod: 'CASH',
      invoiceDate: '2025-05-01',
    })) as { overallVatCreditable: boolean; overallCitDeductible: boolean };
    expect(legacy2025.overallVatCreditable).toBe(true);
    expect(legacy2025.overallCitDeductible).toBe(true);

    const status04 = (await voucherTool.execute({
      totalAmount: 2_000_000,
      paymentMethod: 'CASH',
      invoiceDate: '2026-08-01',
      vendorTaxStatus: '04',
    })) as { overallVatCreditable: boolean; overallCitDeductible: boolean };
    expect(status04.overallVatCreditable).toBe(false);
    expect(status04.overallCitDeductible).toBe(false);

    const fct89 = tools.find((t) => t.name === 'calculate_fct_89_2026')!;
    const fct103 = tools.find((t) => t.name === 'calculate_fct_103')!;
    const expectedNet = calculateForeignContractorTax({
      contractAmount: 90_250_000,
      contractType: 'NET',
    });
    expect(await fct89.execute({ contractAmount: 90_250_000, contractType: 'NET' })).toEqual(expectedNet);
    expect(await fct103.execute({ contractAmount: 90_250_000, contractType: 'NET' })).toEqual(expectedNet);

    const stateTool = tools.find((t) => t.name === 'get_accounting_workspace_state')!;
    const state = (await stateTool.execute({})) as { currentRegime: string; activeTab: string };
    expect(state.currentRegime).toBe('CIRCULAR_99');
    expect(state.activeTab).toBe('voucher');
  });

  it('llms.txt, llms-full.txt & README stay synchronized with 156 TT200 accounts, c30-4 consolidation & archived report banners', () => {
    const llms = fs.readFileSync(path.join(ROOT_DIR, 'public', 'llms.txt'), 'utf-8');
    const llmsFull = fs.readFileSync(path.join(ROOT_DIR, 'public', 'llms-full.txt'), 'utf-8');
    const readme = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf-8');

    expect(llms).toContain('156 accounts');
    expect(llms).not.toContain('154 accounts');
    expect(llms).toContain('91/2025/QH15');
    expect(llmsFull).toContain('156 accounts');
    expect(llmsFull).toContain('c30-1..c30-4');
    expect(llmsFull).not.toContain('c30-5');
    expect(readme).toContain('91/2025/QH15');
    expect(readme).toContain('162');

    const archivedReports = [
      '2026-11-13-regulatory-research-and-index.md',
      'evaluation-report.md',
      'vietnam_accounting_audit_and_review_report.md',
    ];
    for (const file of archivedReports) {
      const text = fs.readFileSync(path.join(ROOT_DIR, 'reports', file), 'utf-8');
      expect(text).toContain('[ARCHIVED — Historical Snapshot');
    }
  });
});

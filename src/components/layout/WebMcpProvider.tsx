import { useEffect, type FC } from 'react';
import { AccountingRegime } from '@/types/coa';
import {
  findAccountByCode,
  searchAccounts,
  ensureAccountsLoaded,
} from '@/data/coa-service';
import {
  evaluateNonCashRuleByDate,
  evaluateVendorTaxStatus,
  calculateForeignContractorTax,
  type VendorTaxStatusCode,
} from '@/services/tax/tax-guardrails';

interface WebMcpProviderProps {
  currentRegime: AccountingRegime;
  activeTab: string;
}

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args?: Record<string, unknown>) => Promise<unknown> | unknown;
}

declare global {
  interface Navigator {
    modelContext?: {
      provideContext?: (context: Record<string, unknown>) => void;
      registerTool?: (tool: {
        name: string;
        description: string;
        inputSchema: Record<string, unknown>;
        execute?: (args: Record<string, unknown>) => Promise<unknown> | unknown;
      }) => void;
    };
  }
}

const VALID_REGIMES: ReadonlySet<AccountingRegime> = new Set([
  'CIRCULAR_99',
  'CIRCULAR_58',
  'CIRCULAR_200',
  'CIRCULAR_133',
]);

function normalizeRegime(raw: unknown, fallback: AccountingRegime): AccountingRegime {
  if (typeof raw === 'string' && VALID_REGIMES.has(raw as AccountingRegime)) {
    return raw as AccountingRegime;
  }
  return fallback;
}

const SUPPORTED_CIRCULARS = [
  '99/2025/TT-BTC',
  '58/2026/TT-BTC',
  '200/2014/TT-BTC',
  '133/2016/TT-BTC',
] as const;

/**
 * Builds read-only executable WebMCP tool definitions backed by the platform's
 * live COA service and 2026 tax compliance engines.
 */
export function buildWebMcpTools(
  currentRegime: AccountingRegime,
  activeTab: string
): WebMcpToolDefinition[] {
  const executeFct = (args: Record<string, unknown> = {}) => {
    const contractAmount = Math.max(0, Number(args.contractAmount) || 0);
    const contractType = String(args.contractType || 'NET').toUpperCase() === 'GROSS' ? 'GROSS' : 'NET';
    const citRate = args.citRate !== undefined ? Number(args.citRate) : 0.05;
    const vatRate = args.vatRate !== undefined ? Number(args.vatRate) : 0.05;

    return calculateForeignContractorTax({
      contractAmount,
      contractType,
      citRate: Number.isFinite(citRate) ? citRate : 0.05,
      vatRate: Number.isFinite(vatRate) ? vatRate : 0.05,
    });
  };

  return [
    {
      name: 'lookup_vn_coa',
      description:
        'Lookup Vietnamese Chart of Accounts across Circular 99/2025, 58/2026, 200/2014, and 133/2016',
      inputSchema: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          query: { type: 'string' },
          regime: {
            type: 'string',
            enum: ['CIRCULAR_99', 'CIRCULAR_58', 'CIRCULAR_200', 'CIRCULAR_133'],
          },
        },
        required: ['code'],
      },
      execute: async (args = {}) => {
        const regime = normalizeRegime(args.regime, currentRegime);
        await ensureAccountsLoaded(regime);
        const code = typeof args.code === 'string' ? args.code.trim() : '';
        const query = typeof args.query === 'string' ? args.query.trim() : code;
        const account = code ? findAccountByCode(code, regime) : undefined;
        const matches = query ? searchAccounts(query, regime).slice(0, 10) : [];
        return {
          regime,
          query,
          found: Boolean(account),
          account: account || null,
          matches,
        };
      },
    },
    {
      name: 'validate_tax_voucher_2026',
      description:
        'Validate date-aware non-cash payment thresholds (5M VAT Law 48/2024 & ND 320/2025 vs 20M legacy) and vendor tax status (00/03/04)',
      inputSchema: {
        type: 'object',
        properties: {
          totalAmount: { type: 'number' },
          paymentMethod: { type: 'string' },
          invoiceDate: { type: 'string' },
          vendorTaxCode: { type: 'string' },
          vendorTaxStatus: { type: 'string', enum: ['00', '03', '04'] },
        },
      },
      execute: (args = {}) => {
        const totalAmount = Math.max(0, Number(args.totalAmount) || 0);
        const paymentMethod = typeof args.paymentMethod === 'string' ? args.paymentMethod : 'CASH';
        const invoiceDate = typeof args.invoiceDate === 'string' && args.invoiceDate.trim() ? args.invoiceDate : '2026-03-01';
        const nonCash = evaluateNonCashRuleByDate(totalAmount, paymentMethod, invoiceDate);

        const rawStatus = typeof args.vendorTaxStatus === 'string' ? args.vendorTaxStatus : undefined;
        const vendorCheck =
          rawStatus === '00' || rawStatus === '03' || rawStatus === '04'
            ? evaluateVendorTaxStatus(
                typeof args.vendorTaxCode === 'string' ? args.vendorTaxCode : '0300000000',
                rawStatus as VendorTaxStatusCode
              )
            : null;

        return {
          invoiceDate,
          nonCash,
          vendorCheck,
          overallVatCreditable: nonCash.vatCreditable && (vendorCheck ? vendorCheck.vatCreditable : true),
          overallCitDeductible: nonCash.citDeductible && (vendorCheck ? vendorCheck.citDeductible : true),
        };
      },
    },
    {
      name: 'calculate_fct_89_2026',
      description:
        'Calculate Foreign Contractor Tax (FCT) GROSS/NET under Circular 89/2026/TT-BTC (effective 01/07/2026, replacing Circular 103/2014/TT-BTC)',
      inputSchema: {
        type: 'object',
        properties: {
          contractAmount: { type: 'number' },
          contractType: { type: 'string', enum: ['NET', 'GROSS'] },
          citRate: { type: 'number' },
          vatRate: { type: 'number' },
        },
      },
      execute: executeFct,
    },
    {
      name: 'calculate_fct_103',
      description:
        'Backwards-compatible alias for calculate_fct_89_2026 (Circular 89/2026/TT-BTC effective 01/07/2026 replacing TT 103/2014/TT-BTC)',
      inputSchema: {
        type: 'object',
        properties: {
          contractAmount: { type: 'number' },
          contractType: { type: 'string', enum: ['NET', 'GROSS'] },
          citRate: { type: 'number' },
          vatRate: { type: 'number' },
        },
      },
      execute: executeFct,
    },
    {
      name: 'get_accounting_workspace_state',
      description: 'Inspect active regime and workspace tab',
      inputSchema: { type: 'object', properties: {} },
      execute: () => ({
        app: 'vietnam-accounting-learning-web',
        currentRegime,
        activeTab,
        supportedCirculars: SUPPORTED_CIRCULARS,
        statutorySnapshotDate: '2026-12-04',
        upcoming2027Statutes: [
          'LAW_33_2026_TAX',
          'ND_399_2026',
          'TT_118_2026',
          'TT_101_2026',
          'LAW_66_2025_SCT',
          'TT_154_2026',
        ],
      }),
    },
  ];
}

export const WebMcpProvider: FC<WebMcpProviderProps> = ({ currentRegime, activeTab }) => {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (navigator.modelContext) {
      if (typeof navigator.modelContext.provideContext === 'function') {
        navigator.modelContext.provideContext({
          app: 'vietnam-accounting-learning-web',
          mcpVersion: '2026-07-28',
          currentRegime,
          activeTab,
          supportedCirculars: SUPPORTED_CIRCULARS,
          discovery: {
            authMd: '/auth.md',
            serverCard: '/.well-known/mcp/server-card.json',
            agentCard: '/.well-known/agent-card.json',
            apiCatalog: '/.well-known/api-catalog',
            llmsTxt: '/llms.txt',
          },
        });
      }
      if (typeof navigator.modelContext.registerTool === 'function') {
        const tools = buildWebMcpTools(currentRegime, activeTab);
        for (const tool of tools) {
          navigator.modelContext.registerTool(tool);
        }
      }
    }
  }, [currentRegime, activeTab]);

  return null;
};

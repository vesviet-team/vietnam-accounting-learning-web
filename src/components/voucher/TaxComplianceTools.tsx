import { useMemo, useState, type FC, type ReactNode } from 'react';
import {
  Calculator,
  Store,
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  Scale,
  FileWarning,
  Info,
  Landmark,
  Wallet,
  Building2,
  Percent,
  Globe2,
} from 'lucide-react';
import {
  calculateEcommerceSellerTaxObligation,
  reconcileSellerWithPlatform,
  STATUTORY_BASIS_ECOMMERCE_TAX,
  STATUTORY_BASIS_HOUSEHOLD_BUSINESS_THRESHOLD,
  HOUSEHOLD_BUSINESS_TAX_CODE_THRESHOLD,
  RECONCILIATION_VARIANCE_THRESHOLD_PERCENT,
  type SellerType,
  type EcommerceTransaction,
} from '@/services/tax/ecommerce-tax';
import {
  calculateRdAdditionalDeduction,
  STATUTORY_BASIS_RD_DEDUCTION,
  type RdProjectStatus,
} from '@/services/tax/rd-deduction';
import {
  STANDARD_CIT_RATE,
  calculateGrossToNetPit2026,
  calculateTieredCit2026,
  evaluateVatReductionWindow,
  calculateForeignContractorTax,
  PIT_5_BRACKETS_2026,
  getRegionalMinimumWage,
  type WageRegion,
} from '@/services/tax/tax-guardrails';
import { EducationalDisclaimerBanner } from '@/components/common/EducationalDisclaimerBanner';

/**
 * PHẦN 1a — E-Commerce Tax Inspector
 * Dùng pure functions của src/services/tax/ecommerce-tax.ts (không copy logic).
 *
 * PHẦN 1b — R&D Deduction Calculator
 * Dùng calculateRdAdditionalDeduction của src/services/tax/rd-deduction.ts.
 */

// Thuế suất TNDN phổ thông 20% — tham số do engine tax-guardrails cung cấp (STANDARD_CIT_RATE).
// Lưu ý: DN có tổng DT <= 3 tỷ (15%) hoặc > 3 đến 50 tỷ (17%) theo Điều 10 Luật 67/2025/QH15.
export const STATUTORY_BASIS_CIT_RATE_20 =
  'Thuế suất thuế TNDN phổ thông 20% theo Điều 10 Luật Thuế TNDN số 67/2025/QH15 & Nghị định 320/2025/NĐ-CP (ưu đãi 15% với DT ≤ 3 tỷ; 17% với DT > 3–50 tỷ) — tham số STANDARD_CIT_RATE của engine tax-guardrails';

// Ngưỡng chênh lệch 5% là tham số kiểm soát trọng yếu nội bộ (không phải tỷ lệ luật định cứng).
export const RECONCILIATION_THRESHOLD_NOTE =
  `Ngưỡng chênh lệch ${RECONCILIATION_VARIANCE_THRESHOLD_PERCENT}% là tham số kiểm soát trọng yếu nội bộ phục vụ đối chiếu số liệu sàn (không phải tỷ lệ cố định trong văn bản pháp luật; doanh nghiệp tùy chỉnh theo quy chế kiểm soát nội bộ).`;

function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + ' đ';
}

function StatutoryBasisNote({ text, testId }: { text: string; testId?: string }) {
  return (
    <div
      data-testid={testId}
      className="mt-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start space-x-2"
    >
      <Landmark className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
      <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
        <span className="font-bold text-slate-700 dark:text-slate-200">Căn cứ pháp lý: </span>
        {text}
      </p>
    </div>
  );
}

function ResultRow({
  label,
  value,
  emphasized,
  testId,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
  testId?: string;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2 px-3 rounded-lg ${
        emphasized
          ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800'
          : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800'
      }`}
    >
      <span className="text-xs text-slate-600 dark:text-slate-300">{label}</span>
      <span
        data-testid={testId}
        className={`font-mono font-bold text-sm ${emphasized ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-100'}`}
      >
        {value}
      </span>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
      />
      {hint && <span className="block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}

function parseAmount(raw: string): number {
  if (!raw.trim()) return 0;
  const n = Number(raw);
  if (Number.isNaN(n) || n < 0 || !Number.isFinite(n)) return NaN;
  return n;
}

interface EcommerceFormState {
  sellerType: SellerType;
  grossRevenue: string;
  platformFee: string;
  vatWithheld: string;
  pitWithheld: string;
  enterpriseTaxableIncome: string;
  declaredRevenue: string;
  platformReportedRevenue: string;
}

const EMPTY_ECOMMERCE_FORM: EcommerceFormState = {
  sellerType: 'HOUSEHOLD_BUSINESS',
  grossRevenue: '',
  platformFee: '',
  vatWithheld: '',
  pitWithheld: '',
  enterpriseTaxableIncome: '',
  declaredRevenue: '',
  platformReportedRevenue: '',
};

const EcommerceInspector: FC = () => {
  const [form, setForm] = useState<EcommerceFormState>(EMPTY_ECOMMERCE_FORM);
  const update = (patch: Partial<EcommerceFormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const computed = useMemo(() => {
    const gross = parseAmount(form.grossRevenue);
    const fee = parseAmount(form.platformFee);
    const vat = parseAmount(form.vatWithheld);
    const pit = parseAmount(form.pitWithheld);
    const taxableIncome = parseAmount(form.enterpriseTaxableIncome);
    const declared = parseAmount(form.declaredRevenue);
    const platformReported = parseAmount(form.platformReportedRevenue);

    const anyNegativeInvalid = [gross, fee, vat, pit, taxableIncome, declared, platformReported].some(
      (n) => Number.isNaN(n)
    );
    if (anyNegativeInvalid) {
      return { error: 'Số liệu nhập vào phải là số không âm hợp lệ. Vui lòng kiểm tra lại các ô nhập liệu.' };
    }
    if (fee > gross) {
      return { error: 'Phí sàn không được lớn hơn doanh thu gộp. Vui lòng kiểm tra lại.' };
    }

    const hasRevenueInput = gross > 0 || declared > 0 || platformReported > 0;
    if (!hasRevenueInput) return { empty: true as const };

    const transaction: EcommerceTransaction = {
      platform: 'SHOPEE',
      sellerType: form.sellerType,
      sellerName: form.sellerType === 'ENTERPRISE' ? 'Doanh nghiệp trên sàn TMĐT' : 'Hộ kinh doanh trên sàn TMĐT',
      grossRevenue: gross,
      platformFee: fee,
      netRevenue: gross - fee,
      vatRate: 0,
      vatAmount: vat,
      pitAmount: pit,
      transactionDate: '',
    };

    const obligation = calculateEcommerceSellerTaxObligation(
      [transaction],
      '11/2026',
      {
        name: form.sellerType === 'ENTERPRISE' ? 'Doanh nghiệp trên sàn TMĐT' : 'Hộ kinh doanh trên sàn TMĐT',
        type: form.sellerType,
      },
      form.sellerType === 'ENTERPRISE' ? { enterpriseTaxableIncome: taxableIncome } : undefined
    );

    const reconciliation =
      declared > 0 || platformReported > 0
        ? reconcileSellerWithPlatform(declared, platformReported)
        : null;

    return { obligation, reconciliation };
  }, [form]);

  const obligation = 'obligation' in computed ? computed.obligation : null;
  const reconciliation = 'reconciliation' in computed ? computed.reconciliation : null;

  return (
    <div className="space-y-5" data-testid="ecommerce-tax-inspector">
      {/* Form input */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Store className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Inspector Thuế Người Bán Trên Sàn TMĐT
          </h3>
        </div>

        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 w-fit">
          <button
            type="button"
            data-testid="seller-type-household"
            onClick={() => update({ sellerType: 'HOUSEHOLD_BUSINESS' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              form.sellerType === 'HOUSEHOLD_BUSINESS'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Hộ kinh doanh / cá nhân
          </button>
          <button
            type="button"
            data-testid="seller-type-enterprise"
            onClick={() => update({ sellerType: 'ENTERPRISE' })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              form.sellerType === 'ENTERPRISE'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Doanh nghiệp
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldInput
            label="Doanh thu gộp trên sàn (VNĐ)"
            value={form.grossRevenue}
            onChange={(v) => update({ grossRevenue: v })}
            placeholder="VD: 1200000000"
            hint="Doanh thu gộp trước khi trừ phí sàn"
          />
          <FieldInput
            label="Phí sàn TMĐT (VNĐ)"
            value={form.platformFee}
            onChange={(v) => update({ platformFee: v })}
            placeholder="VD: 50000000"
          />
          <FieldInput
            label="Thuế GTGT sàn đã khấu trừ (VNĐ)"
            value={form.vatWithheld}
            onChange={(v) => update({ vatWithheld: v })}
            hint="NĐ 117/2025: sàn khấu trừ, khai & nộp thay"
          />
          {form.sellerType === 'HOUSEHOLD_BUSINESS' ? (
            <FieldInput
              label="Thuế TNCN sàn đã khấu trừ (VNĐ)"
              value={form.pitWithheld}
              onChange={(v) => update({ pitWithheld: v })}
            />
          ) : (
            <FieldInput
              label="Thu nhập chịu thuế TNDN (VNĐ)"
              value={form.enterpriseTaxableIncome}
              onChange={(v) => update({ enterpriseTaxableIncome: v })}
              hint="CIT = thu nhập chịu thuế × 20% (KHÔNG tính trên doanh thu)"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <FieldInput
            label="Doanh thu tự khai báo (VNĐ)"
            value={form.declaredRevenue}
            onChange={(v) => update({ declaredRevenue: v })}
            hint="Đối chiếu với dữ liệu sàn khi quyết toán"
          />
          <FieldInput
            label="Doanh thu sàn báo cáo (VNĐ)"
            value={form.platformReportedRevenue}
            onChange={(v) => update({ platformReportedRevenue: v })}
          />
        </div>
      </div>

      {/* Error state */}
      {'error' in computed && computed.error && (
        <div
          data-testid="ecommerce-error-state"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 flex items-start space-x-2"
        >
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-800 dark:text-rose-200">{computed.error}</p>
        </div>
      )}

      {/* Empty state */}
      {'empty' in computed && computed.empty && (
        <div
          data-testid="ecommerce-empty-state"
          className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
        >
          <Info className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Nhập doanh thu sàn để xem nghĩa vụ thuế
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Kết quả gồm: khấu trừ của sàn (NĐ 117/2025), ngưỡng 1 tỷ của hộ kinh doanh (NĐ 141/2026
            sửa NĐ 68/2026) và CIT 20% cho doanh nghiệp — mỗi kết luận kèm căn cứ pháp lý.
          </p>
        </div>
      )}

      {/* Results */}
      {obligation && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3" data-testid="ecommerce-results">
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Kết quả nghĩa vụ thuế (kỳ 11/2026)
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <ResultRow label="Doanh thu gộp" value={formatVnd(obligation.totalGrossRevenue)} testId="ecom-gross-revenue" />
            <ResultRow label="Phí sàn TMĐT" value={formatVnd(obligation.totalPlatformFee)} />
            <ResultRow label="Doanh thu ròng" value={formatVnd(obligation.totalNetRevenue)} testId="ecom-net-revenue" />
            <ResultRow label="GTGT sàn đã khấu trừ & nộp thay" value={formatVnd(obligation.vatWithheldByPlatform)} />
            {form.sellerType === 'HOUSEHOLD_BUSINESS' && (
              <ResultRow label="TNCN sàn đã khấu trừ & nộp thay" value={formatVnd(obligation.pitWithheldByPlatform)} />
            )}
            <ResultRow
              label="Tổng thuế sàn đã nộp thay (Cổng thuế điện tử TMĐT)"
              value={formatVnd(obligation.totalTaxRemittedByPlatform)}
            />
            {form.sellerType === 'ENTERPRISE' && (
              <ResultRow
                label="TNDN tự khai = thu nhập chịu thuế × 20%"
                value={formatVnd(obligation.citSelfDeclared)}
                emphasized
                testId="ecom-cit-self-declared"
              />
            )}
          </div>

          {/* Statutory basis per conclusion */}
          <StatutoryBasisNote text={STATUTORY_BASIS_ECOMMERCE_TAX} testId="ecom-basis-nd117" />
          {form.sellerType === 'ENTERPRISE' && (
            <StatutoryBasisNote text={STATUTORY_BASIS_CIT_RATE_20} testId="ecom-basis-cit-rate" />
          )}
          {obligation.totalGrossRevenue > HOUSEHOLD_BUSINESS_TAX_CODE_THRESHOLD &&
            form.sellerType === 'HOUSEHOLD_BUSINESS' && (
              <div data-testid="ecom-threshold-warning" className="space-y-1">
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 flex items-start space-x-2">
                  <FileWarning className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-900 dark:text-amber-200">
                    Doanh thu vượt ngưỡng {formatVnd(HOUSEHOLD_BUSINESS_TAX_CODE_THRESHOLD)}/năm — bắt buộc
                    đăng ký mã số thuế, không chịu GTGT/TNCN theo tỷ lệ % trên doanh thu.
                  </p>
                </div>
                <StatutoryBasisNote
                  text={STATUTORY_BASIS_HOUSEHOLD_BUSINESS_THRESHOLD}
                  testId="ecom-basis-nd141"
                />
              </div>
            )}

          {obligation.discrepancies.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-1" data-testid="ecom-discrepancies">
              {obligation.discrepancies.map((d, i) => (
                <p key={i} className="text-[11px] text-amber-900 dark:text-amber-200 flex items-start space-x-1.5">
                  <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                  <span>{d}</span>
                </p>
              ))}
            </div>
          )}

          {/* Reconciliation */}
          {reconciliation && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2" data-testid="ecom-reconciliation">
              <div className="flex items-center space-x-2">
                {reconciliation.reconciled ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Đối chiếu doanh thu tự khai vs dữ liệu sàn —{' '}
                  {reconciliation.reconciled ? 'KHỚP' : 'LỆCH'}
                </span>
              </div>
              <ResultRow label="Chênh lệch" value={formatVnd(reconciliation.variance)} />
              <ResultRow
                label="Tỷ lệ chênh lệch"
                value={`${reconciliation.variancePercent.toFixed(1)}%`}
                testId="ecom-variance-percent"
              />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {reconciliation.explanationVi}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {RECONCILIATION_THRESHOLD_NOTE}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface RdFormState {
  mostApproved: string;
  otherQualifying: string;
  nonQualifying: string;
  profitBeforeRdAdditional: string;
}

const EMPTY_RD_FORM: RdFormState = {
  mostApproved: '',
  otherQualifying: '',
  nonQualifying: '',
  profitBeforeRdAdditional: '',
};

const RdDeductionCalculator: FC = () => {
  const [form, setForm] = useState<RdFormState>(EMPTY_RD_FORM);
  const update = (patch: Partial<RdFormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const computed = useMemo(() => {
    const most = parseAmount(form.mostApproved);
    const other = parseAmount(form.otherQualifying);
    const non = parseAmount(form.nonQualifying);
    const hasProfitInput = form.profitBeforeRdAdditional.trim() !== '';
    const profitCap = hasProfitInput ? parseAmount(form.profitBeforeRdAdditional) : undefined;
    if ([most, other, non].some((n) => Number.isNaN(n)) || (profitCap !== undefined && Number.isNaN(profitCap))) {
      return { error: 'Chi phí nhập vào phải là số không âm hợp lệ. Vui lòng kiểm tra lại.' };
    }
    if (most === 0 && other === 0 && non === 0) return { empty: true as const };

    const items = [
      { id: 'rd-most', descriptionVi: 'Chi phí dự án R&D được Bộ KHCN phê duyệt', amount: most, projectStatus: 'MOST_APPROVED' as RdProjectStatus },
      { id: 'rd-other', descriptionVi: 'Chi phí R&D đủ điều kiện khác', amount: other, projectStatus: 'OTHER_QUALIFYING' as RdProjectStatus },
      { id: 'rd-non', descriptionVi: 'Chi phí không đủ điều kiện khấu trừ thêm', amount: non, projectStatus: 'NON_QUALIFYING' as RdProjectStatus },
    ];

    return {
      result: calculateRdAdditionalDeduction(
        items,
        profitCap !== undefined ? { profitBeforeRdAdditional: profitCap } : undefined
      ),
    };
  }, [form]);

  return (
    <div className="space-y-5" data-testid="rd-deduction-calculator">
      {/* Form input */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <FlaskConical className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Máy Tính Khấu Trừ R&D (200% / 150%) khi Quyết toán TNDN
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FieldInput
            label="Chi phí dự án được Bộ KHCN phê duyệt (VNĐ)"
            value={form.mostApproved}
            onChange={(v) => update({ mostApproved: v })}
            placeholder="VD: 5000000000"
            hint="Khấu trừ 200% (thêm 100%)"
          />
          <FieldInput
            label="Chi phí R&D đủ điều kiện khác (VNĐ)"
            value={form.otherQualifying}
            onChange={(v) => update({ otherQualifying: v })}
            hint="Khấu trừ 150% (thêm 50%)"
          />
          <FieldInput
            label="Chi phí không đủ điều kiện (VNĐ)"
            value={form.nonQualifying}
            onChange={(v) => update({ nonQualifying: v })}
            hint="Chỉ khấu trừ bình thường 100%"
          />
          <FieldInput
            label="Lợi nhuận trước trừ thêm R&D (Tùy chọn)"
            value={form.profitBeforeRdAdditional}
            onChange={(v) => update({ profitBeforeRdAdditional: v })}
            placeholder="VD: 3000000000"
            hint="Kiểm tra trần không tạo lỗ NĐ 320/2025"
          />
        </div>
      </div>

      {'error' in computed && computed.error && (
        <div
          data-testid="rd-error-state"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 flex items-start space-x-2"
        >
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-800 dark:text-rose-200">{computed.error}</p>
        </div>
      )}

      {'empty' in computed && computed.empty && (
        <div
          data-testid="rd-empty-state"
          className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
        >
          <Info className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Nhập chi phí R&D để xem mức khấu trừ thêm
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Kết quả gồm: chi phí gốc, mức giảm thu nhập chịu thuế (khấu trừ thêm), số thuế TNDN tiết
            kiệm (× 20%) và vị trí kê khai Chỉ tiêu Điều chỉnh giảm (B11/B12/B12a) trên Tờ khai 03/TNDN.
          </p>
        </div>
      )}

      {'result' in computed && computed.result && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3" data-testid="rd-results">
          {(() => {
            const r = computed.result!;
            const citSaved = r.totalAdditionalDeduction * STANDARD_CIT_RATE;
            return (
              <>
                <div className="grid grid-cols-1 gap-2">
                  <ResultRow label="Tổng chi phí R&D nhập vào (chi phí gốc)" value={formatVnd(r.totalRdExpenses)} testId="rd-total-expenses" />
                  <ResultRow label="— Trong đó: dự án Bộ KHCN phê duyệt (200%)" value={formatVnd(r.mostApprovedExpenses)} />
                  <ResultRow label="— Trong đó: R&D đủ điều kiện khác (150%)" value={formatVnd(r.otherQualifyingExpenses)} />
                  <ResultRow
                    label="Mức giảm thu nhập chịu thuế (khấu trừ thêm)"
                    value={formatVnd(r.totalAdditionalDeduction)}
                    emphasized
                    testId="rd-additional-deduction"
                  />
                  <ResultRow
                    label={`Số thuế TNDN tiết kiệm (khấu trừ thêm × ${STANDARD_CIT_RATE * 100}%)`}
                    value={formatVnd(citSaved)}
                    emphasized
                    testId="rd-cit-saved"
                  />
                </div>

                {r.lossCapApplied && (
                  <div
                    data-testid="rd-loss-cap-warning"
                    className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-[11px] text-amber-900 dark:text-amber-200"
                  >
                    <strong>Áp dụng trần không gây lỗ (NĐ 320/2025):</strong> Mức khấu trừ bổ sung gốc là{' '}
                    {formatVnd(r.uncappedAdditionalDeduction)}, được giới hạn còn{' '}
                    {formatVnd(r.totalAdditionalDeduction)} để không làm doanh nghiệp rơi vào trạng thái lỗ tính thuế.
                  </div>
                )}

                <div
                  className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/80 space-y-1"
                  data-testid="rd-b4-reference"
                >
                  <p className="text-xs font-bold text-purple-900 dark:text-purple-200">
                    Kê khai tại Chỉ tiêu Điều chỉnh giảm (B11/B12/B12a) — Tờ khai 03/TNDN
                  </p>
                  <p className="text-[11px] text-purple-800 dark:text-purple-300 leading-relaxed">
                    Điều chỉnh giảm thu nhập chịu thuế: {formatVnd(r.citDecreaseAdjustment)}. KHÔNG kê khai vào Chỉ tiêu B4
                    (B4 dành cho chi phí không được trừ làm TĂNG thu nhập chịu thuế). Phần khấu trừ thêm chỉ điều chỉnh
                    trên tờ khai 03/TNDN, không ghi thêm bút toán vào sổ kế toán — khớp Lộ trình học module-08, bài c24-6.
                  </p>
                </div>

                <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] whitespace-pre-wrap font-sans text-slate-600 dark:text-slate-300 leading-relaxed">
                  {r.explanationVi}
                </pre>

                <StatutoryBasisNote text={STATUTORY_BASIS_RD_DEDUCTION} testId="rd-basis-law67" />
                <StatutoryBasisNote text={STATUTORY_BASIS_CIT_RATE_20} testId="rd-basis-cit-rate" />
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};

type TaxToolKey = 'ecommerce' | 'rd' | 'pit' | 'cit' | 'vat' | 'fct';

const PitGrossToNetCalculator: FC = () => {
  const [grossSalary, setGrossSalary] = useState('30000000');
  const [dependents, setDependents] = useState('1');
  const [periodDate, setPeriodDate] = useState<'2026-03-01' | '2026-07-01' | '2027-01-01'>('2026-07-01');
  const [wageRegion, setWageRegion] = useState<WageRegion>('I');

  const regionWageInfo = useMemo(
    () => getRegionalMinimumWage(wageRegion, periodDate),
    [wageRegion, periodDate]
  );

  const computed = useMemo(() => {
    const gross = parseAmount(grossSalary);
    const deps = parseAmount(dependents);
    if (Number.isNaN(gross) || Number.isNaN(deps)) {
      return { error: 'Thu nhập và số người phụ thuộc phải là số không âm hợp lệ.' };
    }
    if (gross === 0) return { empty: true as const };
    return {
      result: calculateGrossToNetPit2026({
        monthlyGrossSalary: gross,
        dependents: deps,
        asOfDate: periodDate,
        wageRegion,
      }),
    };
  }, [grossSalary, dependents, periodDate, wageRegion]);

  return (
    <div className="space-y-5" data-testid="pit-calculator">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Wallet className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Tính Lương Gross &rarr; Net &amp; Thuế TNCN 5 Bậc (Luật 109/2025 &amp; NĐ 399/2026)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FieldInput
            label="Lương Gross tháng (VNĐ)"
            value={grossSalary}
            onChange={setGrossSalary}
            placeholder="VD: 30000000"
          />
          <FieldInput
            label="Số người phụ thuộc"
            value={dependents}
            onChange={setDependents}
            hint="6.200.000đ/người/tháng (cả năm 2026–2027)"
          />
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Giai đoạn BHXH &amp; LTTV
            </span>
            <select
              data-testid="pit-period-select"
              value={periodDate}
              onChange={(e) =>
                setPeriodDate(e.target.value as '2026-03-01' | '2026-07-01' | '2027-01-01')
              }
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              <option value="2026-07-01">01/07–31/12/2026 (MTC 2,53tr NĐ 161 · LTTV NĐ 293/2025)</option>
              <option value="2027-01-01">Từ 01/01/2027 (MTC 2,53tr · LTTV mới NĐ 399/2026)</option>
              <option value="2026-03-01">01/01–30/06/2026 (MTC 2,34tr · LTTV NĐ 293/2025)</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Vùng lương tối thiểu (BHTN)
            </span>
            <select
              data-testid="pit-region-select"
              value={wageRegion}
              onChange={(e) => setWageRegion(e.target.value as WageRegion)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              <option value="I">Vùng I ({formatVnd(getRegionalMinimumWage('I', periodDate).monthlyMinWage)})</option>
              <option value="II">Vùng II ({formatVnd(getRegionalMinimumWage('II', periodDate).monthlyMinWage)})</option>
              <option value="III">Vùng III ({formatVnd(getRegionalMinimumWage('III', periodDate).monthlyMinWage)})</option>
              <option value="IV">Vùng IV ({formatVnd(getRegionalMinimumWage('IV', periodDate).monthlyMinWage)})</option>
            </select>
            <span className="block text-[11px] text-slate-400">
              Trần BHTN 20× = {formatVnd(regionWageInfo.bhtnCap)} · Trần TCTN 5× = {formatVnd(regionWageInfo.maxUnemploymentBenefit)}
            </span>
          </label>
        </div>
      </div>

      {'error' in computed && computed.error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-xs text-rose-800 dark:text-rose-200">
          {computed.error}
        </div>
      )}

      {'result' in computed && computed.result && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="grid grid-cols-1 gap-2">
            <ResultRow
              label={`BHXH/BHYT/BHTN NLĐ đóng (10,5% · Trần BHXH/BHYT 20× MTC = ${formatVnd(computed.result.bhxhBhytCap)})`}
              value={formatVnd(computed.result.employeeInsuranceTotal)}
              testId="pit-employee-insurance"
            />
            <ResultRow
              label={`Trần lương đóng BHTN 20× Vùng ${computed.result.wageRegion} (Trần hưởng TCTN 5× = ${formatVnd(computed.result.maxUnemploymentBenefit)})`}
              value={formatVnd(computed.result.bhtnCap)}
              testId="pit-bhtn-cap"
            />
            <ResultRow
              label={`Tổng giảm trừ gia cảnh (15,5tr bản thân + ${computed.result.dependents} NPT × 6,2tr)`}
              value={formatVnd(computed.result.totalFamilyDeduction)}
              testId="pit-family-deduction"
            />
            <ResultRow
              label="Thu nhập tính thuế tháng"
              value={formatVnd(computed.result.taxableMonthlyIncome)}
              testId="pit-taxable-income"
            />
            <ResultRow
              label="Thuế TNCN phải nộp (Biểu 5 bậc)"
              value={formatVnd(computed.result.pitAmount)}
              testId="pit-tax-payable"
            />
            <ResultRow
              label="Lương Net thực nhận"
              value={formatVnd(computed.result.netSalary)}
              emphasized
              testId="pit-net-salary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-y border-slate-200 dark:border-slate-700">
                  <th className="py-2 px-3 text-left">Bậc (Luật 109/2025)</th>
                  <th className="py-2 px-3 text-right">Ngưỡng đến</th>
                  <th className="py-2 px-3 text-right">Thuế suất</th>
                  <th className="py-2 px-3 text-right">Thu nhập tính bậc</th>
                  <th className="py-2 px-3 text-right">Thuế từng bậc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PIT_5_BRACKETS_2026.map((tier) => {
                  const row = computed.result!.breakdown.find((b) => b.bracket === tier.bracket);
                  return (
                    <tr key={tier.bracket}>
                      <td className="py-2 px-3 font-semibold">Bậc {tier.bracket}</td>
                      <td className="py-2 px-3 text-right font-mono">
                        {tier.upTo === Infinity ? 'Trên 100 triệu' : formatVnd(tier.upTo)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono">{(tier.rate * 100).toFixed(0)}%</td>
                      <td className="py-2 px-3 text-right font-mono">
                        {formatVnd(row?.taxableSlice || 0)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold">
                        {formatVnd(row?.tax || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <StatutoryBasisNote text={computed.result.statutoryBasis} testId="pit-basis" />
        </div>
      )}
    </div>
  );
};

const TieredCitCalculator: FC = () => {
  const [annualRevenue, setAnnualRevenue] = useState('8000000000');
  const [taxableIncome, setTaxableIncome] = useState('1000000000');
  const [taxYear, setTaxYear] = useState('2026');
  const [isNewlyEstablishedSme3YrExempt, setIsNewlyEstablishedSme3YrExempt] = useState(false);
  const [isFormedBySplitExceeding10B, setIsFormedBySplitExceeding10B] = useState(false);

  const computed = useMemo(() => {
    const rev = parseAmount(annualRevenue);
    const inc = parseAmount(taxableIncome);
    const yr = Number(taxYear);
    if (Number.isNaN(rev) || Number.isNaN(inc)) {
      return { error: 'Doanh thu và thu nhập tính thuế phải là số không âm hợp lệ.' };
    }
    return {
      result: calculateTieredCit2026({
        annualRevenue: rev,
        taxableIncome: inc,
        taxYear: yr,
        isNewlyEstablishedSme3YrExempt,
        isFormedBySplitExceeding10B,
      }),
    };
  }, [annualRevenue, taxableIncome, taxYear, isNewlyEstablishedSme3YrExempt, isFormedBySplitExceeding10B]);

  return (
    <div className="space-y-5" data-testid="cit-tiered-calculator">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Building2 className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Thuế TNDN Phân Bậc (15% / 17% / 20%), NĐ 398/2026 &amp; Luật 33/2026/QH16
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FieldInput
            label="Tổng doanh thu năm (VNĐ)"
            value={annualRevenue}
            onChange={setAnnualRevenue}
            hint="≤ 3 tỷ: 15% · > 3–50 tỷ: 17% · > 50 tỷ: 20%"
          />
          <FieldInput
            label="Thu nhập tính thuế TNDN (VNĐ)"
            value={taxableIncome}
            onChange={setTaxableIncome}
          />
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Kỳ tính thuế (NĐ 398/2026 &amp; Luật 33/2026)
            </span>
            <select
              data-testid="cit-year-select"
              value={taxYear}
              onChange={(e) => setTaxYear(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              <option value="2026">Năm 2026 (áp dụng giảm 30% nếu DT ≤ 10 tỷ)</option>
              <option value="2027">Năm 2027 (giảm 30% + hiệu lực Luật 33/2026)</option>
              <option value="2028">Năm 2028 (hết hiệu lực NĐ 398/2026)</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <label className="flex items-start space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              data-testid="cit-newly-established-sme"
              checked={isNewlyEstablishedSme3YrExempt}
              onChange={(e) => setIsNewlyEstablishedSme3YrExempt(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>
              DNNVV thành lập mới trong 3 năm đầu (Miễn thuế TNDN — Luật 33/2026/QH16 &amp; NQ 198/2025)
            </span>
          </label>
          <label className="flex items-start space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              data-testid="cit-post-split-over-10b"
              checked={isFormedBySplitExceeding10B}
              onChange={(e) => setIsFormedBySplitExceeding10B(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>
              DN hình thành từ chia/tách sau NQ 43/2026 có tổng DT &gt; 10 tỷ (Loại quyền giảm 30% — NĐ 398/2026)
            </span>
          </label>
        </div>
      </div>

      {'error' in computed && computed.error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-xs text-rose-800 dark:text-rose-200">
          {computed.error}
        </div>
      )}

      {'result' in computed && computed.result && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 gap-2">
            <ResultRow
              label={computed.result.tierLabelVi}
              value={`${(computed.result.tierRate * 100).toFixed(0)}%`}
              testId="cit-tier-rate"
            />
            <ResultRow
              label="Thuế TNDN trước giảm trừ NĐ 398/2026"
              value={formatVnd(computed.result.citBeforeReduction)}
            />
            <ResultRow
              label="Mức giảm 30% theo NĐ 398/2026/NĐ-CP"
              value={formatVnd(computed.result.reductionAmount)}
              testId="cit-sme-reduction"
            />
            <ResultRow
              label="Thuế TNDN thực nộp sau giảm trừ"
              value={formatVnd(computed.result.finalCitPayable)}
              emphasized
              testId="cit-final-payable"
            />
          </div>

          <div
            data-testid="cit-sme-status"
            className={`p-3 rounded-lg border text-xs ${
              computed.result.smeReduction.isEligible
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}
          >
            {computed.result.smeReduction.explanationVi}
          </div>

          {computed.result.law33NoteVi && (
            <div
              data-testid="cit-law33-note"
              className="p-3 rounded-lg border bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200"
            >
              {computed.result.law33NoteVi}
            </div>
          )}

          <StatutoryBasisNote text={computed.result.statutoryBasis} testId="cit-basis" />
        </div>
      )}
    </div>
  );
};

const VatWindowChecker: FC = () => {
  const [invoiceDate, setInvoiceDate] = useState('2026-11-15');
  const [preTaxAmount, setPreTaxAmount] = useState('100000000');
  const [taxpayerType, setTaxpayerType] = useState<'ENTERPRISE' | 'HOUSEHOLD_GOODS'>('ENTERPRISE');

  const computed = useMemo(() => {
    const amount = parseAmount(preTaxAmount);
    if (Number.isNaN(amount)) {
      return { error: 'Giá bán chưa thuế phải là số không âm hợp lệ.' };
    }
    const windowResult = evaluateVatReductionWindow(invoiceDate);
    const rate =
      taxpayerType === 'HOUSEHOLD_GOODS'
        ? windowResult.householdBusinessGoodsRate
        : windowResult.applicableRate;
    const vatTax = Math.round(amount * rate);
    return { windowResult, rate, vatTax, total: amount + vatTax };
  }, [invoiceDate, preTaxAmount, taxpayerType]);

  return (
    <div className="space-y-5" data-testid="vat-window-checker">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Percent className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Kiểm Tra Cửa Sổ Giảm 2% GTGT (8% Đến 31/12/2026 &rarr; 10% Từ 01/01/2027)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Ngày lập hóa đơn
            </span>
            <input
              data-testid="vat-date-input"
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            />
          </label>
          <FieldInput
            label="Giá bán / Doanh thu chưa thuế (VNĐ)"
            value={preTaxAmount}
            onChange={setPreTaxAmount}
          />
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Đối tượng áp dụng
            </span>
            <select
              value={taxpayerType}
              onChange={(e) => setTaxpayerType(e.target.value as 'ENTERPRISE' | 'HOUSEHOLD_GOODS')}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              <option value="ENTERPRISE">DN khấu trừ (8% &rarr; 10%)</option>
              <option value="HOUSEHOLD_GOODS">Hộ KD hàng hóa (0,8% &rarr; 1%)</option>
            </select>
          </label>
        </div>
      </div>

      {'error' in computed && computed.error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-xs text-rose-800 dark:text-rose-200">
          {computed.error}
        </div>
      )}

      {'windowResult' in computed && computed.windowResult && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 gap-2">
            <ResultRow
              label="Thuế suất GTGT áp dụng"
              value={`${(computed.rate * 100).toFixed(taxpayerType === 'HOUSEHOLD_GOODS' ? 1 : 0)}%`}
              testId="vat-applicable-rate"
            />
            <ResultRow label="Tiền thuế GTGT" value={formatVnd(computed.vatTax)} />
            <ResultRow label="Tổng giá thanh toán" value={formatVnd(computed.total)} emphasized />
          </div>

          {computed.windowResult.warningVi && (
            <div
              data-testid="vat-2027-warning"
              className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200"
            >
              {computed.windowResult.warningVi}
            </div>
          )}

          <StatutoryBasisNote text={computed.windowResult.statutoryBasis} testId="vat-basis" />
        </div>
      )}
    </div>
  );
};

const FCT_SECTOR_RATES = {
  SERVICE: { cit: 0.05, vat: 0.05, label: 'Dịch vụ, SaaS, Cloud, Quảng cáo (5% TNDN / 5% GTGT)' },
  ROYALTY: { cit: 0.10, vat: 0, label: 'Bản quyền phần mềm / Chuyển giao quyền (10% TNDN / Miễn GTGT)' },
  TRADE: { cit: 0.01, vat: 0.01, label: 'Thương mại, phân phối hàng hóa (1% TNDN / 1% GTGT)' },
  CONSTRUCTION: { cit: 0.02, vat: 0.05, label: 'Xây dựng không bao thầu NVL (2% TNDN / 5% GTGT)' },
} as const;

const FctCalculator: FC = () => {
  const [contractAmount, setContractAmount] = useState('100000000');
  const [contractType, setContractType] = useState<'GROSS' | 'NET'>('NET');
  const [sectorPreset, setSectorPreset] = useState<'SERVICE' | 'ROYALTY' | 'TRADE' | 'CONSTRUCTION'>('SERVICE');

  const computed = useMemo(() => {
    const amount = parseAmount(contractAmount);
    if (Number.isNaN(amount)) {
      return { error: 'Giá trị hợp đồng phải là số không âm hợp lệ.' };
    }
    const { cit, vat } = FCT_SECTOR_RATES[sectorPreset];
    return {
      result: calculateForeignContractorTax({
        contractAmount: amount,
        contractType,
        citRate: cit,
        vatRate: vat,
      }),
    };
  }, [contractAmount, contractType, sectorPreset]);

  return (
    <div className="space-y-5" data-testid="fct-calculator">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Globe2 className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Tính Thuế Nhà Thầu Nước Ngoài FCT (TT 89/2026/TT-BTC — Mẫu 01/NTNN &amp; 02/NTNN)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FieldInput
            label="Giá trị hợp đồng (VNĐ)"
            value={contractAmount}
            onChange={setContractAmount}
          />
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Loại hợp đồng
            </span>
            <select
              data-testid="fct-contract-type"
              value={contractType}
              onChange={(e) => setContractType(e.target.value as 'GROSS' | 'NET')}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              <option value="NET">NET (Bên Việt Nam chịu thuế nhà thầu — Gross-up)</option>
              <option value="GROSS">GROSS (Giá đã gồm thuế — khấu trừ tại nguồn)</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Nhóm ngành nghề
            </span>
            <select
              data-testid="fct-sector-select"
              value={sectorPreset}
              onChange={(e) =>
                setSectorPreset(e.target.value as 'SERVICE' | 'ROYALTY' | 'TRADE' | 'CONSTRUCTION')
              }
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
            >
              {Object.entries(FCT_SECTOR_RATES).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {'error' in computed && computed.error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-xs text-rose-800 dark:text-rose-200">
          {computed.error}
        </div>
      )}

      {'result' in computed && computed.result && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 gap-2">
            <ResultRow
              label={`Doanh thu tính thuế TNDN (thuế suất ${(computed.result.citRate * 100).toFixed(0)}%)`}
              value={formatVnd(computed.result.citTaxableTurnover)}
            />
            <ResultRow
              label="Thuế TNDN nhà thầu phải nộp"
              value={formatVnd(computed.result.citAmount)}
              testId="fct-cit-amount"
            />
            <ResultRow
              label={`Doanh thu tính thuế GTGT (thuế suất ${(computed.result.vatRate * 100).toFixed(0)}%)`}
              value={formatVnd(computed.result.vatTaxableTurnover)}
            />
            <ResultRow
              label="Thuế GTGT nhà thầu phải nộp"
              value={formatVnd(computed.result.vatAmount)}
              testId="fct-vat-amount"
            />
            <ResultRow
              label="Tổng thuế nhà thầu FCT phải nộp (01/NTNN · QTT 02/NTNN)"
              value={formatVnd(computed.result.totalFctPayable)}
              emphasized
              testId="fct-total-payable"
            />
          </div>
          <StatutoryBasisNote text={computed.result.statutoryBasis} testId="fct-basis" />
        </div>
      )}
    </div>
  );
};

export const TaxComplianceTools: FC = () => {
  const [activeTool, setActiveTool] = useState<TaxToolKey>('ecommerce');

  const tools: { key: TaxToolKey; labelVi: string; icon: ReactNode; testId: string }[] = [
    { key: 'ecommerce', labelVi: 'Thuế TMĐT (NĐ 117/2025 & NĐ 141/2026)', icon: <Store className="w-4 h-4" />, testId: 'tool-tab-ecommerce' },
    { key: 'rd', labelVi: 'Khấu trừ R&D 200% (Luật 67/2025 & NĐ 320/2025)', icon: <FlaskConical className="w-4 h-4" />, testId: 'tool-tab-rd' },
    { key: 'pit', labelVi: 'Lương & Thuế TNCN 5 bậc 2026', icon: <Wallet className="w-4 h-4" />, testId: 'tool-tab-pit' },
    { key: 'cit', labelVi: 'Thuế TNDN 15%/17%/20% & NĐ 398/2026', icon: <Building2 className="w-4 h-4" />, testId: 'tool-tab-cit' },
    { key: 'vat', labelVi: 'Kiểm tra GTGT 8% → 10% (2027)', icon: <Percent className="w-4 h-4" />, testId: 'tool-tab-vat' },
    { key: 'fct', labelVi: 'Thuế Nhà thầu FCT (TT 89/2026)', icon: <Globe2 className="w-4 h-4" />, testId: 'tool-tab-fct' },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12" data-testid="tax-compliance-tools">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
          <Calculator className="w-4 h-4" />
          <span>Phòng Công Cụ Tuân Thủ Thuế 2026–2027</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Phòng Công Cụ Thuế 2026–2027
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          6 công cụ tính toán trực tiếp trên engine tuân thủ thuế: TMĐT (NĐ 117/2025 &amp; NĐ 141/2026),
          khấu trừ R&amp;D 200%, Lương Gross &rarr; Net &amp; TNCN 5 bậc (BHXH NĐ 161/2026), Thuế TNDN phân bậc &amp; giảm 30%
          NĐ 398/2026, GTGT 8% &rarr; 10% mốc 2027 và Thuế Nhà thầu TT 89/2026.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/70">
          Chuẩn áp dụng 2026–2027: Thông tư 99/2025, Thông tư 58/2026, Thông tư 118/2026 (IFRS), Thông tư 152/2025 (HKD), Luật GTGT 48/2024, Luật TNDN 67/2025 (NĐ 320/2025 &amp; TT 20/2026), Luật 33/2026/QH16, Luật TNCN 109/2025 (NQ 110/2025 &amp; TT 87/2026), Luật BHXH 41/2024 (NĐ 161/2026), NĐ 293/2025 &rarr; NĐ 399/2026, Luật Việc làm 74/2025, NĐ 252/2026, NĐ 398/2026, NĐ 174/2025, TT 89/2026.
        </p>

        <EducationalDisclaimerBanner />

        {/* 2026 -> 2027 Year-End & New-Year Rollover Compliance Radar */}
        <div
          data-testid="rollover-2027-radar"
          className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 space-y-1.5 text-xs text-amber-950 dark:text-amber-100"
        >
          <div className="flex items-center space-x-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Radar Chuyển Giao Pháp Lý 30–31/12/2026 &rarr; 01/01/2027</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-[11px] leading-relaxed">
            <li>
              <strong>30/12/2026:</strong> Hết hạn gia hạn nộp thuế theo <strong>NĐ 245/2026/NĐ-CP</strong> (không kéo dài sang 2027).
            </li>
            <li>
              <strong>31/12/2026:</strong> Hạn chót nộp tờ khai &amp; nộp <strong>QDMTT 15%</strong> kỳ 2025 (NĐ 236/2025/NĐ-CP); kết thúc cửa sổ giảm 2% <strong>GTGT 8%</strong> (NĐ 174/2025/NĐ-CP) &rarr; về 10% từ 01/01/2027 nếu chưa có văn bản gia hạn.
            </li>
            <li>
              <strong>01/01/2027:</strong> Hiệu lực <strong>Luật 33/2026/QH16</strong> (miễn TNDN 3 năm DNNVV mới, chọn % DT &le; 10 tỷ), <strong>NĐ 399/2026/NĐ-CP</strong> (LTTV Vùng I 5,70tr / trần BHTN 114tr), <strong>Luật TTĐB 66/2025/QH15</strong> (nước giải khát có đường &gt; 5g/100ml áp 8%), <strong>TT 118/2026/TT-BTC</strong> (IFRS tự nguyện tại Trung tâm tài chính quốc tế), <strong>TT 101/2026/TT-BTC</strong> (Chứng chỉ Kế toán trưởng), và lập <strong>BCTC 2026 lần đầu theo TT 99/2025/TT-BTC</strong> (bỏ trích trước sửa chữa lớn TSCĐ).
            </li>
          </ul>
        </div>

        {/* Tool switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {tools.map((tool) => (
            <button
              key={tool.key}
              type="button"
              data-testid={tool.testId}
              onClick={() => setActiveTool(tool.key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTool === tool.key
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tool.icon}
              <span>{tool.labelVi}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTool === 'ecommerce' && <EcommerceInspector />}
      {activeTool === 'rd' && <RdDeductionCalculator />}
      {activeTool === 'pit' && <PitGrossToNetCalculator />}
      {activeTool === 'cit' && <TieredCitCalculator />}
      {activeTool === 'vat' && <VatWindowChecker />}
      {activeTool === 'fct' && <FctCalculator />}
    </div>
  );
};

import { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar, NavTab } from '@/components/layout/Sidebar';
import { BackupModal } from '@/components/layout/BackupModal';
import { CoaExplorer } from '@/components/coa/CoaExplorer';
import { Journalizer } from '@/components/workbench/Journalizer';
import { VoucherInspector } from '@/components/workbench/VoucherInspector';
import { TaxComplianceTools } from '@/components/voucher/TaxComplianceTools';
import { SettingsView } from '@/components/settings/SettingsView';
import { MergeAnonymousDialog } from '@/components/settings/MergeAnonymousDialog';

// Code-split P2: các view nặng (Lộ trình curriculum ~184 kB, bộ đề milestone
// ~204 kB, engine BCTC & COGS) được tách khỏi main chunk bằng dynamic import —
// chỉ tải khi người dùng mở tab tương ứng. Các component vẫn giữ nguyên xuất
// khẩu tĩnh cho unit test (test import trực tiếp từ module, không qua lazy
// wrapper; App-integration test dùng waitFor nên tương thích với lazy load).
const CurriculumPreview = lazy(() =>
  import('@/components/curriculum/CurriculumPreview').then((m) => ({ default: m.CurriculumPreview }))
);
const QuizModal = lazy(() =>
  import('@/components/assessment/QuizModal').then((m) => ({ default: m.QuizModal }))
);
const FinancialStatementsView = lazy(() =>
  import('@/components/workbench/FinancialStatementsView').then((m) => ({
    default: m.FinancialStatementsView,
  }))
);
const CogsWorkbench = lazy(() =>
  import('@/components/workbench/cogs/CogsWorkbench').then((m) => ({ default: m.default }))
);
import { WebMcpProvider } from '@/components/layout/WebMcpProvider';
import { AccountingRegime } from '@/types/coa';
import type { AuthUser } from '@/types/auth';
import { storageService } from '@/services/storage/storage-service';
import { authService } from '@/services/auth/auth-service';
import { syncService, type SyncStatusState } from '@/services/sync/sync-service';
import { StreakEngine, CareerLevel } from '@/engine/streak-engine';

export type AppNavTab = NavTab | 'financial-statements' | 'bctc' | 'cogs';

const HASH_TO_TAB = new Set<AppNavTab>([
  'coa',
  'curriculum',
  'workbench',
  'cogs',
  'financial-statements',
  'bctc',
  'voucher',
  'tax',
  'settings',
]);

function readTabFromHash(): AppNavTab {
  if (typeof window === 'undefined') return 'coa';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppNavTab;
  return HASH_TO_TAB.has(raw) ? raw : 'coa';
}

export function App() {
  const [activeTab, setActiveTabState] = useState<AppNavTab>(readTabFromHash);
  const [currentRegime, setCurrentRegime] = useState<AccountingRegime>('CIRCULAR_200');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [activeMilestoneQuizDay, setActiveMilestoneQuizDay] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [streakDays, setStreakDays] = useState(1);
  const [careerLevel, setCareerLevel] = useState<CareerLevel | undefined>();
  const [user, setUser] = useState<AuthUser | null>(authService.getUser());
  const [syncStatus, setSyncStatus] = useState<SyncStatusState>(syncService.getStatus());
  const [openRegisterSignal, setOpenRegisterSignal] = useState(0);

  const setActiveTab = (tab: AppNavTab) => {
    setActiveTabState(tab);
    try {
      if (typeof window !== 'undefined' && window.location.hash !== `#${tab}`) {
        window.history.replaceState(null, '', `#${tab}`);
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTabState(readTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load preferred regime, streak, and career level on mount + refresh on remote sync
  useEffect(() => {
    let isMounted = true;
    const loadAppProgress = () => {
      Promise.all([
        storageService.getPreferredRegime(),
        storageService.getStreakState(),
        storageService.getLearnerProgress(),
      ]).then(([regime, streak, progress]) => {
        if (!isMounted) return;
        if (regime) setCurrentRegime(regime);
        if (streak) {
          setStreakDays(streak.currentStreak);
          const milestoneCount = progress?.milestoneScores
            ? Object.values(progress.milestoneScores).filter((s) => s >= 70).length
            : 0;
          setCareerLevel(
            StreakEngine.determineCareerLevel(milestoneCount, streak.currentStreak)
          );
        }
      });
    };
    loadAppProgress();
    const offSync = syncService.onRemoteApplied(loadAppProgress);
    return () => {
      isMounted = false;
      offSync();
    };
  }, []);

  // P1 multi-device sync & auth UI state listeners.
  useEffect(() => {
    syncService.init();
    const offAuth = authService.onAuthChange(({ user: u }) => setUser(u));
    const offSyncStatus = syncService.onStatusChange(setSyncStatus);
    return () => {
      offAuth();
      offSyncStatus();
    };
  }, []);

  const handleLogin = () => {
    void authService.login();
  };

  const handleLogout = () => {
    void authService.logout();
  };

  const handleOpenAccount = () => {
    setActiveTab('settings');
  };

  const handleOpenRegister = () => {
    setOpenRegisterSignal((n) => n + 1);
    setActiveTab('settings');
  };

  const handleRegimeChange = (newRegime: AccountingRegime) => {
    setCurrentRegime(newRegime);
    storageService.setPreferredRegime(newRegime);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* WebMCP 2026 Agent Context & Tool Registration */}
      <WebMcpProvider currentRegime={currentRegime} activeTab={activeTab} />

      {/* Top Header */}
      <Header
        currentRegime={currentRegime}
        onRegimeChange={handleRegimeChange}
        onOpenBackup={() => setIsBackupModalOpen(true)}
        onOpenMilestoneTest={(day?: number) => setActiveMilestoneQuizDay(day || 3)}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        streakDays={streakDays}
        careerLevel={careerLevel}
        user={user}
        syncStatus={syncStatus}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenAccount={handleOpenAccount}
        onOpenRegister={handleOpenRegister}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab as NavTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          currentRegime={currentRegime}
          onRegimeChange={handleRegimeChange}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          user={user}
          syncStatus={syncStatus}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onOpenRegister={handleOpenRegister}
        />

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          {/* Quick Navigation Tab Bar for Financial Statements */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 px-3 sm:px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Mô-đun Kế Toán:
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('workbench')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'workbench'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Bàn Định Khoản (Journalizer)
              </button>
              <button
                type="button"
                data-testid="tab-financial-statements"
                onClick={() => setActiveTab('financial-statements')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'financial-statements' || activeTab === 'bctc'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <span>📊 Báo Cáo Tài Chính (B01 &amp; B02)</span>
              </button>
              <button
                type="button"
                data-testid="tab-cogs-workbench"
                onClick={() => setActiveTab('cogs')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'cogs'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 hover:bg-amber-100'
                }`}
              >
                <span>🏭 Giá Vốn &amp; Giá Thành (COGS)</span>
              </button>
              <button
                type="button"
                data-testid="tab-tax-tools"
                onClick={() => setActiveTab('tax')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'tax'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800 hover:bg-purple-100'
                }`}
              >
                <span>🧮 Phòng Công Cụ Thuế 2026</span>
              </button>
            </div>

            {(activeTab === 'financial-statements' || activeTab === 'bctc') && (
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                &bull; B01-DN &amp; B02-DN Đang Mở
              </span>
            )}
            {activeTab === 'cogs' && (
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                &bull; COGS &amp; Costing Workbench Đang Mở
              </span>
            )}
          </div>

          {activeTab === 'coa' && (
            <CoaExplorer
              currentRegime={currentRegime}
              onRegimeChange={handleRegimeChange}
            />
          )}

          {activeTab === 'curriculum' && (
            <Suspense fallback={<div className="p-8 text-sm text-slate-500 dark:text-slate-400">Đang tải Lộ Trình 30 Ngày…</div>}>
              <CurriculumPreview
                currentRegime={currentRegime}
                onRegimeChange={handleRegimeChange}
                onNavigateToCoa={() => setActiveTab('coa')}
                onLogin={handleLogin}
              />
            </Suspense>
          )}

          {activeTab === 'workbench' && (
            <Journalizer
              currentRegime={currentRegime}
              onNavigateToCoa={() => setActiveTab('coa')}
              onNavigateToFinancialStatements={() => setActiveTab('financial-statements')}
            />
          )}

          {activeTab === 'voucher' && (
            <VoucherInspector currentRegime={currentRegime} />
          )}

          {activeTab === 'tax' && <TaxComplianceTools />}

          {(activeTab === 'financial-statements' || activeTab === 'bctc') && (
            <Suspense fallback={<div className="p-8 text-sm text-slate-500 dark:text-slate-400">Đang tải Báo Cáo Tài Chính…</div>}>
              <FinancialStatementsView
                currentRegime={currentRegime}
                onRegimeChange={handleRegimeChange}
                onNavigateToJournalizer={() => setActiveTab('workbench')}
              />
            </Suspense>
          )}

          {activeTab === 'cogs' && (
            <Suspense fallback={<div className="p-8 text-sm text-slate-500 dark:text-slate-400">Đang tải COGS Workbench…</div>}>
              <CogsWorkbench
                currentRegime={currentRegime}
                onRegimeChange={handleRegimeChange}
                onNavigateToJournalizer={() => setActiveTab('workbench')}
                onNavigateToFinancialStatements={() => setActiveTab('financial-statements')}
              />
            </Suspense>
          )}

          {activeTab === 'settings' && (
            <SettingsView
              currentRegime={currentRegime}
              onRegimeChange={handleRegimeChange}
              openRegisterSignal={openRegisterSignal}
            />
          )}
        </main>
      </div>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 py-3 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Học Kế Toán Việt Nam 30 Ngày &bull; Chuẩn mực TT 99/2025, TT 58/2026, TT 200 &amp; TT 133
          </span>
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <a href="#coa" onClick={() => setActiveTab('coa')} className="hover:text-emerald-600 dark:hover:text-emerald-400">
              Hệ thống TK
            </a>
            <a href="#curriculum" onClick={() => setActiveTab('curriculum')} className="hover:text-emerald-600 dark:hover:text-emerald-400">
              Lộ trình 30 ngày
            </a>
            <a href="#settings" onClick={() => setActiveTab('settings')} className="hover:text-emerald-600 dark:hover:text-emerald-400">
              Tài khoản &amp; Sao lưu
            </a>
          </nav>
        </div>
      </footer>

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        user={user}
        syncStatus={syncStatus}
        onLogin={handleLogin}
        onOpenAccount={handleOpenAccount}
        onSyncNow={() => void syncService.push()}
      />

      {/* P1: anonymous → account progress-merge prompt (first login only) */}
      <MergeAnonymousDialog />

      {/* Global Milestone Assessment Modal */}
      {activeMilestoneQuizDay !== null && (
        <Suspense fallback={<div className="fixed inset-0 z-50" />}>
          <QuizModal
            isOpen={true}
            milestoneDay={activeMilestoneQuizDay}
            onClose={() => setActiveMilestoneQuizDay(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;

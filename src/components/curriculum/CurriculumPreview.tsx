import { useState, useEffect, useMemo } from 'react';
import type { FC } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  Award,
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Cloud,
  LogIn,
  Compass,
  Clock,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AccountingRegime } from '@/types/coa';
import { AuthUser } from '@/types/auth';
import { LearnerProgress } from '@/types/curriculum';
import { MODULE_METADATA, getLessonByDay } from '@/data/curriculum';
import { LessonReader } from './LessonReader';
import { QuizModal } from '@/components/assessment/QuizModal';
import { storageService } from '@/services/storage/storage-service';
import { authService } from '@/services/auth/auth-service';
import { syncService } from '@/services/sync/sync-service';
import {
  LEARNER_TRACKS,
  PLACEMENT_QUESTIONS,
  evaluatePlacementQuiz,
  type LearnerTrack,
  type PlacementResult,
} from '@/engine/placement-engine';
import {
  createInitialLearnerProgress,
  applyPlacementFastTrack,
} from '@/engine/gating-engine';
import { computeSpacedRepetitionQueue } from '@/engine/spaced-repetition-engine';
import {
  DOK4_CAPSTONE_CASES,
  gradeDok4CapstoneCase,
  type Dok4GradingResult,
} from '@/data/capstone-dok4-cases';

interface CurriculumPreviewProps {
  currentRegime: AccountingRegime;
  onRegimeChange?: (regime: AccountingRegime) => void;
  onNavigateToCoa: () => void;
  onLogin?: () => void;
}

function regimeLabel(regime: AccountingRegime): string {
  switch (regime) {
    case 'CIRCULAR_133':
      return 'Thông tư 133';
    case 'CIRCULAR_99':
      return 'Thông tư 99/2025';
    case 'CIRCULAR_58':
      return 'Thông tư 58/2026';
    default:
      return 'Thông tư 200';
  }
}

export const CurriculumPreview: FC<CurriculumPreviewProps> = ({
  currentRegime,
  onRegimeChange,
  onNavigateToCoa,
  onLogin,
}) => {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [activeQuizDay, setActiveQuizDay] = useState<number | null>(null);
  const [progress, setProgress] = useState<LearnerProgress | null>(null);
  const [user, setUser] = useState<AuthUser | null>(authService.getUser());
  const [selectedTrack, setSelectedTrack] = useState<LearnerTrack>('BEGINNER_30D');
  const [showPlacementQuiz, setShowPlacementQuiz] = useState(false);
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, string>>({});
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null);
  const [fastTrackAppliedMsg, setFastTrackAppliedMsg] = useState<string | null>(null);
  const [showDok4Capstone, setShowDok4Capstone] = useState(false);
  const [activeDok4CaseId, setActiveDok4CaseId] = useState<string>(DOK4_CAPSTONE_CASES[0].id);
  const [dok4Answers, setDok4Answers] = useState<
    Record<string, Partial<Record<'SETUP' | 'EXECUTION' | 'BOUNDARY', string>>>
  >({});
  const [dok4Results, setDok4Results] = useState<Record<string, Dok4GradingResult>>({});

  const reviewQueue = useMemo(() => computeSpacedRepetitionQueue(progress), [progress]);

  const loadProgress = () => {
    void storageService.getLearnerProgress().then((p) => {
      if (p) setProgress(p);
    });
  };

  useEffect(() => {
    loadProgress();
  }, [selectedDay]);

  useEffect(() => {
    const offSync = syncService.onRemoteApplied(loadProgress);
    const offAuth = authService.onAuthChange(({ user: u }) => setUser(u));
    return () => {
      offSync();
      offAuth();
    };
  }, []);

  if (selectedDay !== null) {
    return (
      <LessonReader
        initialDay={selectedDay}
        onNavigateToCoa={onNavigateToCoa}
        onBackToOverview={() => setSelectedDay(null)}
        onLogin={onLogin}
      />
    );
  }

  const completedDays = progress?.completedDays ?? [];
  const savedDays = progress?.savedDays ?? [];
  const resumeDay = progress?.currentDay && progress.currentDay >= 1 && progress.currentDay <= 30 ? progress.currentDay : 1;
  const pct = Math.round((completedDays.length / 30) * 100);
  const activeTrackMeta = LEARNER_TRACKS[selectedTrack];
  const activeDok4Case =
    DOK4_CAPSTONE_CASES.find((c) => c.id === activeDok4CaseId) || DOK4_CAPSTONE_CASES[0];

  const handleSelectTrack = (track: LearnerTrack) => {
    setSelectedTrack(track);
    if (onRegimeChange) {
      onRegimeChange(LEARNER_TRACKS[track].recommendedRegime);
    }
  };

  const handleSubmitPlacement = () => {
    setFastTrackAppliedMsg(null);
    setPlacementResult(evaluatePlacementQuiz(placementAnswers));
  };

  const handleApplyFastTrack = async () => {
    if (!placementResult) return;
    const base = progress || createInitialLearnerProgress();
    const updated = applyPlacementFastTrack(base, placementResult.fastTrackMilestoneDay);
    await storageService.saveLearnerProgress(updated);
    setProgress(updated);
    setSelectedTrack(placementResult.recommendedTrack);
    if (onRegimeChange) {
      onRegimeChange(placementResult.recommendedRegime);
    }
    setFastTrackAppliedMsg(
      placementResult.fastTrackMilestoneDay > 0
        ? `Đã mở khóa nhanh lộ trình đến Ngày ${updated.currentDay} (${updated.unlockedDays.length}/30 ngày sẵn sàng).`
        : 'Đã ghi nhận lộ trình nhập môn bắt đầu từ Ngày 1.'
    );
  };

  const handleGradeDok4 = () => {
    const selected = dok4Answers[activeDok4Case.id] || {};
    const graded = gradeDok4CapstoneCase(activeDok4Case, selected);
    setDok4Results((prev) => ({ ...prev, [activeDok4Case.id]: graded }));
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl text-white shadow-md space-y-3">
        <div className="flex items-center space-x-2 text-emerald-200 text-xs font-semibold uppercase tracking-wider">
          <GraduationCap className="w-5 h-5" />
          <span>Lộ Trình Học Kế Toán Toàn Diện 30 Ngày</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          10 Khối Học Phần & Bài Đọc Hàng Ngày (Ngày 1 đến 30)
        </h1>
        <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed">
          Mỗi ngày dành từ 15–20 phút để làm chủ 3–5 khái niệm cốt lõi kèm Sơ đồ chữ T tương tác, mẫu chứng từ hóa đơn điện tử NĐ 254/2026 và phiếu thu/chi/UNC thực tế.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedDay(resumeDay)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white text-emerald-800 text-xs font-bold rounded-xl shadow-sm hover:bg-emerald-50 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>{resumeDay > 1 || completedDays.length > 0 ? `Tiếp tục học Ngày ${resumeDay}` : 'Bắt đầu học Ngày 1 ngay'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNavigateToCoa}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-800/60 hover:bg-emerald-800/80 text-white text-xs font-bold rounded-xl border border-emerald-400/30 transition-colors"
          >
            <span>Tra cứu hệ thống tài khoản</span>
          </button>
          <span className="text-xs text-emerald-200">
            Chế độ: <strong>{regimeLabel(currentRegime)}</strong>
          </span>
        </div>
      </div>

      {/* Progress & Saved Lessons Summary Card */}
      <div
        data-testid="curriculum-progress-summary"
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Tiến độ &amp; Bài học đã lưu ({completedDays.length}/30 ngày · {pct}%)
            </div>
            <div className="w-48 sm:w-64 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <Cloud className={`w-4 h-4 ${user ? 'text-emerald-600' : 'text-slate-400'}`} />
            {user ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                Đang đồng bộ: {user.display_name || user.email}
              </span>
            ) : (
              <button
                type="button"
                data-testid="curriculum-login-btn"
                onClick={() => (onLogin ? onLogin() : void authService.login())}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập để đồng bộ bài học</span>
              </button>
            )}
          </div>
        </div>

        {/* Saved Bookmarked Lessons */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center space-x-1 font-bold text-amber-700 dark:text-amber-300">
            <BookmarkCheck className="w-4 h-4" />
            <span>Bài học đã lưu ({savedDays.length}):</span>
          </span>
          {savedDays.length === 0 ? (
            <span className="text-slate-400 dark:text-slate-500">
              Chưa có bài nào. Nhấn &ldquo;Lưu bài học&rdquo; trong khi đọc để ghim lại ôn tập.
            </span>
          ) : (
            savedDays.map((d) => {
              const title = getLessonByDay(d)?.dayTitleVi;
              return (
                <button
                  key={d}
                  type="button"
                  data-testid={`saved-lesson-chip-${d}`}
                  onClick={() => setSelectedDay(d)}
                  title={title || `Mở Ngày ${d}`}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 font-semibold transition-colors"
                >
                  <Bookmark className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>Ngày {d}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Onboarding Path & ZPD Placement Diagnostic Card */}
      <div
        data-testid="onboarding-path-panel"
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Compass className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Chọn Lộ Trình Học &amp; Đánh Giá Đầu Vào (ZPD Placement)
            </h2>
          </div>
          <button
            type="button"
            data-testid="open-placement-quiz-btn"
            onClick={() => setShowPlacementQuiz((v) => !v)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold transition-colors"
          >
            <span>Làm Bài Đánh Giá Đầu Vào (10 câu)</span>
            {showPlacementQuiz ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {(Object.keys(LEARNER_TRACKS) as LearnerTrack[]).map((trackKey) => {
            const track = LEARNER_TRACKS[trackKey];
            const active = selectedTrack === trackKey;
            return (
              <button
                key={trackKey}
                type="button"
                data-testid={`track-pill-${trackKey}`}
                onClick={() => handleSelectTrack(trackKey)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500/30'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{track.titleVi}</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {track.subtitleVi}
                </p>
              </button>
            );
          })}
        </div>

        {showPlacementQuiz && (
          <div
            data-testid="placement-quiz-panel"
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Bài Chẩn Đoán Trình Độ 10 Câu (Mở khóa nhanh Khối 1–6 nếu đạt ≥ 50–80%)
            </div>
            <div className="space-y-3">
              {PLACEMENT_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Câu {idx + 1} [{q.topicVi}]: {q.questionVi}
                  </div>
                  <div className="space-y-1">
                    {q.options.map((opt) => (
                      <label key={opt.id} className="flex items-start space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name={`placement-${q.id}`}
                          checked={placementAnswers[q.id] === opt.id}
                          onChange={() => setPlacementAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                          className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{opt.textVi}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="submit-placement-quiz-btn"
                onClick={handleSubmitPlacement}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                Chấm điểm đầu vào (ZPD)
              </button>
              {placementResult && (
                <button
                  type="button"
                  data-testid="apply-fast-track-btn"
                  onClick={() => void handleApplyFastTrack()}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  Áp dụng mở khóa nhanh
                </button>
              )}
            </div>
            {placementResult && (
              <div
                data-testid="placement-result-box"
                className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 space-y-1"
              >
                <div className="font-bold">Kết quả ZPD: {placementResult.summaryVi}</div>
                {fastTrackAppliedMsg && (
                  <div data-testid="fast-track-applied-msg" className="font-semibold text-blue-700 dark:text-blue-300">
                    {fastTrackAppliedMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SM-2 Spaced Repetition Queue */}
      <div
        data-testid="sm2-review-queue"
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Hàng Đợi Ôn Tập Ngắt Quãng (SM-2 · Chu kỳ 1/3/7/14/30 ngày)
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {reviewQueue.length} cột mốc theo dõi
          </span>
        </div>
        {reviewQueue.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chưa có lịch sử cột mốc nào. Hoàn thành Test #1 (Ngày 3) để hệ thống tự động lập lịch ôn tập SM-2.
          </p>
        ) : (
          <div className="space-y-2">
            {reviewQueue.slice(0, 4).map((item) => (
              <div
                key={item.milestoneDay}
                data-testid={`sm2-item-${item.milestoneDay}`}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.titleVi} —{' '}
                    <span className={item.urgency === 'OVERDUE' ? 'text-rose-600' : 'text-emerald-600'}>
                      {item.urgency === 'OVERDUE'
                        ? `Quá hạn ${item.daysOverdue} ngày`
                        : item.urgency === 'DUE_TODAY'
                        ? 'Đến hạn hôm nay'
                        : `Còn ${Math.abs(item.daysOverdue)} ngày`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.recommendedActionVi}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveQuizDay(item.milestoneDay)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                >
                  Ôn tập ngay
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DOK 4 Inverted Bloom's Capstone Debugging Cases */}
      <div
        data-testid="dok4-capstone-panel"
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Thử Thách Capstone DOK 4 (Phát Hiện &amp; Sửa Lỗi BCTC/Thuế — Barem 25/50/25)
            </h2>
          </div>
          <button
            type="button"
            data-testid="toggle-dok4-capstone-btn"
            onClick={() => setShowDok4Capstone((v) => !v)}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold"
          >
            <span>{showDok4Capstone ? 'Thu gọn DOK 4' : 'Mở 3 Tình Huống DOK 4'}</span>
            {showDok4Capstone ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showDok4Capstone && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {DOK4_CAPSTONE_CASES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-testid={`dok4-case-tab-${c.id}`}
                  onClick={() => setActiveDok4CaseId(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    activeDok4CaseId === c.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c.titleVi}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{activeDok4Case.contextVi}</p>
              <ul className="space-y-1 text-xs text-rose-700 dark:text-rose-300 font-medium">
                {activeDok4Case.flawedDataLinesVi.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
              <div className="space-y-3 pt-2">
                {activeDok4Case.stages.map((stage) => (
                  <div key={stage.stageKey} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-purple-700 dark:text-purple-300">
                      {stage.labelVi}: {stage.questionVi}
                    </div>
                    {stage.options.map((opt) => (
                      <label key={opt.id} className="flex items-start space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name={`${activeDok4Case.id}-${stage.stageKey}`}
                          checked={dok4Answers[activeDok4Case.id]?.[stage.stageKey] === opt.id}
                          onChange={() =>
                            setDok4Answers((prev) => ({
                              ...prev,
                              [activeDok4Case.id]: {
                                ...(prev[activeDok4Case.id] || {}),
                                [stage.stageKey]: opt.id,
                              },
                            }))
                          }
                          className="mt-0.5 text-purple-600"
                        />
                        <span>{opt.textVi}</span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <button
                type="button"
                data-testid="grade-dok4-btn"
                onClick={handleGradeDok4}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
              >
                Chấm điểm Capstone DOK 4 (25% / 50% / 25%)
              </button>

              {dok4Results[activeDok4Case.id] && (
                <div
                  data-testid="dok4-grade-result"
                  className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs space-y-1.5"
                >
                  <div className="font-bold text-purple-900 dark:text-purple-200">
                    {dok4Results[activeDok4Case.id].summaryVi}
                  </div>
                  {dok4Results[activeDok4Case.id].stageResults.map((sr) => (
                    <div key={sr.stageKey} className="text-[11px] text-slate-700 dark:text-slate-300">
                      <strong>{sr.labelVi}:</strong> {sr.earnedScore}/{sr.weightPercent}đ — {sr.explanationVi}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MODULE_METADATA.map((m) => {
          const isFocus = activeTrackMeta.focusModules.includes(m.moduleNumber);
          return (
          <div
            key={m.moduleNumber}
            className={`p-5 rounded-2xl border bg-white dark:bg-slate-900 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700 transition-all space-y-3 ${
              isFocus
                ? 'border-emerald-300 dark:border-emerald-800 ring-1 ring-emerald-500/20'
                : 'border-slate-200 dark:border-slate-800 opacity-90'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  M{m.moduleNumber}
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Ngày {m.days[0]} - {m.days[2]}
                  </span>
                  <div className="text-[11px] text-slate-400">
                    Cột mốc: Ngày {m.milestoneDay}
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>3 ngày học</span>
              </span>
            </div>

            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              {m.titleVi}
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {m.subtitleVi}
            </p>

            {/* Direct Day Buttons */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5">
                {m.days.map((d) => {
                  const isDone = completedDays.includes(d);
                  const isSaved = savedDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={`inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                        isDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                      {isSaved && <Bookmark className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />}
                      <span>Ngày {d}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveQuizDay(m.milestoneDay)}
                className="flex items-center space-x-1 px-2.5 py-1 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900 border border-amber-200 dark:border-amber-800 rounded-lg font-semibold transition-colors"
                title={`Làm bài kiểm tra Cột mốc Ngày ${m.milestoneDay}`}
              >
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Test #{m.moduleNumber} (N{m.milestoneDay})</span>
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {/* Embedded Quiz Modal for direct module testing */}
      {activeQuizDay !== null && (
        <QuizModal
          isOpen={true}
          milestoneDay={activeQuizDay}
          onClose={() => setActiveQuizDay(null)}
        />
      )}
    </div>
  );
};

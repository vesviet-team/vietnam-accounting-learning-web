import { LearnerProgress } from '@/types/curriculum';
import { MODULE_METADATA } from '@/data/curriculum';

export const SM2_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export interface ReviewQueueItem {
  milestoneDay: number;
  moduleNumber: number;
  titleVi: string;
  lastScore: number;
  dueDateIso: string;
  daysOverdue: number;
  urgency: 'OVERDUE' | 'DUE_TODAY' | 'UPCOMING';
  intervalDays: number;
  recommendedActionVi: string;
}

const MS_PER_DAY = 86_400_000;

function computeSm2IntervalDays(score: number, attemptCount: number): number {
  if (score < 70) {
    return SM2_INTERVAL_DAYS[0]; // 1 day — needs immediate remediation
  }
  if (score < 85) {
    const idx = Math.min(Math.max(0, attemptCount - 1), 2); // 1, 3, or 7 days
    return SM2_INTERVAL_DAYS[idx];
  }
  const idx = Math.min(Math.max(1, attemptCount), SM2_INTERVAL_DAYS.length - 1); // 3, 7, 14, or 30 days
  return SM2_INTERVAL_DAYS[idx];
}

function startOfUtcDayMs(d: Date): number {
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Computes an Ebbinghaus / SM-2 spaced-repetition review queue from learner milestone history.
 * Sorted by daysOverdue descending (most urgent overdue reviews first).
 */
export function computeSpacedRepetitionQueue(
  progress: LearnerProgress | null | undefined,
  asOfDate: Date = new Date()
): ReviewQueueItem[] {
  if (!progress) return [];

  const milestoneScores = progress.milestoneScores || {};
  const scoreHistory = progress.scoreHistory || {};
  const milestoneDays = new Set<number>([
    ...Object.keys(milestoneScores).map(Number),
    ...Object.keys(scoreHistory).map(Number),
  ]);

  const todayMs = startOfUtcDayMs(asOfDate);
  const queue: ReviewQueueItem[] = [];

  for (const milestoneDay of milestoneDays) {
    if (!Number.isFinite(milestoneDay) || milestoneDay <= 0) continue;

    const attempts = scoreHistory[milestoneDay] || [];
    const latestAttempt = attempts[attempts.length - 1];
    const lastScore = latestAttempt?.score ?? milestoneScores[milestoneDay] ?? 0;
    const attemptCount = Math.max(1, attempts.length);

    const lastAttemptDate = latestAttempt?.attemptTimestamp
      ? new Date(latestAttempt.attemptTimestamp)
      : progress.lastActiveDate
      ? new Date(progress.lastActiveDate)
      : asOfDate;

    const validLastMs = Number.isNaN(lastAttemptDate.getTime())
      ? todayMs
      : startOfUtcDayMs(lastAttemptDate);

    const intervalDays = computeSm2IntervalDays(lastScore, attemptCount);
    const dueMs = validLastMs + intervalDays * MS_PER_DAY;
    const daysOverdue = Math.round((todayMs - dueMs) / MS_PER_DAY);

    const urgency: ReviewQueueItem['urgency'] =
      daysOverdue > 0 ? 'OVERDUE' : daysOverdue === 0 ? 'DUE_TODAY' : 'UPCOMING';

    const modMeta = MODULE_METADATA.find((m) => m.milestoneDay === milestoneDay);
    const moduleNumber = modMeta?.moduleNumber ?? Math.ceil(milestoneDay / 3);
    const titleVi = modMeta?.titleVi ?? `Khối ${moduleNumber} (Cột mốc Ngày ${milestoneDay})`;

    const recommendedActionVi =
      lastScore < 70
        ? `Điểm gần nhất ${lastScore}/100 (< 70%). Cần ôn lại khái niệm cốt lõi và làm lại Test #${moduleNumber}.`
        : urgency === 'OVERDUE'
        ? `Đã quá hạn ôn ${daysOverdue} ngày theo chu kỳ SM-2 (${intervalDays} ngày). Làm nhanh Test #${moduleNumber} để củng cố trí nhớ dài hạn.`
        : urgency === 'DUE_TODAY'
        ? `Đến lịch ôn tập hôm nay (chu kỳ ${intervalDays} ngày) cho Cột mốc Ngày ${milestoneDay}.`
        : `Lịch ôn tiếp theo sau ${Math.abs(daysOverdue)} ngày (chu kỳ ${intervalDays} ngày).`;

    queue.push({
      milestoneDay,
      moduleNumber,
      titleVi,
      lastScore,
      dueDateIso: new Date(dueMs).toISOString().slice(0, 10),
      daysOverdue,
      urgency,
      intervalDays,
      recommendedActionVi,
    });
  }

  return queue.sort((a, b) => b.daysOverdue - a.daysOverdue || a.milestoneDay - b.milestoneDay);
}

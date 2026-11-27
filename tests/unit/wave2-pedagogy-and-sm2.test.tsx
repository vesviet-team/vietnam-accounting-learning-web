import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { diagnoseRuleOfOne, truncateAtWordBoundary } from '@/engine/grading-engine';
import { MODULE_10_LESSONS } from '@/data/curriculum/module-10';
import {
  PLACEMENT_QUESTIONS,
  evaluatePlacementQuiz,
} from '@/engine/placement-engine';
import {
  createInitialLearnerProgress,
  applyPlacementFastTrack,
  canAccessDay,
} from '@/engine/gating-engine';
import { computeSpacedRepetitionQueue, SM2_INTERVAL_DAYS } from '@/engine/spaced-repetition-engine';
import { DOK4_CAPSTONE_CASES, gradeDok4CapstoneCase } from '@/data/capstone-dok4-cases';
import { CurriculumPreview } from '@/components/curriculum/CurriculumPreview';

describe('Wave 2: SOTA Pedagogy, Placement Diagnostic, SM-2 Queue & DOK 4 Capstone', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('truncates long Vietnamese explanations cleanly at word boundaries (never mid-word)', () => {
    const longText =
      'Theo quy định mới nhất tại Luật Thuế giá trị gia tăng và Nghị định hướng dẫn thi hành, hóa đơn mua hàng hóa dịch vụ từ năm triệu đồng trở lên bắt buộc phải có chứng từ thanh toán không dùng tiền mặt.';
    const truncated = truncateAtWordBoundary(longText, 120);
    expect(truncated.endsWith('…')).toBe(true);
    const stripped = truncated.slice(0, -1);
    expect(longText.startsWith(stripped)).toBe(true);
    // Next character in original string must be whitespace (proving no word was sliced in half)
    expect(/\s/.test(longText.charAt(stripped.length))).toBe(true);

    const diagnosis = diagnoseRuleOfOne(
      [
        {
          id: 't1',
          milestoneDay: 3,
          dokLevel: 'DOK_2',
          questionVi: 'Câu hỏi kiểm tra',
          options: [{ id: 'a', textVi: 'A', isCorrect: true }],
          explanationVi: longText,
          errorPriority: 2,
        },
      ],
      60,
      10
    );
    expect(diagnosis.highestPriorityErrorVi).toContain('…');
  });

  it('Module 10 Day 30 has 4 deduplicated concepts (no TT 101 duplication) and visual T-accounts/journal examples', () => {
    const day28 = MODULE_10_LESSONS.find((l) => l.day === 28);
    const day29 = MODULE_10_LESSONS.find((l) => l.day === 29);
    const day30 = MODULE_10_LESSONS.find((l) => l.day === 30);

    expect(day28?.concepts.some((c) => (c.detailedTAccounts?.length ?? 0) > 0)).toBe(true);
    expect(day29?.concepts.some((c) => (c.journalExamples?.length ?? 0) > 0)).toBe(true);
    expect(day30?.concepts).toHaveLength(4);
    expect(day30?.concepts.find((c) => c.id === 'c30-5')).toBeUndefined();
    const tt101Mentions = day30?.concepts.filter((c) => c.titleVi.includes('TT 101/2026')) ?? [];
    expect(tt101Mentions).toHaveLength(1);
  });

  it('Placement Diagnostic maps ZPD tiers and applyPlacementFastTrack preserves gating invariants', () => {
    // 0/10 -> NOVICE (Day 1 only)
    const novice = evaluatePlacementQuiz({});
    expect(novice.zpdTheta).toBe('NOVICE');
    expect(novice.fastTrackMilestoneDay).toBe(0);

    // 6/10 -> INTERMEDIATE (unlocks through Day 12)
    const interAnswers: Record<string, string> = {};
    PLACEMENT_QUESTIONS.slice(0, 6).forEach((q) => {
      interAnswers[q.id] = q.options.find((o) => o.isCorrect)!.id;
    });
    const intermediate = evaluatePlacementQuiz(interAnswers);
    expect(intermediate.zpdTheta).toBe('INTERMEDIATE');
    expect(intermediate.fastTrackMilestoneDay).toBe(9);

    // 9/10 -> ADVANCED (unlocks through Day 21)
    const advAnswers: Record<string, string> = {};
    PLACEMENT_QUESTIONS.slice(0, 9).forEach((q) => {
      advAnswers[q.id] = q.options.find((o) => o.isCorrect)!.id;
    });
    const advanced = evaluatePlacementQuiz(advAnswers);
    expect(advanced.zpdTheta).toBe('ADVANCED');
    expect(advanced.fastTrackMilestoneDay).toBe(18);

    const unlocked = applyPlacementFastTrack(createInitialLearnerProgress(), advanced.fastTrackMilestoneDay);
    expect(canAccessDay(21, unlocked)).toBe(true);
    expect(canAccessDay(22, unlocked)).toBe(false);
    expect(unlocked.milestoneScores[18]).toBeGreaterThanOrEqual(70);
  });

  it('SM-2 Spaced Repetition engine surfaces overdue milestones using 1/3/7/14/30-day intervals', () => {
    expect(SM2_INTERVAL_DAYS).toEqual([1, 3, 7, 14, 30]);
    const now = new Date('2026-11-27T00:00:00Z');
    const progress = createInitialLearnerProgress();
    progress.milestoneScores = { 3: 60, 6: 90 };
    progress.scoreHistory = {
      3: [
        {
          milestoneDay: 3,
          score: 60,
          passed: false,
          proficiencyTier: 'developing',
          attemptTimestamp: '2026-11-20T10:00:00Z',
        },
      ],
      6: [
        {
          milestoneDay: 6,
          score: 90,
          passed: true,
          proficiencyTier: 'advanced',
          attemptTimestamp: '2026-11-26T10:00:00Z',
        },
      ],
    };

    const queue = computeSpacedRepetitionQueue(progress, now);
    expect(queue).toHaveLength(2);
    expect(queue[0].milestoneDay).toBe(3); // most overdue first
    expect(queue[0].urgency).toBe('OVERDUE');
    expect(queue[0].intervalDays).toBe(1);
    expect(queue[1].milestoneDay).toBe(6);
    expect(queue[1].intervalDays).toBe(3);
    expect(queue[1].urgency).toBe('UPCOMING');
  });

  it('DOK 4 Capstone grader enforces 25% Setup / 50% Execution / 25% Boundary partial credit across all 3 cases', () => {
    expect(DOK4_CAPSTONE_CASES).toHaveLength(3);
    for (const c of DOK4_CAPSTONE_CASES) {
      const setupOnly = gradeDok4CapstoneCase(c, {
        SETUP: c.stages[0].options.find((o) => o.isCorrect)!.id,
      });
      expect(setupOnly.totalScore).toBe(25);
      expect(setupOnly.passed).toBe(false);

      const execAndBound = gradeDok4CapstoneCase(c, {
        EXECUTION: c.stages[1].options.find((o) => o.isCorrect)!.id,
        BOUNDARY: c.stages[2].options.find((o) => o.isCorrect)!.id,
      });
      expect(execAndBound.totalScore).toBe(75);
      expect(execAndBound.passed).toBe(true);

      const perfect = gradeDok4CapstoneCase(c, {
        SETUP: c.stages[0].options.find((o) => o.isCorrect)!.id,
        EXECUTION: c.stages[1].options.find((o) => o.isCorrect)!.id,
        BOUNDARY: c.stages[2].options.find((o) => o.isCorrect)!.id,
      });
      expect(perfect.totalScore).toBe(100);
    }
  });

  it('CurriculumPreview renders Onboarding Track Selector, Placement Quiz, SM-2 Queue & DOK 4 Capstone', async () => {
    render(<CurriculumPreview currentRegime="CIRCULAR_99" onNavigateToCoa={() => {}} />);

    expect(screen.getByTestId('onboarding-path-panel')).toBeInTheDocument();
    expect(screen.getByTestId('sm2-review-queue')).toBeInTheDocument();
    expect(screen.getByTestId('dok4-capstone-panel')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('open-placement-quiz-btn'));
    expect(screen.getByTestId('placement-quiz-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('submit-placement-quiz-btn'));
    expect(screen.getByTestId('placement-result-box')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('apply-fast-track-btn'));
    await waitFor(() => expect(screen.getByTestId('fast-track-applied-msg')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('toggle-dok4-capstone-btn'));
    expect(screen.getByTestId('grade-dok4-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('grade-dok4-btn'));
    expect(screen.getByTestId('dok4-grade-result')).toHaveTextContent('0/100 điểm');
  });
});

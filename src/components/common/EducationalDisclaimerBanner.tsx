import type { FC } from 'react';
import { Info } from 'lucide-react';
import { EDUCATIONAL_SIMULATION_DISCLAIMER_VI } from '@/data/statutes-registry';

export interface EducationalDisclaimerBannerProps {
  className?: string;
}

export const EducationalDisclaimerBanner: FC<EducationalDisclaimerBannerProps> = ({
  className = '',
}) => {
  return (
    <div
      role="note"
      data-testid="educational-disclaimer-banner"
      className={`p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-start space-x-2 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200 ${className}`.trim()}
    >
      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <span>{EDUCATIONAL_SIMULATION_DISCLAIMER_VI}</span>
    </div>
  );
};

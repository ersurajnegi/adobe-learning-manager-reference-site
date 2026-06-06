/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { Link } from '@adobe/react-spectrum';
import HelpOutline from '@spectrum-icons/workflow/HelpOutline';
import CheckmarkCircle from '@spectrum-icons/workflow/CheckmarkCircle';
import CloseCircle from '@spectrum-icons/workflow/CloseCircle';
import React from 'react';
import { PrimeLearningObject } from '../../../models/PrimeModels';
import { GRADEBOOK_LEARN_MORE_GO_URL } from '../../../utils/constants';
import { GradebookSummaryState } from '../../../utils/gradebookUtils';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import styles from './PrimeTrainingGradebookSummary.module.css';

export type PrimeGradebookProgressMetrics = {
  completed: number;
  total: number;
};

export type PrimeTrainingGradebookSummaryProps = {
  passingCriteriaText: string;
  summaryState: GradebookSummaryState;
  progressMetrics: PrimeGradebookProgressMetrics;
  aggregateFormatted: string;
  gradebookPassingScore?: PrimeLearningObject['gradebookPassingScore'];
};

/** Figma S2_Icon_AlertTriangle_20_N — outline triangle, not filled */
const GradebookCompletionPendingIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    data-testid="icon-alert"
  >
    <path
      d="M9.99936 15.1233C9.76871 15.1315 9.54398 15.0496 9.37275 14.895C9.04242 14.5304 9.04242 13.9751 9.37275 13.6104C9.5421 13.4521 9.76758 13.3677 9.99939 13.3757C10.2357 13.3662 10.4653 13.4559 10.6324 13.6231C10.7945 13.7908 10.8816 14.017 10.8738 14.2499C10.8862 14.4846 10.8042 14.7145 10.6461 14.8886C10.4725 15.0531 10.2382 15.1382 9.99936 15.1233Z"
      fill="currentColor"
    />
    <path
      d="M10 11.75C9.58594 11.75 9.25 11.4141 9.25 11V7C9.25 6.58594 9.58594 6.25 10 6.25C10.4141 6.25 10.75 6.58594 10.75 7V11C10.75 11.4141 10.4141 11.75 10 11.75Z"
      fill="currentColor"
    />
    <path
      d="M16.7334 18H3.2666C2.46631 18 1.74365 17.5898 1.33398 16.9023C0.92431 16.2148 0.90673 15.3838 1.28759 14.6797L8.021 2.23242C8.41455 1.50488 9.17286 1.05273 10 1.05273C10.8271 1.05273 11.5854 1.50488 11.979 2.23242L18.7124 14.6797C19.0933 15.3838 19.0757 16.2148 18.666 16.9023C18.2563 17.5898 17.5337 18 16.7334 18ZM10 2.55273C9.86572 2.55273 9.53223 2.59082 9.34033 2.94531L2.60693 15.3926C2.42382 15.7315 2.55664 16.0244 2.62255 16.1338C2.68798 16.2441 2.88183 16.5 3.26659 16.5H16.7334C17.1182 16.5 17.312 16.2441 17.3774 16.1338C17.4433 16.0244 17.5762 15.7315 17.393 15.3926L10.6597 2.94531C10.4678 2.59082 10.1343 2.55273 10 2.55273Z"
      fill="currentColor"
    />
  </svg>
);

const VARIANT_ICON_MAP: Partial<Record<GradebookSummaryState, React.ReactElement>> = {
  PASSED: <CheckmarkCircle />,
  IN_PROGRESS: <GradebookCompletionPendingIcon />,
  FAILED: <CloseCircle />,
};

const VARIANT_TEXT_KEY_MAP: Partial<Record<GradebookSummaryState, string>> = {
  PASSED: 'alm.overview.gradebook.passed',
  NOT_STARTED: 'alm.overview.gradebook.notStarted',
  IN_PROGRESS: 'alm.overview.gradebook.completionPending',
  FAILED: 'alm.overview.gradebook.failed',
};

const getIcon = (variant: GradebookSummaryState) => VARIANT_ICON_MAP[variant] ?? null;

const getText = (variant: GradebookSummaryState) => {
  const key = VARIANT_TEXT_KEY_MAP[variant];
  return key ? GetTranslation(key, true) : null;
};

// Vertical gap (px) between the trigger button bottom edge and the popover top.
const POPOVER_OFFSET_PX = 6;
// Grace period (ms) before the popover hides after the pointer leaves, so the
// user can move from the trigger to the popover without it disappearing.
const CLOSE_DELAY_MS = 150;
const POPOVER_ID = 'gradebook-aggregate-popover';
// Must match max-width in .aggregatePopoverSurface. Used to clamp left so the
// popover doesn't overflow the right edge of the viewport.
const POPOVER_MAX_WIDTH_PX = 300;
const POPOVER_VIEWPORT_MARGIN_PX = 8;

/*
 * ContextualHelp renders a Spectrum Dialog in a portal; theme CSS is sometimes incomplete
 * in embedded shells (e.g. AEM), leaving a transparent panel. This hand-rolled popover
 * always renders with an explicit opaque background and stays within the iframe stacking
 * context, avoiding the transparency issue.
 */
const GradebookAggregateTooltip: React.FC = () => {
  const [open, setOpen] = React.useState(false);
  const [popoverStyle, setPopoverStyle] = React.useState<React.CSSProperties>({});
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const computePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const left = Math.max(
      POPOVER_VIEWPORT_MARGIN_PX,
      Math.min(rect.left, window.innerWidth - POPOVER_MAX_WIDTH_PX - POPOVER_VIEWPORT_MARGIN_PX)
    );
    setPopoverStyle({ top: rect.bottom + POPOVER_OFFSET_PX, left });
  };

  const show = () => {
    cancelClose();
    computePosition();
    setOpen(true);
  };

  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      cancelClose();
      setOpen(false);
    }
  };

  // Re-position on scroll or resize so the popover tracks the trigger button.
  React.useEffect(() => {
    if (!open) return;
    const update = () => computePosition();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  // Clear any pending close timer on unmount.
  React.useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <span
      className={styles.aggregateTooltipWrap}
      onBlur={e => {
        // Hide when focus leaves the entire component (button + popover).
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          cancelClose();
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onKeyDown={handleKeyDown}
        aria-label={GetTranslation('alm.overview.gradebook.aggregateScore.infoAria', true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={POPOVER_ID}
        aria-describedby={open ? POPOVER_ID : undefined}
        data-automationid="gradebook-aggregate-info-btn"
        className={styles.aggregateInfoBtn}
      >
        <HelpOutline />
      </button>
      {open && (
        <div
          id={POPOVER_ID}
          className={styles.aggregatePopoverSurface}
          style={popoverStyle}
          onMouseEnter={cancelClose}
          onMouseLeave={hide}
        >
          <p className={styles.aggregateTooltipPara}>
            {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara1', true)}
          </p>
          <p className={styles.aggregateTooltipPara}>
            {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara2', true)}
          </p>
          <Link href={GRADEBOOK_LEARN_MORE_GO_URL} target="_blank" rel="noopener noreferrer">
            {GetTranslation('alm.text.learnMore', true)}
          </Link>
        </div>
      )}
    </span>
  );
};

const PrimeTrainingGradebookSummary: React.FC<PrimeTrainingGradebookSummaryProps> = ({
  passingCriteriaText,
  summaryState,
  progressMetrics,
  aggregateFormatted,
  gradebookPassingScore,
}) => {
  return (
    <div
      className={styles.summaryBanner}
      data-variant={summaryState}
      data-automationid="prime-gradebook-summary-banner"
    >
      <div className={styles.summaryTop}>
        {passingCriteriaText ? (
          <div className={styles.passingCriteria} role="status">
            <span className={styles.passingCriteriaLabel}>
              {GetTranslation('alm.overview.gradebook.passingCriteriaLabel', true)}
            </span>
            {passingCriteriaText}
            {gradebookPassingScore !== null && gradebookPassingScore !== undefined
              ? `${GetTranslation('alm.overview.gradebook.passingCriteriaJoiner', true)}${GetTranslationsReplaced(
                  'alm.overview.gradebook.passingCriteriaMinimumAggregateShort',
                  { score: Math.round(gradebookPassingScore) },
                  true
                )}`
              : ''}
          </div>
        ) : (
          <div className={styles.passingCriteriaSpacer} aria-hidden="true" />
        )}
        <div
          className={styles.completionPendingPill}
          data-automationid="gradebook-completion-pending"
          data-variant={summaryState}
          role="status"
        >
          <span className={styles.completionPendingIconWrap} aria-hidden="true">
            {getIcon(summaryState)}
          </span>
          <span>{getText(summaryState)}</span>
        </div>
      </div>
      <div className={styles.summaryMetrics}>
        <div className={styles.metricBlock}>
          <div className={styles.metricValue} data-automationid="gradebook-mandatory-progress">
            {progressMetrics.total > 0
              ? `${progressMetrics.completed}/${progressMetrics.total}`
              : GetTranslation('alm.overview.gradebook.scoreDash', true)}
          </div>
          <div className={styles.metricSub}>
            {GetTranslation('alm.overview.gradebook.requiredModulesProgress', true)}
          </div>
        </div>
        <div className={styles.metricDivider} aria-hidden="true" />
        <div className={styles.metricBlock}>
          <div className={styles.metricValueWithInfo}>
            <span data-automationid="gradebook-aggregate-banner">{aggregateFormatted}</span>
          </div>
          <div className={styles.metricSub}>
            {GetTranslation('alm.overview.gradebook.footer.aggregateScore', true)}
            <GradebookAggregateTooltip />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrimeTrainingGradebookSummary;

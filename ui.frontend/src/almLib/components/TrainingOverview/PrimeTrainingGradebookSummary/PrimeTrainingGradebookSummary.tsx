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

/** Figma S2_Icon_BadgeVerified_20_N — scalloped verified badge with checkmark */
const GradebookPassedIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    data-testid="icon-checkmark"
  >
    <path
      d="M10.0005 18.749C9.6709 18.749 9.34131 18.6855 9.03467 18.5576C8.40039 18.2939 7.86524 17.8516 7.48584 17.2773C7.27734 17.0137 6.92432 16.8711 6.58105 16.9121C5.94384 17.0498 5.26074 16.9893 4.63281 16.7334C4.0166 16.4834 3.51855 15.9854 3.26709 15.3662C3.01221 14.7412 2.95166 14.0596 3.09326 13.3955C3.12988 13.0693 2.98047 12.709 2.70654 12.501C2.15966 12.1484 1.70898 11.6084 1.4414 10.9649C1.18652 10.3516 1.18652 9.64844 1.44189 9.03516C1.70898 8.39161 2.15966 7.85157 2.74511 7.47168C2.98046 7.29102 3.12988 6.93066 3.0874 6.58106C2.95215 5.94239 3.01172 5.26075 3.2666 4.63477C3.51806 4.01563 4.0166 3.51758 4.63525 3.26661C5.26025 3.01368 5.94091 2.9502 6.60351 3.09278C6.92578 3.12598 7.27978 2.98536 7.48876 2.71973C7.86669 2.14746 8.40038 1.70606 9.03417 1.44141C9.64843 1.18848 10.3511 1.18653 10.9643 1.44141C11.5972 1.70508 12.1294 2.14453 12.5073 2.71289C12.7144 2.98242 13.0703 3.13086 13.4185 3.08691C14.0576 2.95312 14.7388 3.01074 15.3667 3.26464C15.9839 3.51757 16.4814 4.01562 16.7329 4.63183C16.9883 5.26074 17.0483 5.94238 16.9067 6.60546C16.8706 6.9248 17.0151 7.27929 17.2808 7.48925C17.8535 7.86718 18.2949 8.40136 18.5586 9.03515C18.8135 9.64843 18.8135 10.3516 18.5581 10.9648C18.291 11.6084 17.8403 12.1484 17.2549 12.5283C17.0195 12.709 16.8701 13.0693 16.9126 13.4189C17.0483 14.0596 16.9878 14.7412 16.7324 15.3672C16.4814 15.9853 15.9834 16.4834 15.3657 16.7344C14.7392 16.9902 14.0571 17.0498 13.393 16.9063C13.0664 16.8623 12.7075 17.0215 12.5019 17.293C12.4912 17.3076 12.4795 17.3213 12.4677 17.335C12.062 17.9111 11.5566 18.3115 10.9643 18.5576C10.6582 18.6855 10.3296 18.749 10.0005 18.749ZM8.69336 16.3867C8.72363 16.4268 8.75049 16.4697 8.77197 16.5127C8.94433 16.7686 9.24853 17.0225 9.61084 17.1729C9.8584 17.2754 10.1406 17.2773 10.3882 17.1729C10.7515 17.0225 11.0557 16.7686 11.27 16.4385C11.2812 16.4219 11.2935 16.4043 11.3066 16.3867C11.833 15.6914 12.7012 15.3193 13.5884 15.4219C13.6133 15.4248 13.686 15.4346 13.7105 15.4395C14.0776 15.5195 14.4531 15.4854 14.8008 15.3447C15.0464 15.2451 15.2436 15.0478 15.3433 14.8018C15.4849 14.4541 15.5181 14.0762 15.4399 13.708C15.4356 13.6895 15.4272 13.6279 15.4243 13.6094C15.3164 12.7188 15.6851 11.8399 16.3853 11.3076C16.769 11.0557 17.0225 10.751 17.1729 10.3887C17.2759 10.1416 17.2759 9.8584 17.1733 9.61133C17.0225 9.24903 16.7691 8.94434 16.4395 8.73145C16.4185 8.71778 16.398 8.70313 16.3784 8.6875C15.6763 8.14062 15.3174 7.27148 15.4233 6.39941C15.4263 6.37793 15.4351 6.31347 15.4399 6.29101C15.5186 5.92382 15.4849 5.54589 15.3433 5.19726C15.2436 4.95214 15.0459 4.7539 14.8013 4.65429C14.4541 4.51367 14.0757 4.47851 13.7095 4.55956C13.689 4.56347 13.6235 4.57323 13.603 4.57616C12.7187 4.67968 11.8486 4.31639 11.3179 3.62792C11.3003 3.60546 11.2837 3.583 11.2695 3.56151C11.0556 3.23143 10.751 2.97753 10.3877 2.82616C10.1416 2.7246 9.85692 2.7246 9.61082 2.82616C9.249 2.97753 8.94432 3.23143 8.73045 3.56151C8.7075 3.59667 8.68162 3.62987 8.6533 3.66112C8.09226 4.34178 7.24314 4.6826 6.39891 4.57616C6.37694 4.57421 6.31444 4.56444 6.29295 4.55956C5.92381 4.48144 5.54637 4.51561 5.1992 4.65624C4.95359 4.75585 4.75584 4.95409 4.65623 5.19921C4.51512 5.54687 4.48191 5.9248 4.56004 6.29198C4.56443 6.31053 4.57274 6.37206 4.57566 6.39061C4.68357 7.28123 4.31492 8.16014 3.61472 8.69237C3.23093 8.94432 2.97751 9.24901 2.82712 9.61132C2.72409 9.85839 2.72409 10.1416 2.82663 10.3887C2.97751 10.751 3.23093 11.0557 3.56052 11.2685C4.31491 11.8398 4.68357 12.7187 4.57663 13.6006C4.5737 13.622 4.56491 13.6865 4.56003 13.708C4.48191 14.0761 4.51511 14.4541 4.65622 14.8008C4.75632 15.0478 4.95358 15.2451 5.19772 15.3437C5.54782 15.4863 5.92428 15.5195 6.28952 15.4394C6.31638 15.4336 6.36472 15.4267 6.39206 15.4248C7.28561 15.3183 8.1626 15.6856 8.69336 16.3867Z"
      fill="currentColor"
    />
    <path
      d="M9.0376 13.3301C8.76416 13.3301 8.50489 13.208 8.32959 12.998L6.79346 11.1553C6.46778 10.7647 6.52051 10.1836 6.91162 9.85743C7.30176 9.53126 7.8833 9.58497 8.20947 9.97559L9.0166 10.9434L11.7768 7.43066C12.0908 7.03027 12.6699 6.95996 13.0708 7.27539C13.4712 7.58984 13.5405 8.16894 13.2261 8.56934L9.7622 12.9775C9.59032 13.1963 9.32909 13.3252 9.05077 13.3301H9.0376Z"
      fill="currentColor"
    />
  </svg>
);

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
  PASSED: <GradebookPassedIcon />,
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

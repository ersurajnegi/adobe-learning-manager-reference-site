import { memo, useCallback } from 'react';
import { Heading, lightTheme, Provider } from '@adobe/react-spectrum';
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
import { getALMConfig, getALMObject } from '../../utils/global';
import { GetTranslation } from '../../utils/translationService';
import { modifyTimeDDMMYY } from '../../utils/dateTime';
import { EXTERNAL_LEARNING_EMPTY_STATE_ICON, PLUS_ICON } from '../../utils/inline_svg';
import { useExternalLearning } from '../../hooks/externalLearning';
import styles from './PrimeExternalLearningContainer.module.css';

const STATUS_CONFIG: Record<string, { className: string; labelKey: string }> = {
  APPROVED: { className: styles.statusApproved, labelKey: 'text.externallearning.status.approved' },
  REJECTED: { className: styles.statusRejected, labelKey: 'text.externallearning.status.rejected' },
  PENDING:  { className: styles.statusPending,  labelKey: 'text.externallearning.status.pending' },
};

const getTitleValue = (submission: any): string => {
  const titleField = submission.attributes?.fields?.find((f: any) => f.id === 'title');
  return titleField?.value || '';
};

const StatusCell = ({ status }: { status: string }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['PENDING'];
  return (
    <div className={`${styles.statusCell} ${config.className}`}>
      <span className={styles.statusDot} />
      <span className={styles.statusText}>
        {GetTranslation(config.labelKey)}
      </span>
    </div>
  );
};

const SubmissionsTable = ({ submissions }: { submissions: any[] }) => {
  const locale = getALMConfig().locale || 'en-US';
  return (
    <div className={styles.table}>
      <div className={styles.tableHeader}>
        <div className={styles.colTitle}>{GetTranslation('text.externallearning.title')}</div>
        <div className={styles.colMeta}>{GetTranslation('text.externallearning.table.submittedOn')}</div>
        <div className={styles.colMeta}>{GetTranslation('text.externallearning.table.reviewStatus')}</div>
      </div>
      {submissions.map((submission) => (
        <div key={submission.id}>
          <div className={styles.tableRow}>
            <div className={styles.colTitle}>{getTitleValue(submission)}</div>
            <div className={styles.colMeta}>
              {modifyTimeDDMMYY(submission.attributes?.modifiedAt, locale)}
            </div>
            <div className={styles.colMeta}>
              <StatusCell status={submission.attributes?.status} />
            </div>
          </div>
          <div className={styles.rowSeparator} />
        </div>
      ))}
    </div>
  );
};

const ExternalLearningEmptyState = memo(() => (
  <div className={styles.emptyContainer}>
    <div className={styles.emptyIcon}>{EXTERNAL_LEARNING_EMPTY_STATE_ICON()}</div>
    <p className={styles.emptyTitle}>
      {GetTranslation('alm.text.externalLearning.emptyState.title', true)}
    </p>
    <p className={styles.emptyDescription}>
      {GetTranslation('alm.text.externalLearning.emptyState.description', true)}
    </p>
    <button
      className={`almButton primary ${styles.addButton}`}
      onClick={() => getALMObject().navigateToAddExternalLearningPage()}
    >
      {PLUS_ICON()}
      {GetTranslation('alm.text.externalLearning.addButton', true)}
    </button>
  </div>
));

ExternalLearningEmptyState.displayName = 'ExternalLearningEmptyState';

const PrimeExternalLearningContainer = () => {
  const { submissions, isLoading } = useExternalLearning();

  const handleNavigateToMyLearning = useCallback(
    () => getALMObject().navigateToMyLearningPage(),
    []
  );

  const renderContent = () => {
    if (isLoading) return <ALMLoader classes={styles.loader} />;
    if (!submissions.length) return <ExternalLearningEmptyState />;
    return <SubmissionsTable submissions={submissions} />;
  };

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={'light'}>
        <div className={styles.pageContainer}>
          <div className={styles.headerContainer}>
            <nav className={styles.breadcrumb} aria-label="breadcrumb">
              <button className={styles.breadcrumbLink} onClick={handleNavigateToMyLearning}>
                {GetTranslation('alm.text.myLearning', true)}
              </button>
              <span className={styles.breadcrumbSeparator}>{'>'}</span>
              <span className={styles.breadcrumbCurrent}>
                {GetTranslation('alm.text.externalLearning', true)}
              </span>
            </nav>
            <div className={styles.header}>
              <Heading
                level={1}
                UNSAFE_className={styles.label}
                data-automationid="externalLearningHeading"
              >
                {GetTranslation('alm.text.externalLearning', true)}
              </Heading>
              {!isLoading && submissions.length > 0 && (
                <button
                  className={`almButton primary ${styles.addButton}`}
                  onClick={() => getALMObject().navigateToAddExternalLearningPage()}
                >
                  {PLUS_ICON()}
                  {GetTranslation('alm.text.externalLearning.addButton', true)}
                </button>
              )}
            </div>
            <p className={styles.description}>
              {GetTranslation('alm.text.externalLearning.summary', true)}
            </p>
          </div>
          {renderContent()}
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeExternalLearningContainer;

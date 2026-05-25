import { useCallback, useEffect, useRef, useState } from 'react';
import { parseDate } from '@internationalized/date';
import { ToastContainer, ToastQueue } from '@react-spectrum/toast';
import {
  Checkbox,
  Content,
  Dialog,
  DialogContainer,
  Divider,
  Heading,
  lightTheme,
  Provider,
} from '@adobe/react-spectrum';
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
import { ALMPopup, ALMPopupContent } from '../ALMPopup/ALMPopup';
import { getALMConfig, getALMObject } from '../../utils/global';
import { GetTranslation, GetTranslationsReplaced } from '../../utils/translationService';
import { modifyTimeDDMMYY } from '../../utils/dateTime';
import { updateExternalLearning } from '../../utils/externalLearning';
import { useExternalLearningDetail, EnrichedField } from '../../hooks/externalLearning';
import {
  useExternalLearningForm,
  DateType,
  ExternalLearningFormOptions,
} from '../../hooks/externalLearning/useExternalLearningForm';
import { ExternalLearningSettings } from '../../hooks/externalLearning/useExternalLearningSettings';
import ExternalLearningFormFields from './ExternalLearningFormFields';
import ExternalLearningBreadcrumb from './ExternalLearningBreadcrumb';
import {
  STATUS_CONFIG,
  STATUS_STYLE_KEY,
  ExternalLearningStatus,
  safeGetFileName,
} from './externalLearningConstants';
import styles from './PrimeExternalLearningDetailContainer.module.css';
import addFormStyles from './PrimeExternalLearningAddForm.module.css';

const StatusBadge = ({ status }: { status: string }) => {
  const key = (
    STATUS_CONFIG[status as ExternalLearningStatus] ? status : 'PENDING'
  ) as ExternalLearningStatus;
  return (
    <span className={`${styles.statusBadge} ${styles[STATUS_STYLE_KEY[key]]}`}>
      {GetTranslation(STATUS_CONFIG[key].labelKey)}
    </span>
  );
};

const isNullish = (v: any): boolean => v == null || v === 'null' || v === '';

const isSafeUrl = (url: string): boolean => {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
};

// Defensive parseDate wrapper — legacy submissions can carry malformed timestamps
// (missing T separator, non-ISO formats), and parseDate throws on those.
const safeParseDate = (iso: string) => {
  try {
    return parseDate(iso.split('T')[0]);
  } catch {
    return null;
  }
};

const getFieldLabel = (field: EnrichedField): string => {
  if (field.type === 'TIMESTAMP') {
    const { start_date, end_date } = field.rawValue || {};
    const hasStart = !isNullish(start_date);
    const hasEnd = !isNullish(end_date);
    if (hasStart && hasEnd) return field.label;
    if (hasStart) return GetTranslation('text.externallearning.startDate');
    if (hasEnd) return GetTranslation('text.externallearning.endDate');
    return field.label;
  }
  return field.label;
};

const renderFieldValue = (field: EnrichedField, locale: string): React.ReactNode => {
  const { type, rawValue, id, options } = field;

  if (type === 'TIMESTAMP') {
    const { start_date, end_date } = rawValue || {};
    const hasStart = !isNullish(start_date);
    const hasEnd = !isNullish(end_date);
    if (!hasStart && !hasEnd) return '-';
    const fmt = (d: string) => modifyTimeDDMMYY(d, locale);
    if (hasStart && hasEnd) return `${fmt(start_date)} - ${fmt(end_date)}`;
    return fmt(hasStart ? start_date : end_date);
  }

  if (id === 'score') {
    const achieved = rawValue?.achieved_score;
    const max = rawValue?.max_score;
    if (isNullish(achieved) || isNullish(max)) return '-';
    return `${achieved} ${GetTranslation('text.externallearning.outOf')} ${max}`;
  }

  if (type === 'CHECKBOX') {
    const isChecked = rawValue === true || rawValue === 'true';
    return (
      <Checkbox isReadOnly isSelected={isChecked}>
        {field.description}
      </Checkbox>
    );
  }

  if (type === 'DROPDOWN') {
    if (!rawValue || !options) return rawValue || '-';
    const localeKey = locale.replace('-', '_');
    const option = options.find(o => o.option_id === rawValue);
    return option ? option.label[localeKey] || option.label['en_US'] || rawValue : rawValue || '-';
  }

  return rawValue != null && rawValue !== '' ? String(rawValue) : '-';
};

const handleDownload = async (url: string, fileName: string) => {
  if (!isSafeUrl(url)) {
    ToastQueue.negative(GetTranslation('alm.text.externalLearning.downloadError'), {
      timeout: 3000,
    });
    return;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
  } catch {
    ToastQueue.negative(GetTranslation('alm.text.externalLearning.downloadError'), {
      timeout: 3000,
    });
  }
};

const buildInitialFormState = (
  enrichedFields: EnrichedField[]
): { formValues: Record<string, any>; dateTypes: Record<string, DateType> } => {
  const formValues: Record<string, any> = {};
  const dateTypes: Record<string, DateType> = {};

  for (const f of enrichedFields) {
    const val = f.rawValue;
    if (val == null) continue;

    if (f.type === 'TIMESTAMP') {
      const sd = val.start_date;
      const ed = val.end_date;
      const startDate = !isNullish(sd) ? safeParseDate(sd) : null;
      const endDate = !isNullish(ed) ? safeParseDate(ed) : null;
      if (startDate && endDate) {
        dateTypes[f.id] = 'both';
        formValues[f.id] = { range: { start: startDate, end: endDate } };
      } else if (startDate) {
        dateTypes[f.id] = 'startDate';
        formValues[f.id] = { startDate };
      } else if (endDate) {
        dateTypes[f.id] = 'endDate';
        formValues[f.id] = { endDate };
      }
    } else if (f.id === 'score') {
      formValues[f.id] = {
        achievedScore: isNullish(val.achieved_score) ? '' : String(val.achieved_score),
        maxScore: isNullish(val.max_score) ? '' : String(val.max_score),
      };
    } else if (f.id === 'duration') {
      const parts = String(val).trim().split(' ');
      const rawUnit = parts[1] || 'Years';
      const unit = rawUnit.charAt(0).toUpperCase() + rawUnit.slice(1).toLowerCase();
      formValues[f.id] = { value: parts[0] || '', unit };
    } else {
      formValues[f.id] = val;
    }
  }

  return { formValues, dateTypes };
};

interface InlineEditFormProps {
  submissionId: string;
  settings: ExternalLearningSettings;
  formOptions: ExternalLearningFormOptions;
  pendingSubmit: boolean;
  onClearPendingSubmit: () => void;
  onSuccess: () => void;
}

const InlineEditForm = ({
  submissionId,
  settings,
  formOptions,
  pendingSubmit,
  onClearPendingSubmit,
  onSuccess,
}: InlineEditFormProps) => {
  const formState = useExternalLearningForm(settings, formOptions);
  const {
    isUploading,
    isSubmitting,
    setIsSubmitting,
    isConfirmOpen,
    setIsConfirmOpen,
    showToastBackdrop,
    setShowToastBackdrop,
    buildPayload,
    validateForm,
  } = formState;
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeToastRef = useRef<(() => void) | null>(null);

  const dismissActiveToast = () => {
    closeToastRef.current?.();
    closeToastRef.current = null;
  };

  useEffect(() => {
    if (!pendingSubmit) return;
    onClearPendingSubmit();
    if (validateForm()) setIsConfirmOpen(true);
  }, [pendingSubmit, validateForm, onClearPendingSubmit, setIsConfirmOpen]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) clearTimeout(navTimerRef.current);
      dismissActiveToast();
    };
  }, []);

  const handleSubmitConfirm = async () => {
    setIsConfirmOpen(false);
    setIsSubmitting(true);
    try {
      await updateExternalLearning(submissionId, buildPayload());
      setShowToastBackdrop(true);
      dismissActiveToast();
      closeToastRef.current = ToastQueue.info(
        GetTranslation('alm.text.externalLearning.submittedForReview'),
        { timeout: 2000 }
      );
      navTimerRef.current = setTimeout(() => {
        navTimerRef.current = null;
        dismissActiveToast();
        setShowToastBackdrop(false);
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error('Error updating external learning', error);
      dismissActiveToast();
      closeToastRef.current = ToastQueue.negative(
        GetTranslation('alm.text.externalLearning.submitError'),
        { timeout: 3000 }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <ExternalLearningFormFields form={settings} state={formState} />

      {(showToastBackdrop || isConfirmOpen) && <div className={addFormStyles.confirmBackdrop} />}
      <ALMPopup
        id="external-learning-update-confirm"
        direction="center"
        borderRadius="all"
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        closeOnClickOutside={false}
        dialogClass={addFormStyles.confirmDialog}
      >
        <ALMPopupContent>
          <p className={addFormStyles.confirmHeader}>
            {GetTranslation('alm.text.submitExternalLearning')}
          </p>
          <p className={addFormStyles.confirmBody}>
            {GetTranslation('alm.text.submitExternalLearning.message')}
          </p>
          <p className={addFormStyles.confirmBody}>
            {GetTranslation('alm.text.doYouWantToContinue')}
          </p>
          <div className={addFormStyles.confirmActions}>
            <button
              className={`almButton ${addFormStyles.cancelButton}`}
              onClick={() => setIsConfirmOpen(false)}
            >
              {GetTranslation('alm.overview.unenrollment.confirmationNo')}
            </button>
            <button
              className="almButton primary"
              disabled={isSubmitting || isUploading}
              onClick={handleSubmitConfirm}
            >
              {GetTranslation('alm.overview.unenrollment.confirmationYes')}
            </button>
          </div>
        </ALMPopupContent>
      </ALMPopup>
    </>
  );
};

interface Props {
  id: string;
}

const PrimeExternalLearningDetailContainer = ({ id }: Props) => {
  const { submission, enrichedFields, settings, reviewerName, isLoading } =
    useExternalLearningDetail(id);
  const locale = getALMConfig().locale || 'en-US';
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewContentType, setPreviewContentType] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const [editFormOptions, setEditFormOptions] = useState<ExternalLearningFormOptions>({});

  const handleNavigateToMyLearning = useCallback(
    () => getALMObject().navigateToMyLearningPage(),
    []
  );
  const handleNavigateToExternalLearning = useCallback(
    () => getALMObject().navigateToExternalLearningPage(),
    []
  );

  const title = submission?.title || '';
  const status = submission?.status || 'PENDING';
  const modifiedAt = submission?.modifiedAt;
  const submissionUrl: string = submission?.submissionUrl || '';
  const reviewerRemarks: string = submission?.reviewerComment || '';
  const attachmentFileName = submissionUrl ? safeGetFileName(submissionUrl) : '';
  const isImageAttachment = previewContentType
    ? previewContentType.startsWith('image/')
    : /\.(png|jpg|jpeg|gif|webp|svg|bmp)$/i.test(attachmentFileName);

  const handleOpenPreview = async () => {
    setIsPreviewLoading(true);
    setPreviewOpen(true);
    if (!previewContentType && submissionUrl) {
      try {
        const res = await fetch(submissionUrl, { method: 'HEAD' });
        setPreviewContentType(res.headers.get('Content-Type') || '');
      } catch {
        // CORS or network failure — extension fallback remains active
      }
    }
  };

  const handleStartEdit = () => {
    const { formValues, dateTypes } = buildInitialFormState(enrichedFields);
    setEditFormOptions({
      initialValues: formValues,
      initialDateTypes: dateTypes,
      initialSubmissionUrl: submissionUrl,
      initialFileNames: attachmentFileName ? { attachments: [attachmentFileName] } : {},
    });
    setEditKey(k => k + 1);
    setIsEditing(true);
  };

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={'light'}>
        <div className={styles.pageContainer}>
          <div className={styles.headerContainer}>
            <ExternalLearningBreadcrumb
              onMyLearningClick={handleNavigateToMyLearning}
              onExternalLearningClick={handleNavigateToExternalLearning}
              currentLabel={title}
            />
          </div>

          {isLoading && <ALMLoader classes={styles.loader} />}

          {!isLoading && submission && (
            <>
              {/* Header: title + status on left, action buttons on right */}
              <div className={styles.header}>
                <div className={styles.headerLeft}>
                  <Heading
                    level={1}
                    UNSAFE_className={styles.label}
                    data-automationid="externalLearningDetailHeading"
                  >
                    {title}
                  </Heading>
                  <StatusBadge status={status} />
                </div>

                {status === 'PENDING' && !isEditing && (
                  <button
                    className={`almButton primary ${styles.editButton}`}
                    onClick={handleStartEdit}
                  >
                    {GetTranslation('text.externallearning.detail.edit')}
                  </button>
                )}

                {isEditing && (
                  <div className={styles.editActions}>
                    <button
                      className={`almButton ${styles.cancelButton}`}
                      onClick={() => setIsEditing(false)}
                    >
                      {GetTranslation('alm.text.cancel', true)}
                    </button>
                    <button className="almButton primary" onClick={() => setPendingSubmit(true)}>
                      {GetTranslation('alm.text.submit', true)}
                    </button>
                  </div>
                )}
              </div>

              {modifiedAt && (
                <p className={styles.submittedLine}>
                  <span className={styles.submittedLabel}>
                    {GetTranslation('text.externallearning.detail.requestSubmittedOn')}
                  </span>{' '}
                  <span className={styles.submittedDate}>
                    {modifyTimeDDMMYY(modifiedAt, locale)}
                  </span>
                </p>
              )}

              <div className={styles.divider} />

              {/* Edit mode: inline form */}
              {isEditing && settings && (
                <InlineEditForm
                  key={editKey}
                  submissionId={id}
                  settings={settings}
                  formOptions={editFormOptions}
                  pendingSubmit={pendingSubmit}
                  onClearPendingSubmit={() => setPendingSubmit(false)}
                  onSuccess={() => getALMObject().navigateToExternalLearningPage()}
                />
              )}

              {/* View mode: two-column read-only body */}
              {!isEditing && (
                <div className={styles.contentBody}>
                  <div className={styles.fieldsColumn}>
                    {enrichedFields.map(field => (
                      <div key={field.id} className={styles.fieldItem}>
                        <span className={styles.fieldLabel}>{getFieldLabel(field)}</span>
                        <span className={styles.fieldValue}>{renderFieldValue(field, locale)}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.sideColumn}>
                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>
                        {GetTranslation('text.externallearning.attachments')}
                      </span>
                      {submissionUrl ? (
                        <div className={styles.attachmentRow}>
                          <span className={styles.attachmentName}>{attachmentFileName}</span>
                          <div className={styles.attachmentActions}>
                            <button className={styles.attachmentAction} onClick={handleOpenPreview}>
                              {GetTranslation('text.externallearning.detail.view')}
                            </button>
                            <button
                              className={styles.attachmentAction}
                              onClick={() => handleDownload(submissionUrl, attachmentFileName)}
                            >
                              {GetTranslation('text.externallearning.detail.download')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className={styles.fieldValue}>-</span>
                      )}
                    </div>

                    <div className={styles.fieldItem}>
                      <span className={styles.fieldLabel}>
                        {GetTranslation('text.externallearning.detail.reviewerRemarks')}
                      </span>
                      <span className={styles.fieldValue}>{reviewerRemarks || '-'}</span>
                      {(reviewerName || submission?.reviewedAt) && (
                        <span className={styles.reviewedByLine}>
                          {GetTranslationsReplaced('alm.externalLearning.reviewedByOn', {
                            name: reviewerName,
                            date: modifyTimeDDMMYY(submission?.reviewedAt || '', locale),
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {!isEditing && (
          <DialogContainer
            onDismiss={() => {
              setPreviewOpen(false);
              setIsPreviewLoading(false);
            }}
            isDismissable
          >
            {previewOpen && (
              <Dialog UNSAFE_className={styles.previewDialog}>
                <Heading>{attachmentFileName}</Heading>
                <Divider />
                <Content UNSAFE_className={styles.previewContent}>
                  {isPreviewLoading && <ALMLoader classes={styles.previewLoader} />}
                  {isSafeUrl(submissionUrl) &&
                    (isImageAttachment ? (
                      <img
                        src={submissionUrl}
                        className={`${styles.previewImage}${isPreviewLoading ? ` ${styles.hidden}` : ''}`}
                        alt={attachmentFileName}
                        onLoad={() => setIsPreviewLoading(false)}
                      />
                    ) : (
                      <iframe
                        src={submissionUrl}
                        className={`${styles.previewIframe}${isPreviewLoading ? ` ${styles.hidden}` : ''}`}
                        title={attachmentFileName}
                        sandbox="allow-scripts"
                        onLoad={() => setIsPreviewLoading(false)}
                      />
                    ))}
                </Content>
              </Dialog>
            )}
          </DialogContainer>
        )}
        <ToastContainer />
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeExternalLearningDetailContainer;

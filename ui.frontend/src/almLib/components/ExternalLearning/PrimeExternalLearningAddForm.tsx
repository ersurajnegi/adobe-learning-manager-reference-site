import { useCallback, useState } from 'react';
import { ToastContainer, ToastQueue } from '@react-spectrum/toast';
import {
  Checkbox,
  DatePicker,
  DateRangePicker,
  Heading,
  Item,
  Picker,
  Radio,
  RadioGroup,
  TextField,
  lightTheme,
  Provider,
} from '@adobe/react-spectrum';
import { Button as AriaButton, DropZone, FileTrigger } from 'react-aria-components';
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
import { ALMPopup, ALMPopupContent } from '../ALMPopup/ALMPopup';
import { getALMConfig, getALMObject } from '../../utils/global';
import { FILE_UPLOAD_ICON } from '../../utils/inline_svg';
import { GetTranslation } from '../../utils/translationService';
import { useExternalLearningAddForm } from '../../hooks/externalLearning';
import { ExternalLearningField } from '../../hooks/externalLearning/useExternalLearningSettings';
import styles from './PrimeExternalLearningAddForm.module.css';

type DateType = 'startDate' | 'endDate' | 'both';

const getLocalizedRecord = (record: Record<string, string>): string => {
  const locale = getALMConfig().locale || 'en-US';
  if (record[locale]) return record[locale];
  const normalized = locale.replace('-', '_');
  const denormalized = locale.replace('_', '-');
  return record[normalized] || record[denormalized] || record['en_US'] || record['en-US'] || Object.values(record)[0] || '';
};

const getLabel = (label: string | Record<string, string>): string => {
  if (typeof label === 'string') return GetTranslation(label);
  return getLocalizedRecord(label);
};

const getCustomFieldValue = (value: string | Record<string, string>): string => {
  if (typeof value === 'string') return value;
  return getLocalizedRecord(value);
};

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

const PrimeExternalLearningAddForm = () => {
  const { externalLearningForm, isLoading, uploadAttachment, submitExternalLearning } = useExternalLearningAddForm();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [dateTypes, setDateTypes] = useState<Record<string, DateType>>({});
  const [fileNames, setFileNames] = useState<Record<string, string[]>>({});
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [scoreError, setScoreError] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToastBackdrop, setShowToastBackdrop] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleNavigateToMyLearning = useCallback(
    () => getALMObject().navigateToMyLearningPage(),
    []
  );
  const handleCancel = useCallback(
    () => getALMObject().navigateToExternalLearningPage(),
    []
  );

  const setFieldValue = (id: string, value: any) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleFiles = async (id: string, files: File[]) => {
    if (!files.length) return;
    const file = files[0];
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setFileErrors((prev) => ({ ...prev, [id]: GetTranslation('text.externallearning.file.invalidType') }));
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileErrors((prev) => ({ ...prev, [id]: GetTranslation('text.externallearning.file.tooLarge') }));
      return;
    }
    setFileErrors((prev) => ({ ...prev, [id]: '' }));
    setFileNames((prev) => ({ ...prev, [id]: [file.name] }));
    setFieldValue(id, [file]);
    setIsUploading(true);
    const url = await uploadAttachment(file);
    setIsUploading(false);
    if (url) {
      setSubmissionUrl(url);
      setFieldErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } else {
      setFileErrors((prev) => ({ ...prev, [id]: GetTranslation('text.externallearning.file.uploadFailed') }));
      setFileNames((prev) => ({ ...prev, [id]: [] }));
      setFieldValue(id, null);
      setSubmissionUrl('');
    }
  };

  const buildPayload = () => {
    const fields: any[] = [];

    externalLearningForm?.coreFields?.forEach((field: ExternalLearningField) => {
      if (!field.enabled || field.id === 'attachments') return;

      const rawValue = formValues[field.id];
      let value: any;

      if (field.id === 'date' && field.type === 'TIMESTAMP') {
        const dateType = dateTypes[field.id] || 'startDate';
        value = {
          start_date:
            dateType === 'startDate' && rawValue?.startDate
              ? `${rawValue.startDate.toString()}T00:00:00Z`
              : dateType === 'both' && rawValue?.range?.start
              ? `${rawValue.range.start.toString()}T00:00:00Z`
              : null,
          end_date:
            dateType === 'endDate' && rawValue?.endDate
              ? `${rawValue.endDate.toString()}T00:00:00Z`
              : dateType === 'both' && rawValue?.range?.end
              ? `${rawValue.range.end.toString()}T00:00:00Z`
              : null,
        };
      } else if (field.id === 'score' && field.type === 'NUMBER') {
        value = {
          achieved_score: rawValue?.achievedScore ? Number(rawValue.achievedScore) : null,
          max_score: rawValue?.maxScore ? Number(rawValue.maxScore) : null,
        };
      } else if (field.id === 'duration' && field.type === 'TEXT') {
        value = rawValue?.value
          ? `${rawValue.value} ${(rawValue.unit || 'YEARS').toLowerCase()}`
          : null;
      } else {
        value = rawValue || null;
      }

      fields.push({ id: field.id, type: field.type, value });
    });

    externalLearningForm?.customFields?.forEach((field: ExternalLearningField) => {
      if (!field.enabled) return;

      const rawValue = formValues[field.id];
      let value: any;

      if (field.type === 'CHECKBOX') {
        value = rawValue ?? false;
      } else {
        value = rawValue || null;
      }

      fields.push({ id: field.id, type: field.type, value });
    });

    return {
      data: {
        type: 'externalLearning',
        attributes: {
          submissionUrl,
          fields,
        },
      },
    };
  };

  const REQUIRED_ERROR = GetTranslation('alm.feedback.text.required');

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    externalLearningForm?.coreFields?.forEach((field: ExternalLearningField) => {
      if (!field.enabled || !field.mandatory) return;
      const rawValue = formValues[field.id];

      if (field.id === 'date' && field.type === 'TIMESTAMP') {
        const dateType = dateTypes[field.id] || 'startDate';
        const hasDate =
          (dateType === 'startDate' && rawValue?.startDate) ||
          (dateType === 'endDate' && rawValue?.endDate) ||
          (dateType === 'both' && rawValue?.range?.start && rawValue?.range?.end);
        if (!hasDate) errors[field.id] = REQUIRED_ERROR;
      } else if (field.id === 'score' && field.type === 'NUMBER') {
        if (!rawValue?.achievedScore) errors[field.id] = REQUIRED_ERROR;
      } else if (field.id === 'duration' && field.type === 'TEXT') {
        if (!rawValue?.value) errors[field.id] = REQUIRED_ERROR;
      } else if (field.type === 'FILE_UPLOAD') {
        if (!submissionUrl) errors[field.id] = REQUIRED_ERROR;
      } else if (field.type === 'TEXT') {
        if (!rawValue || !String(rawValue).trim()) errors[field.id] = REQUIRED_ERROR;
      }
    });

    externalLearningForm?.customFields?.forEach((field: ExternalLearningField) => {
      if (!field.enabled || !field.mandatory) return;
      const rawValue = formValues[field.id];

      if (field.type === 'TEXT' || field.type === 'NUMBER') {
        if (!rawValue || !String(rawValue).trim()) errors[field.id] = REQUIRED_ERROR;
      } else if (field.type === 'CHECKBOX') {
        if (rawValue !== true) errors[field.id] = REQUIRED_ERROR;
      } else if (field.type === 'DROPDOWN') {
        if (!rawValue) errors[field.id] = REQUIRED_ERROR;
      } else if (field.type === 'TIMESTAMP') {
        const dateType = dateTypes[field.id] || 'startDate';
        const hasDate =
          (dateType === 'startDate' && rawValue?.startDate) ||
          (dateType === 'endDate' && rawValue?.endDate) ||
          (dateType === 'both' && rawValue?.range?.start && rawValue?.range?.end);
        if (!hasDate) errors[field.id] = REQUIRED_ERROR;
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitConfirm = async () => {
    setIsConfirmOpen(false);
    setIsSubmitting(true);
    try {
      await submitExternalLearning(buildPayload());
      setShowToastBackdrop(true);
      ToastQueue.info(GetTranslation('alm.text.externalLearning.submittedForReview'), { timeout: 2000 });
      setTimeout(() => {
        setShowToastBackdrop(false);
        getALMObject().navigateToExternalLearningPage();
      }, 2000);
    } catch (error) {
      console.error('Error submitting external learning', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: ExternalLearningField) => {
    const label = getLabel(field.label);
    const dateType = dateTypes[field.id] || 'startDate';
    const labelClass = `${styles.fieldLabel}${field.mandatory ? ` ${styles.fieldLabelRequired}` : ''}`;

    if ((field.id === 'title' || field.id === 'description_notes') && field.type === 'TEXT') {
      const descKey = field.id === 'title'
        ? 'text.externallearning.title.desc'
        : 'text.externallearning.description.notes.desc';
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <TextField
            label={<span className={labelClass}>{label}</span>}
            labelPosition="top"
            placeholder={GetTranslation(descKey)}
            value={formValues[field.id] || ''}
            onChange={(val) => setFieldValue(field.id, val)}
            maxLength={2048}
            width="100%"
            UNSAFE_className={styles.fieldInput}
          />
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
        </div>
      );
    }

    if (field.id === 'score' && field.type === 'NUMBER') {
      const validateScore = (achievedScore: string, maxScore: string) => {
        if (achievedScore && maxScore && Number(achievedScore) > Number(maxScore)) {
          setScoreError(GetTranslation('text.externallearning.score.exceeded'));
        } else {
          setScoreError('');
        }
      };
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <div className={styles.scoreRow}>
            <TextField
              aria-label={label}
              inputMode="numeric"
              value={formValues[field.id]?.achievedScore || ''}
              onChange={(val) => {
                if (val === '' || /^\d*$/.test(val)) {
                  const updated = { ...formValues[field.id], achievedScore: val };
                  setFieldValue(field.id, updated);
                  validateScore(val, updated.maxScore || '');
                }
              }}
              UNSAFE_className={styles.scoreInput}
            />
            <span className={styles.scoreText}>{GetTranslation('text.externallearning.outOf')}</span>
            <TextField
              aria-label={`${label} max`}
              inputMode="numeric"
              value={formValues[field.id]?.maxScore || ''}
              onChange={(val) => {
                if (val === '' || /^\d*$/.test(val)) {
                  const updated = { ...formValues[field.id], maxScore: val };
                  setFieldValue(field.id, updated);
                  validateScore(updated.achievedScore || '', val);
                }
              }}
              UNSAFE_className={styles.scoreInput}
            />
            <span className={styles.scoreText}>{GetTranslation('text.externallearning.marks')}</span>
          </div>
          {scoreError && <p className={styles.errorText}>{scoreError}</p>}
          {!scoreError && fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
          <p className={styles.fieldDescription}>{GetTranslation('text.externallearning.score.desc')}</p>
        </div>
      );
    }

    if (field.id === 'date' && field.type === 'TIMESTAMP') {
      return (
        <div key={field.id} className={styles.timestampContainer}>
          <span className={labelClass}>{label}</span>
          <RadioGroup
            aria-label={label}
            value={dateType}
            onChange={(val) =>
              setDateTypes((prev) => ({ ...prev, [field.id]: val as DateType }))
            }
          >
            <Radio value="startDate">{GetTranslation('text.externallearning.startDate')}</Radio>
            <Radio value="endDate">{GetTranslation('text.externallearning.endDate')}</Radio>
            <Radio value="both">{GetTranslation('text.externallearning.bothStartEndDate')}</Radio>
          </RadioGroup>

          {(dateType === 'startDate' || dateType === 'endDate') && (
            <DatePicker
              aria-label={dateType === 'startDate' ? 'Start Date' : 'End Date'}
              value={formValues[field.id]?.[dateType] ?? null}
              onChange={(val) =>
                setFieldValue(field.id, { ...formValues[field.id], [dateType]: val })
              }
              width="239px"
              marginStart="25px"
            />
          )}

          {dateType === 'both' && (
            <DateRangePicker
              aria-label="Date Range"
              value={formValues[field.id]?.range ?? null}
              onChange={(val) => setFieldValue(field.id, { range: val })}
              width="239px"
              marginStart="25px"
            />
          )}
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
          <p className={styles.dateFieldDescription}>{GetTranslation('text.externallearning.date.desc')}</p>
        </div>
      );
    }

    if (field.id === 'duration' && field.type === 'TEXT') {
      return (
        <div key={field.id} className={styles.durationContainer}>
          <span className={labelClass}>{label}</span>
          <div className={styles.durationInputRow}>
            <TextField
              aria-label={label}
              inputMode="numeric"
              value={formValues[field.id]?.value || ''}
              onChange={(val) => {
                if (val === '' || /^\d*$/.test(val))
                  setFieldValue(field.id, { ...formValues[field.id], value: val });
              }}
              UNSAFE_className={styles.durationValueInput}
            />
            <Picker
              aria-label={GetTranslation('text.externallearning.duration')}
              selectedKey={formValues[field.id]?.unit || 'YEARS'}
              onSelectionChange={(key) =>
                setFieldValue(field.id, { ...formValues[field.id], unit: key })
              }
              UNSAFE_className={styles.durationPicker}
            >
              <Item key="YEARS">{GetTranslation('text.externallearning.years')}</Item>
              <Item key="MONTHS">{GetTranslation('text.externallearning.months')}</Item>
              <Item key="DAYS">{GetTranslation('text.externallearning.days')}</Item>
            </Picker>
          </div>
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
          <p className={styles.fieldDescription}>{GetTranslation('text.externallearning.duration.desc')}</p>
        </div>
      );
    }

    if (field.id === 'attachments' && field.type === 'FILE_UPLOAD') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <DropZone
            className={({ isDropTarget }) =>
              `${styles.fileUploadZone}${isDropTarget ? ` ${styles.fileUploadDragOver}` : ''}`
            }
            onDrop={async (e) => {
              const fileItems = e.items.filter((item) => item.kind === 'file');
              const files = await Promise.all(fileItems.map((item: any) => item.getFile()));
              await handleFiles(field.id, files);
            }}
          >
            {FILE_UPLOAD_ICON()}
            <p className={styles.fileUploadText}>{GetTranslation('text.externallearning.dragDropFile')}</p>
            <div className={styles.fileUploadTextBlock}>
              <p className={styles.fileUploadOrText}>{GetTranslation('text.externallearning.orSelectFile')}</p>
              <p className={styles.fileUploadFormats}>{GetTranslation('text.externallearning.supportedFormats')}</p>
            </div>
            <FileTrigger
              acceptedFileTypes={ACCEPTED_FILE_TYPES}
              onSelect={async (fileList) => {
                if (fileList) await handleFiles(field.id, Array.from(fileList));
              }}
            >
              <AriaButton className={styles.browseFilesButton}>
                {GetTranslation('text.externallearning.browseFiles')}
              </AriaButton>
            </FileTrigger>
            {isUploading && (
              <p className={styles.fileUploadingText}>{GetTranslation('text.externallearning.file.uploading')}</p>
            )}
            {!isUploading && fileNames[field.id]?.length > 0 && (
              <ul className={styles.fileList}>
                {fileNames[field.id].map((name) => (
                  <li key={name} className={styles.fileName}>
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </DropZone>
          {(fileErrors[field.id] || fieldErrors[field.id]) && (
            <p className={styles.errorText}>{fileErrors[field.id] || fieldErrors[field.id]}</p>
          )}
        </div>
      );
    }

    return null;
  };

  const renderCustomField = (field: ExternalLearningField) => {
    const label = getCustomFieldValue(field.label);
    const description = field.description ? getCustomFieldValue(field.description) : '';
    const labelClass = `${styles.fieldLabel}${field.mandatory ? ` ${styles.fieldLabelRequired}` : ''}`;

    if (field.type === 'TEXT') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <TextField
            label={<span className={labelClass}>{label}</span>}
            labelPosition="top"
            placeholder={description || undefined}
            value={formValues[field.id] || ''}
            onChange={(val) => setFieldValue(field.id, val)}
            width="100%"
            UNSAFE_className={styles.fieldInput}
          />
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
        </div>
      );
    }

    if (field.type === 'NUMBER') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <TextField
            label={<span className={labelClass}>{label}</span>}
            labelPosition="top"
            inputMode="numeric"
            placeholder={description || undefined}
            value={formValues[field.id] || ''}
            onChange={(val) => {
              if (val === '' || /^\d*$/.test(val)) setFieldValue(field.id, val);
            }}
            width="100%"
            UNSAFE_className={styles.fieldInput}
          />
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
        </div>
      );
    }

    if (field.type === 'CHECKBOX') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <Checkbox
            isSelected={formValues[field.id] || false}
            onChange={(val) => setFieldValue(field.id, val)}
          >
            {description}
          </Checkbox>
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
        </div>
      );
    }

    if (field.type === 'DROPDOWN' && field.options?.length) {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <Picker
            aria-label={label}
            selectedKey={formValues[field.id] ?? null}
            onSelectionChange={(key) => setFieldValue(field.id, key)}
            width="100%"
            UNSAFE_className={styles.fieldInput}
          >
            {field.options.map((opt) => (
              <Item key={opt.option_id}>{getLocalizedRecord(opt.label)}</Item>
            ))}
          </Picker>
          {description && <p className={styles.fieldDescription}>{description}</p>}
          {fieldErrors[field.id] && <p className={styles.errorText}>{fieldErrors[field.id]}</p>}
        </div>
      );
    }

    return null;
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
              <span className={styles.breadcrumbCurrent} onClick={handleCancel}>
                {GetTranslation('alm.text.externalLearning', true)}
              </span>
            </nav>

            <div className={styles.header}>
              <Heading
                level={1}
                UNSAFE_className={styles.label}
                data-automationid="addExternalLearningHeading"
              >
                {GetTranslation('alm.text.addExternalLearning', true)}
              </Heading>
              <div className={styles.actions}>
                <button className={`almButton ${styles.cancelButton}`} onClick={handleCancel}>
                  {GetTranslation('alm.text.cancel', true)}
                </button>
                <button
                  className="almButton primary"
                  type="button"
                  disabled={isUploading || isSubmitting}
                  onClick={() => { if (validateForm()) setIsConfirmOpen(true); }}
                >
                  {GetTranslation('alm.text.submit', true)}
                </button>
              </div>
            </div>

            <p className={styles.description}>
              {GetTranslation('alm.text.addExternalLearning.description', true)}
            </p>
          </div>

          {isLoading && <ALMLoader classes={styles.loader} />}

          {!isLoading && externalLearningForm && (
            <div className={styles.formSection}>
              <div className={styles.fieldsColumn}>
                {externalLearningForm.coreFields
                  .filter((f: ExternalLearningField) => f.enabled && f.id !== 'attachments')
                  .map(renderField)}
                {externalLearningForm.customFields?.filter((f: ExternalLearningField) => f.enabled).map(renderCustomField)}
              </div>
              <div className={styles.attachmentsColumn}>
                {externalLearningForm.coreFields
                  .filter((f: ExternalLearningField) => f.enabled && f.id === 'attachments')
                  .map(renderField)}
              </div>
            </div>
          )}

          {showToastBackdrop && <div className={styles.confirmBackdrop} />}
          {isConfirmOpen && <div className={styles.confirmBackdrop} />}
          <ALMPopup
            id="external-learning-submit-confirm"
            direction="center"
            borderRadius="all"
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            closeOnClickOutside={false}
            dialogClass={styles.confirmDialog}
          >
            <ALMPopupContent>
              <p className={styles.confirmHeader}>
                {GetTranslation('alm.text.submitExternalLearning')}
              </p>
              <p className={styles.confirmBody}>
                {GetTranslation('alm.text.submitExternalLearning.message')}
              </p>
              <p className={styles.confirmBody}>
                {GetTranslation('alm.text.doYouWantToContinue')}
              </p>
              <div className={styles.confirmActions}>
                <button
                  className={`almButton ${styles.cancelButton}`}
                  onClick={() => setIsConfirmOpen(false)}
                >
                  {GetTranslation('alm.overview.unenrollment.confirmationNo')}
                </button>
                <button
                  className="almButton primary"
                  onClick={handleSubmitConfirm}
                >
                  {GetTranslation('alm.overview.unenrollment.confirmationYes')}
                </button>
              </div>
            </ALMPopupContent>
          </ALMPopup>
        </div>
        <ToastContainer />
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeExternalLearningAddForm;

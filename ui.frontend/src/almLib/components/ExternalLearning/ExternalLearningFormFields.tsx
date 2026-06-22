import {
  Checkbox,
  DatePicker,
  DateRangePicker,
  Item,
  Picker,
  Radio,
  RadioGroup,
  TextField,
} from '@adobe/react-spectrum';
import { Button as AriaButton, DropZone, FileTrigger } from 'react-aria-components';
import {
  FILE_UPLOAD_ICON,
  FILE_UPLOAD_LOADING_ICON,
  FILE_UPLOADED_IMAGE_ICON,
  FILE_UPLOADED_PDF_ICON,
  FILE_UPLOADED_DOC_ICON,
  FILE_UPLOAD_GENERIC_FILE_TYPE_ICON,
} from '../../utils/inline_svg';
import { GetTranslation } from '../../utils/translationService';
import {
  ExternalLearningField,
  ExternalLearningSettings,
} from '../../hooks/externalLearning/useExternalLearningSettings';
import { ExternalLearningFormState } from '../../hooks/externalLearning/useExternalLearningForm';
import {
  ACCEPTED_FILE_TYPES,
  getLocalizedRecord,
  safeGetFileName,
} from './externalLearningConstants';
import styles from './PrimeExternalLearningAddForm.module.css';

const getUploadedFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf':
      return FILE_UPLOADED_PDF_ICON();
    case 'doc':
    case 'docx':
      return FILE_UPLOADED_DOC_ICON();
    case 'jpg':
    case 'jpeg':
    case 'png':
      return FILE_UPLOADED_IMAGE_ICON();
    default:
      return FILE_UPLOAD_GENERIC_FILE_TYPE_ICON();
  }
};

const getLabel = (label: string | Record<string, string>): string => {
  if (typeof label === 'string') return GetTranslation(label);
  return getLocalizedRecord(label);
};

const getCustomFieldValue = (value: string | Record<string, string>): string => {
  if (typeof value === 'string') return value;
  return getLocalizedRecord(value);
};

interface Props {
  form: ExternalLearningSettings;
  state: ExternalLearningFormState;
}

const ExternalLearningFormFields = ({ form, state }: Props) => {
  const {
    formValues,
    dateTypes,
    setDateTypes,
    fileNames,
    fileErrors,
    scoreError,
    setScoreError,
    submissionUrl,
    isUploading,
    fieldErrors,
    setFieldValue,
    handleFiles,
  } = state;

  const renderError = (message: string) => (
    <p className={styles.errorText}>
      <span className={styles.errorIcon}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9.99936 15.1233C9.76871 15.1315 9.54398 15.0496 9.37275 14.895C9.04242 14.5304 9.04242 13.9751 9.37275 13.6104C9.5421 13.4521 9.76758 13.3677 9.99939 13.3757C10.2357 13.3662 10.4653 13.4559 10.6324 13.6231C10.7945 13.7908 10.8816 14.017 10.8738 14.2499C10.8862 14.4846 10.8042 14.7145 10.6461 14.8886C10.4725 15.0531 10.2382 15.1382 9.99936 15.1233Z" fill="#F03823"/>
          <path d="M10 11.75C9.58594 11.75 9.25 11.4141 9.25 11V7C9.25 6.58594 9.58594 6.25 10 6.25C10.4141 6.25 10.75 6.58594 10.75 7V11C10.75 11.4141 10.4141 11.75 10 11.75Z" fill="#F03823"/>
          <path d="M16.7335 18H3.26666C2.46637 18 1.74371 17.5898 1.33404 16.9023C0.924375 16.2148 0.906795 15.3838 1.28766 14.6797L8.02106 2.23242C8.41461 1.50488 9.17292 1.05273 10.0001 1.05273C10.8272 1.05273 11.5855 1.50488 11.9791 2.23242L18.7125 14.6797C19.0933 15.3838 19.0757 16.2149 18.6661 16.9024C18.2564 17.5899 17.5338 18 16.7335 18ZM10.0001 2.55273C9.86578 2.55273 9.5323 2.59082 9.34039 2.94531L2.60699 15.3926C2.42388 15.7315 2.5567 16.0244 2.62261 16.1338C2.68805 16.2441 2.8819 16.5 3.26666 16.5H16.7335C17.1182 16.5 17.3121 16.2441 17.3775 16.1338C17.4434 16.0244 17.5762 15.7315 17.3931 15.3926L10.6597 2.94531C10.4678 2.59082 10.1343 2.55273 10.0001 2.55273Z" fill="#F03823"/>
        </svg>
      </span>
      {message}
    </p>
  );

  const renderField = (field: ExternalLearningField) => {
    const label = getLabel(field.label);
    const dateType = dateTypes[field.id] || 'startDate';
    const labelClass = `${styles.fieldLabel}${field.mandatory ? ` ${styles.fieldLabelRequired}` : ''}`;

    if ((field.id === 'title' || field.id === 'description_notes') && field.type === 'TEXT') {
      const descKey =
        field.id === 'title'
          ? 'text.externallearning.title.desc'
          : 'text.externallearning.description.notes.desc';
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <TextField
            label={<span className={labelClass}>{label}</span>}
            labelPosition="top"
            placeholder={GetTranslation(descKey)}
            value={formValues[field.id] || ''}
            onChange={val => setFieldValue(field.id, val)}
            maxLength={2048}
            width="100%"
            UNSAFE_className={styles.fieldInput}
            validationState={fieldErrors[field.id] ? 'invalid' : undefined}
          />
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
        </div>
      );
    }

    if (field.id === 'score' && field.type === 'NUMBER') {
      const validateScore = (achieved: string, max: string) => {
        if (achieved && max && Number(achieved) > Number(max)) {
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
              onChange={val => {
                if (val === '' || /^\d*$/.test(val)) {
                  const updated = { ...formValues[field.id], achievedScore: val };
                  setFieldValue(field.id, updated);
                  validateScore(val, updated.maxScore || '');
                }
              }}
              UNSAFE_className={styles.scoreInput}
              validationState={fieldErrors[field.id] ? 'invalid' : undefined}
            />
            <span className={styles.scoreText}>
              {GetTranslation('text.externallearning.outOf')}
            </span>
            <TextField
              aria-label={`${label} max`}
              inputMode="numeric"
              value={formValues[field.id]?.maxScore || ''}
              onChange={val => {
                if (val === '' || /^\d*$/.test(val)) {
                  const updated = { ...formValues[field.id], maxScore: val };
                  setFieldValue(field.id, updated);
                  validateScore(updated.achievedScore || '', val);
                }
              }}
              UNSAFE_className={styles.scoreInput}
              validationState={fieldErrors[field.id] ? 'invalid' : undefined}
            />
            <span className={styles.scoreText}>
              {GetTranslation('text.externallearning.marks')}
            </span>
          </div>
          {scoreError && renderError(scoreError)}
          {!scoreError && fieldErrors[field.id] && renderError(fieldErrors[field.id])}
          <p className={styles.fieldDescription}>
            {GetTranslation('text.externallearning.score.desc')}
          </p>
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
            onChange={val => setDateTypes(prev => ({ ...prev, [field.id]: val as any }))}
          >
            <Radio value="startDate">{GetTranslation('text.externallearning.startDate')}</Radio>
            <Radio value="endDate">{GetTranslation('text.externallearning.endDate')}</Radio>
            <Radio value="both">{GetTranslation('text.externallearning.bothStartEndDate')}</Radio>
          </RadioGroup>
          {(dateType === 'startDate' || dateType === 'endDate') && (
            <DatePicker
              aria-label={
                dateType === 'startDate'
                  ? GetTranslation('text.externallearning.startDate')
                  : GetTranslation('text.externallearning.endDate')
              }
              value={formValues[field.id]?.[dateType] ?? null}
              onChange={val =>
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
              onChange={val => setFieldValue(field.id, { range: val })}
              width="239px"
              marginStart="25px"
            />
          )}
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
          <p className={styles.dateFieldDescription}>
            {GetTranslation('text.externallearning.date.desc')}
          </p>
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
              onChange={val => {
                if (val === '' || /^\d*$/.test(val))
                  setFieldValue(field.id, { ...formValues[field.id], value: val });
              }}
              UNSAFE_className={styles.durationValueInput}
              validationState={fieldErrors[field.id] ? 'invalid' : undefined}
            />
            <Picker
              aria-label={GetTranslation('text.externallearning.duration')}
              selectedKey={formValues[field.id]?.unit || 'Years'}
              onSelectionChange={key =>
                setFieldValue(field.id, { ...formValues[field.id], unit: key })
              }
              UNSAFE_className={styles.durationPicker}
            >
              <Item key="Years">{GetTranslation('text.externallearning.years')}</Item>
              <Item key="Months">{GetTranslation('text.externallearning.months')}</Item>
              <Item key="Days">{GetTranslation('text.externallearning.days')}</Item>
            </Picker>
          </div>
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
          <p className={styles.fieldDescription}>
            {GetTranslation('text.externallearning.duration.desc')}
          </p>
        </div>
      );
    }

    if (field.id === 'attachments' && field.type === 'FILE_UPLOAD') {
      const uploadedFileName =
        fileNames[field.id]?.[0] ||
        (!isUploading && submissionUrl ? safeGetFileName(submissionUrl) : '');
      const isUploaded = !isUploading && !!uploadedFileName;

      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <DropZone
            className={({ isDropTarget }) =>
              `${styles.fileUploadZone}${isDropTarget ? ` ${styles.fileUploadDragOver}` : ''}${fieldErrors[field.id] ? ` ${styles.fileUploadZoneError}` : ''}`
            }
            onDrop={async e => {
              const items = e.items.filter(item => item.kind === 'file');
              const files = await Promise.all(items.map((item: any) => item.getFile()));
              await handleFiles(field.id, files);
            }}
          >
            {isUploading ? (
              <>
                <div className={styles.loadingIconWrapper}>{FILE_UPLOAD_LOADING_ICON()}</div>
                {fileNames[field.id]?.[0] && (
                  <p className={styles.fileName}>{fileNames[field.id]?.[0]}</p>
                )}
                <AriaButton className={styles.uploadingButton} isDisabled>
                  {GetTranslation('text.externallearning.file.uploading')}
                </AriaButton>
              </>
            ) : isUploaded ? (
              <>
                {getUploadedFileIcon(uploadedFileName)}
                <p className={styles.fileName}>{uploadedFileName}</p>
                <FileTrigger
                  acceptedFileTypes={ACCEPTED_FILE_TYPES}
                  onSelect={async fileList => {
                    if (fileList) await handleFiles(field.id, Array.from(fileList));
                  }}
                >
                  <AriaButton className={styles.browseFilesButton}>
                    {GetTranslation('text.externallearning.replaceFile')}
                  </AriaButton>
                </FileTrigger>
              </>
            ) : (
              <>
                {FILE_UPLOAD_ICON()}
                <p className={styles.fileUploadText}>
                  {GetTranslation('text.externallearning.dragDropFile')}
                </p>
                <div className={styles.fileUploadTextBlock}>
                  <p className={styles.fileUploadOrText}>
                    {GetTranslation('text.externallearning.orSelectFile')}
                  </p>
                </div>
                <FileTrigger
                  acceptedFileTypes={ACCEPTED_FILE_TYPES}
                  onSelect={async fileList => {
                    if (fileList) await handleFiles(field.id, Array.from(fileList));
                  }}
                >
                  <AriaButton className={styles.browseFilesButton}>
                    {GetTranslation('text.externallearning.browseFiles')}
                  </AriaButton>
                </FileTrigger>
              </>
            )}
            <p className={styles.fileUploadFormats}>
              {GetTranslation('text.externallearning.supportedFormats')}
            </p>
          </DropZone>
          {(fileErrors[field.id] || fieldErrors[field.id]) &&
            renderError(fileErrors[field.id] || fieldErrors[field.id])}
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
            onChange={val => setFieldValue(field.id, val)}
            width="100%"
            UNSAFE_className={styles.fieldInput}
            validationState={fieldErrors[field.id] ? 'invalid' : undefined}
          />
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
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
            onChange={val => {
              if (val === '' || /^\d*$/.test(val)) setFieldValue(field.id, val);
            }}
            width="100%"
            UNSAFE_className={styles.fieldInput}
            validationState={fieldErrors[field.id] ? 'invalid' : undefined}
          />
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
        </div>
      );
    }

    if (field.type === 'CHECKBOX') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <Checkbox
            isSelected={formValues[field.id] || false}
            onChange={val => setFieldValue(field.id, val)}
          >
            {description}
          </Checkbox>
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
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
            onSelectionChange={key => setFieldValue(field.id, key)}
            width="100%"
            UNSAFE_className={`${styles.fieldInput} ${styles.customFieldDropdown}`}
            isInvalid={!!fieldErrors[field.id]}
          >
            {field.options.map(opt => (
              <Item key={opt.option_id}>{getLocalizedRecord(opt.label)}</Item>
            ))}
          </Picker>
          {description && <p className={styles.fieldDescription}>{description}</p>}
          {fieldErrors[field.id] && renderError(fieldErrors[field.id])}
        </div>
      );
    }

    return null;
  };

  return (
    <div className={styles.formSection}>
      <div className={styles.fieldsColumn}>
        {form.coreFields.filter(f => f.enabled && f.id !== 'attachments').map(renderField)}
        {form.customFields?.filter(f => f.enabled).map(renderCustomField)}
      </div>
      <div className={styles.attachmentsColumn}>
        {form.coreFields.filter(f => f.enabled && f.id === 'attachments').map(renderField)}
      </div>
    </div>
  );
};

export default ExternalLearningFormFields;

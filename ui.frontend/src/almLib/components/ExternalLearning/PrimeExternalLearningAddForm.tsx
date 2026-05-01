import { useCallback, useRef, useState } from 'react';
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
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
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

const PrimeExternalLearningAddForm = () => {
  const { externalLearningForm, isLoading } = useExternalLearningAddForm();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [dateTypes, setDateTypes] = useState<Record<string, DateType>>({});
  const [dragOver, setDragOver] = useState<Record<string, boolean>>({});
  const [fileNames, setFileNames] = useState<Record<string, string[]>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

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
  };

  const handleFiles = (id: string, files: FileList | null) => {
    if (!files || !files.length) return;
    setFileNames((prev) => ({
      ...prev,
      [id]: Array.from(files).map((f) => f.name),
    }));
    setFieldValue(id, Array.from(files));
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
        </div>
      );
    }

    if (field.id === 'score' && field.type === 'NUMBER') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <div className={styles.scoreRow}>
            <TextField
              aria-label={label}
              inputMode="numeric"
              value={formValues[field.id]?.value || ''}
              onChange={(val) => {
                if (val === '' || /^\d*$/.test(val))
                  setFieldValue(field.id, { ...formValues[field.id], value: val });
              }}
              UNSAFE_className={styles.scoreInput}
            />
            <span className={styles.scoreText}>{GetTranslation('text.externallearning.outOf')}</span>
            <TextField
              aria-label={`${label} out of`}
              inputMode="numeric"
              value={formValues[field.id]?.outOf || ''}
              onChange={(val) => {
                if (val === '' || /^\d*$/.test(val))
                  setFieldValue(field.id, { ...formValues[field.id], outOf: val });
              }}
              UNSAFE_className={styles.scoreInput}
            />
            <span className={styles.scoreText}>{GetTranslation('text.externallearning.marks')}</span>
          </div>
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
          <p className={styles.fieldDescription}>{GetTranslation('text.externallearning.duration.desc')}</p>
        </div>
      );
    }

    if (field.id === 'attachments' && field.type === 'FILE_UPLOAD') {
      return (
        <div key={field.id} className={styles.fieldContainer}>
          <span className={labelClass}>{label}</span>
          <div
            className={`${styles.fileUploadZone} ${dragOver[field.id] ? styles.fileUploadDragOver : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver((prev) => ({ ...prev, [field.id]: true }));
            }}
            onDragLeave={() => setDragOver((prev) => ({ ...prev, [field.id]: false }))}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver((prev) => ({ ...prev, [field.id]: false }));
              handleFiles(field.id, e.dataTransfer.files);
            }}
          >
            <input
              ref={(el) => {
                fileInputRefs.current[field.id] = el;
              }}
              type="file"
              className={styles.fileInput}
              onChange={(e) => handleFiles(field.id, e.target.files)}
            />
            {FILE_UPLOAD_ICON()}
            <p className={styles.fileUploadText}>{GetTranslation('text.externallearning.dragDropFile')}</p>
            <div className={styles.fileUploadTextBlock}>
              <p className={styles.fileUploadOrText}>{GetTranslation('text.externallearning.orSelectFile')}</p>
              <p className={styles.fileUploadFormats}>{GetTranslation('text.externallearning.supportedFormats')}</p>
            </div>
            <button
              className={styles.browseFilesButton}
              onClick={() => fileInputRefs.current[field.id]?.click()}
              type="button"
            >
              {GetTranslation('text.externallearning.browseFiles')}
            </button>
            {fileNames[field.id]?.length > 0 && (
              <ul className={styles.fileList}>
                {fileNames[field.id].map((name) => (
                  <li key={name} className={styles.fileName}>
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </div>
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
                <button className="almButton primary" type="button">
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
                  .filter((f: ExternalLearningField) => f.id !== 'attachments')
                  .map(renderField)}
                {externalLearningForm.customFields?.map(renderCustomField)}
              </div>
              <div className={styles.attachmentsColumn}>
                {externalLearningForm.coreFields
                  .filter((f: ExternalLearningField) => f.id === 'attachments')
                  .map(renderField)}
              </div>
            </div>
          )}
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeExternalLearningAddForm;

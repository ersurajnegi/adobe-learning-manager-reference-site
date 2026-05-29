import { getALMConfig } from '../../utils/global';

export type ExternalLearningStatus = 'APPROVED' | 'REJECTED' | 'PENDING';

export const STATUS_CONFIG: Record<ExternalLearningStatus, { labelKey: string }> = {
  APPROVED: { labelKey: 'text.externallearning.status.approved' },
  REJECTED: { labelKey: 'text.externallearning.status.rejected' },
  PENDING: { labelKey: 'text.externallearning.status.pending' },
};

export const STATUS_STYLE_KEY: Record<ExternalLearningStatus, string> = {
  APPROVED: 'statusApproved',
  REJECTED: 'statusRejected',
  PENDING: 'statusPending',
};

export const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const safeGetFileName = (url: string): string => {
  try {
    return new URL(url).pathname.split('/').pop() || '';
  } catch {
    return url.split('/').pop() || '';
  }
};

export const getLocalizedRecord = (record: Record<string, string>): string => {
  const locale = getALMConfig().locale || 'en-US';
  if (record[locale]) return record[locale];
  const normalized = locale.replace('-', '_');
  const denormalized = locale.replace('_', '-');
  return (
    record[normalized] ||
    record[denormalized] ||
    record['en_US'] ||
    record['en-US'] ||
    Object.values(record)[0] ||
    ''
  );
};

export type ExternalLearningStatus = 'APPROVED' | 'REJECTED' | 'PENDING';

export const STATUS_CONFIG: Record<ExternalLearningStatus, { labelKey: string }> = {
  APPROVED: { labelKey: 'text.externallearning.status.approved' },
  REJECTED: { labelKey: 'text.externallearning.status.rejected' },
  PENDING:  { labelKey: 'text.externallearning.status.pending' },
};

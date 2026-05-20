import { useCallback, useEffect, useState } from 'react';
import { getALMConfig } from '../../utils/global';
import { fetchExternalLearningById, fetchExternalLearningSettings } from '../../utils/externalLearning';
import { GetTranslation } from '../../utils/translationService';
import { JsonApiResponse, PrimeExternalLearningSubmission } from '../../models/PrimeModels';
import { JsonApiParse } from '../../utils/jsonAPIAdapter';
import { RestAdapter } from '../../utils/restAdapter';
import { ExternalLearningField, ExternalLearningSettings } from './useExternalLearningSettings';

export interface EnrichedField {
  id: string;
  label: string;
  description: string;
  rawValue: any;
  type: string;
  options?: Array<{ option_id: string; label: Record<string, string> }>;
}

const resolveLocaleString = (
  value: string | Record<string, string>,
  isDefault: boolean,
  locale: string,
): string => {
  if (!value) return '';
  if (isDefault) return GetTranslation(value as string, true);
  const map = value as Record<string, string>;
  const localeKey = locale.replace('-', '_');
  return map[localeKey] || map['en_US'] || '';
};

export const useExternalLearningDetail = (id: string) => {
  const [submission, setSubmission] = useState<PrimeExternalLearningSubmission | null>(null);
  const [enrichedFields, setEnrichedFields] = useState<EnrichedField[]>([]);
  const [settings, setSettings] = useState<ExternalLearningSettings | null>(null);
  const [reviewerName, setReviewerName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorCode, setErrorCode] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const refetch = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    const fetchAll = async () => {
      try {
        const locale = getALMConfig().locale || 'en-US';

        const [parsedSubmission, parsedSettings] = await Promise.all([
          fetchExternalLearningById(id),
          fetchExternalLearningSettings(),
        ]);

        const submissionData = parsedSubmission?.externalLearning || null;
        setSubmission(submissionData);

        const settingsAttrs: ExternalLearningSettings | null = parsedSettings?.data?.attributes ?? null;
        setSettings(settingsAttrs);

        const reviewerUserId = submissionData?.reviewerUserId?.id;
        if (reviewerUserId) {
          const userResponse = await RestAdapter.get({
            url: `${getALMConfig().primeApiURL}users/${reviewerUserId}`,
          });
          const userParsed = JsonApiParse(userResponse) as JsonApiResponse;
          setReviewerName(userParsed?.user?.name || '');
        } else {
          setReviewerName('');
        }

        const allSettingsFields: ExternalLearningField[] = [
          ...(settingsAttrs?.coreFields || []),
          ...(settingsAttrs?.customFields || []),
        ];

        const submissionFields = submissionData?.fields || [];
        const enriched: EnrichedField[] = submissionFields.map((f) => {
          const sf = allSettingsFields.find((s) => s.id === f.id);
          return {
            id: f.id,
            label: sf ? resolveLocaleString(sf.label, sf.default, locale) : f.id,
            description: sf ? resolveLocaleString(sf.description, sf.default, locale) : '',
            rawValue: f.value,
            type: sf?.type || '',
            options: sf?.options,
          };
        });

        setEnrichedFields(enriched);
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAll();
  }, [id, refreshTick]);

  return { submission, enrichedFields, settings, reviewerName, isLoading, errorCode, refetch };
};

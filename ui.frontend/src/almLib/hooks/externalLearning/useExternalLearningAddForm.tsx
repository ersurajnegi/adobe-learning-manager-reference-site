import { useEffect, useState } from 'react';
import { getALMConfig } from '../../utils/global';
import { RestAdapter } from '../../utils/restAdapter';
import { fetchExternalLearningSettings } from '../../utils/externalLearning';
import { ExternalLearningSettings } from './useExternalLearningSettings';

export const useExternalLearningAddForm = () => {
  const [externalLearningForm, setExternalLearningForm] =
    useState<ExternalLearningSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCode, setErrorCode] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const parsed = await fetchExternalLearningSettings();
        setExternalLearningForm(parsed?.data?.attributes ?? null);
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const submitExternalLearning = async (payload: object): Promise<void> => {
    await RestAdapter.ajax({
      url: `${getALMConfig().primeApiURL}/externalLearnings`,
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
    });
  };

  return { externalLearningForm, isLoading, errorCode, submitExternalLearning };
};

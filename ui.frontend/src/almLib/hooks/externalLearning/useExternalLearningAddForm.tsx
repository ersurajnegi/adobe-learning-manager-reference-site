import { useEffect, useState } from 'react';
import { getALMConfig } from '../../utils/global';
import { RestAdapter } from '../../utils/restAdapter';
import { ExternalLearningSettings } from './useExternalLearningSettings';

export const useExternalLearningAddForm = () => {
  const [externalLearningForm, setExternalLearningForm] =
    useState<ExternalLearningSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCode, setErrorCode] = useState('');

  useEffect(() => {
    const fetchExternalLearningForm = async () => {
      try {
        const response = await RestAdapter.get({
          url: `${getALMConfig().primeApiURL}externalLearningSettings`,
        });
        const parsed = JSON.parse(response as string);
        setExternalLearningForm(parsed?.data?.attributes ?? null);
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchExternalLearningForm();
  }, []);

  return { externalLearningForm, isLoading, errorCode };
};

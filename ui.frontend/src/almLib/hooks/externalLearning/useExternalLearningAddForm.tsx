import { useEffect, useState } from 'react';
import { getALMConfig } from '../../utils/global';
import { RestAdapter } from '../../utils/restAdapter';
import { getUploadInfo, uploadFile } from '../../utils/uploadUtils';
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

  const uploadAttachment = async (file: File): Promise<string> => {
    await getUploadInfo();
    const url = await uploadFile(file.name, file);
    return url || '';
  };

  const submitExternalLearning = async (payload: object): Promise<void> => {
    await RestAdapter.ajax({
      url: `${getALMConfig().primeApiURL}/externalLearnings`,
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
    });
  };

  return { externalLearningForm, isLoading, errorCode, uploadAttachment, submitExternalLearning };
};

import { useEffect, useState } from 'react';
import { fetchExternalLearningSettings } from '../../utils/externalLearning';

export interface ExternalLearningField {
  id: string;
  label: string | Record<string, string>;
  description: string | Record<string, string>;
  type: string;
  enabled: boolean;
  mandatory: boolean;
  editable: boolean;
  default: boolean;
  order: number;
  options?: Array<{ option_id: string; label: Record<string, string> }>;
}

export interface ExternalLearningSettings {
  enabled: boolean;
  updatedAt: string;
  coreFields: ExternalLearningField[];
  customFields: ExternalLearningField[];
}

export const useExternalLearningSettings = () => {
  const [settings, setSettings] = useState<ExternalLearningSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCode, setErrorCode] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const parsed = await fetchExternalLearningSettings();
        setSettings(parsed?.data?.attributes ?? null);
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return { settings, isLoading, errorCode };
};

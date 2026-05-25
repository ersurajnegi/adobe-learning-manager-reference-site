import { useCallback, useEffect, useState } from 'react';
import { PrimeExternalLearningSubmission } from '../../models/PrimeModels';
import { fetchExternalLearnings, fetchExternalLearningsByUrl } from '../../utils/externalLearning';

const EXTERNAL_LEARNINGS_PAGE_LIMIT = '10';

export const useExternalLearning = () => {
  const [submissions, setSubmissions] = useState<PrimeExternalLearningSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorCode, setErrorCode] = useState('');
  const [nextLink, setNextLink] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const parsed = await fetchExternalLearnings({
          'page[offset]': '0',
          'page[limit]': EXTERNAL_LEARNINGS_PAGE_LIMIT,
        });
        setSubmissions(parsed?.externalLearningList || []);
        setNextLink(parsed?.links?.next || '');
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextLink) return;
    setIsLoadingMore(true);
    try {
      const parsed = await fetchExternalLearningsByUrl(nextLink);
      setSubmissions(prev => [...prev, ...(parsed?.externalLearningList || [])]);
      setNextLink(parsed?.links?.next || '');
    } catch (error: any) {
      console.error('Error loading more external learnings', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [nextLink]);

  return {
    submissions,
    isLoading,
    isLoadingMore,
    errorCode,
    loadMore,
    hasMore: Boolean(nextLink),
  };
};

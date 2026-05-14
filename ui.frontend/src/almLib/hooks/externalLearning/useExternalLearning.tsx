import { useCallback, useEffect, useState } from 'react';
import { getALMConfig } from '../../utils/global';
import { QueryParams, RestAdapter } from '../../utils/restAdapter';

export const useExternalLearning = () => {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorCode, setErrorCode] = useState('');
  const [nextLink, setNextLink] = useState('');

  useEffect(() => {
    const fetchExternalLearnings = async () => {
      try {
        const params: QueryParams = {};
        params['page[offset]'] = '0';
        params['page[limit]'] = '10';
        const response = await RestAdapter.get({
          url: `${getALMConfig().primeApiURL}externalLearnings`,
          params,
        });
        const parsed = JSON.parse(response as string);
        setSubmissions(parsed?.data || []);
        setNextLink(parsed?.links?.next || '');
        setErrorCode('');
      } catch (error: any) {
        setErrorCode(error?.status || 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExternalLearnings();
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextLink) return;
    setIsLoadingMore(true);
    try {
      const response = await RestAdapter.get({ url: nextLink });
      const parsed = JSON.parse(response as string);
      setSubmissions((prev) => [...prev, ...(parsed?.data || [])]);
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

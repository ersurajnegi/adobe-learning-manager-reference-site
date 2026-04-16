import { useState, useCallback, useEffect } from 'react';
import { RestAdapter } from '../../utils/restAdapter';
import { getALMConfig } from '../../utils/global';

export interface RecordingComment {
  id: string;
  text: string;
  userId: string;
  userName: string;
  initials: string;
  dateCreated: string;
}

/**
 * Manages the discussion thread for a single EVC recording post.
 * Auto-fetches when a resolved postId becomes available.
 */
export function useRecordingComments(
  channelId: string,
  boardId: number | null,
  postId: string | null
) {
  const [comments, setComments] = useState<RecordingComment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const fetchComments = useCallback(async () => {
    if (!boardId || !postId || !channelId) return;
    const primeApiURL = getALMConfig().primeApiURL;
    const params = new URLSearchParams({ boardId: String(boardId), postId });
    setIsLoading(true);
    setCommentError(null);
    try {
      const res: any = await RestAdapter.get({
        url: `${primeApiURL}channels/${channelId}/comments?${params.toString()}`,
      });
      const data = typeof res === 'string' ? JSON.parse(res) : res;
      setComments(data.comments || []);
    } catch {
      setCommentError('Failed to load comments.');
    } finally {
      setIsLoading(false);
    }
  }, [channelId, boardId, postId]);

  // Auto-fetch when postId first becomes available
  useEffect(() => {
    if (boardId && postId) {
      fetchComments();
    }
  }, [boardId, postId]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitComment = useCallback(async () => {
    const text = commentText.trim();
    if (!text || !boardId || !postId || !channelId || isPosting) return;

    const primeApiURL = getALMConfig().primeApiURL;
    const params = new URLSearchParams({ boardId: String(boardId), postId });
    setIsPosting(true);
    setCommentError(null);
    try {
      await RestAdapter.ajax({
        url: `${primeApiURL}channels/${channelId}/comments?${params.toString()}`,
        method: 'POST',
        body: JSON.stringify({ text }),
        headers: { 'Content-Type': 'application/json' },
      });
      setCommentText('');
      await fetchComments();
    } catch {
      setCommentError('Failed to post comment.');
    } finally {
      setIsPosting(false);
    }
  }, [commentText, channelId, boardId, postId, isPosting, fetchComments]);

  return {
    comments,
    isLoading,
    commentError,
    commentText,
    setCommentText,
    submitComment,
    fetchComments,
    isPosting,
  };
}

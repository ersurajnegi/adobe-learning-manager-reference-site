import { useState, useEffect, useRef } from 'react';
import { EVCChannel, EVCRecording } from '../../../models/ChannelModels';
import { useRecordingSocial } from '../../../hooks/channels/useRecordingSocial';
import { useRecordingComments } from '../../../hooks/channels/useRecordingComments';
import { getALMConfig } from '../../../utils/global';
import { RestAdapter } from '../../../utils/restAdapter';
import styles from './RecordingDetailView.module.css';

interface RecordingDetailViewProps {
  recording: EVCRecording;
  channel: EVCChannel;
  onBack: () => void;
  onSubscribeToggle: (channelId: string, subscribe: boolean) => Promise<void>;
  onLikeToggled?: () => void;
}

const RecordingDetailView = ({
  recording,
  channel,
  onBack,
  onSubscribeToggle,
  onLikeToggled,
}: RecordingDetailViewProps) => {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const viewTracked = useRef(false);

  const { stats, isLiking, toggleLike, refetchStats } = useRecordingSocial(
    channel.id,
    recording.boardId,
    recording.postId,
    recording.sourceKey,
    true,
    recording.id
  );

  // Use resolved postId from stats when available (handles sourceKey-only recordings)
  const resolvedPostId = stats?.postId || recording.postId || null;

  // Track view once per recording open, then re-fetch stats so viewCount updates immediately
  useEffect(() => {
    if (viewTracked.current || !resolvedPostId || !recording.boardId) return;
    viewTracked.current = true;
    const primeApiURL = getALMConfig().primeApiURL;
    const params = new URLSearchParams({
      boardId: String(recording.boardId),
      postId: resolvedPostId,
    });
    RestAdapter.ajax({
      url: `${primeApiURL}channels/${channel.id}/view?${params.toString()}`,
      method: 'POST',
    })
      .then(() => {
        // Give the server a moment to commit the view, then refresh stats
        setTimeout(refetchStats, 800);
      })
      .catch(() => {/* fire-and-forget */});
  }, [resolvedPostId]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    comments,
    isLoading: commentsLoading,
    commentError,
    commentText,
    setCommentText,
    submitComment,
    isPosting,
  } = useRecordingComments(channel.id, recording.boardId, resolvedPostId);

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      await onSubscribeToggle(channel.id, !channel.isSubscribed);
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitComment();
  };

  const accentColor = channel.colorBase || '#1473e6';

  return (
    <div className={styles.detailPage}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <button className={styles.backBtn} onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          Channels
        </button>
        <span className={styles.breadcrumbSep}>›</span>
        <span className={styles.breadcrumbChannel}>{channel.name}</span>
      </div>

      {/* Hero banner */}
      <div className={styles.hero} style={{ backgroundColor: recording.color || accentColor }}>
        <img
          className={styles.heroBg}
          src={recording.thumbUrl}
          alt={recording.title}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className={styles.heroGradient} />
        <div className={styles.heroContent}>
          {recording.tag && <div className={styles.heroTag}>{recording.tag}</div>}
          <h1 className={styles.heroTitle}>{recording.title}</h1>
          <div className={styles.heroMeta}>
            {recording.duration && <span>{recording.duration}</span>}
            {recording.duration && recording.date && <span> · </span>}
            {recording.date && <span>{recording.date}</span>}
          </div>
          <div className={styles.heroButtons}>
            {recording.isDeleted ? (
              <button className={`${styles.watchBtn} ${styles.watchBtnDisabled}`} disabled>
                Unavailable
              </button>
            ) : (
              <a
                className={styles.watchBtn}
                href={recording.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
                  <polygon points="1,1 10,6.5 1,12" />
                </svg>
                Watch Video
              </a>
            )}

            <button
              className={`${styles.subscribeBtn} ${channel.isSubscribed ? styles.subscribeBtnActive : ''}`}
              onClick={handleSubscribe}
              disabled={isSubscribing}
            >
              {isSubscribing ? '...' : channel.isSubscribed ? 'Unsubscribe' : 'Subscribe'}
            </button>

            <button
              className={`${styles.likeBtn} ${stats?.isLiked ? styles.likeBtnActive : ''}`}
              onClick={async () => { await toggleLike(); onLikeToggled?.(); }}
              disabled={isLiking || !stats}
              title={stats ? (stats.isLiked ? 'Unlike' : 'Like') : 'Loading...'}
            >
              <span style={{ fontSize: 15 }}>{stats?.isLiked ? '❤️' : '🤍'}</span>
              {stats != null && stats.likeCount > 0 && (
                <span>{stats.likeCount}</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className={styles.body}>
        {/* Instructor + stats row */}
        <div className={styles.infoRow}>
          <div className={styles.instructor}>
            {recording.speakerInitials && (
              <div
                className={styles.avatar}
                style={{ backgroundColor: recording.badgeColor || accentColor }}
              >
                {recording.speakerInitials}
              </div>
            )}
            {recording.speaker && (
              <div className={styles.instructorInfo}>
                <span className={styles.instructorName}>{recording.speaker}</span>
              </div>
            )}
          </div>

          {stats != null && (
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{formatCount(stats.viewCount)}</span>
                <span className={styles.statLabel}>Views</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{formatCount(stats.likeCount)}</span>
                <span className={styles.statLabel}>Liked</span>
              </div>
            </div>
          )}
        </div>

        {/* Discussion thread */}
        <div className={styles.thread}>
          <div className={styles.threadHeader}>
            <span className={styles.threadTitle}>Discussion</span>
            <span className={styles.threadCount}>{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</span>
          </div>

          {commentsLoading ? (
            <div className={styles.threadLoading}>Loading comments…</div>
          ) : comments.length > 0 ? (
            <div className={styles.commentList}>
              {comments.map((c) => (
                <div key={c.id} className={styles.commentItem}>
                  <div className={styles.commentAvatar}>{c.initials || 'U'}</div>
                  <div className={styles.commentContent}>
                    <div className={styles.commentMeta}>
                      <span className={styles.commentAuthor}>{c.userName}</span>
                      {c.dateCreated && (
                        <span className={styles.commentDate}>{formatDate(c.dateCreated)}</span>
                      )}
                    </div>
                    <div className={styles.commentText}>{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : !resolvedPostId ? (
            <div className={styles.threadEmpty}>
              Discussion is not available for this video yet.
            </div>
          ) : (
            <div className={styles.threadEmpty}>
              No comments yet. Be the first to share your thoughts.
            </div>
          )}

          {commentError && <div className={styles.commentError}>{commentError}</div>}

          {resolvedPostId && (
            <div className={styles.commentInputRow}>
              <input
                className={styles.commentInput}
                type="text"
                placeholder="Add a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isPosting}
              />
              <button
                className={styles.commentSendBtn}
                onClick={submitComment}
                disabled={isPosting || !commentText.trim()}
                title="Post comment"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function formatCount(n: number): string {
  if (n >= 1000) return (Math.round(n / 100) / 10).toFixed(1) + 'K';
  return String(n);
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export default RecordingDetailView;

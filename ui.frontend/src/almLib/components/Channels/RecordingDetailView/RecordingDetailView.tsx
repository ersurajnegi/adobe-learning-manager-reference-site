import { useState, useRef } from 'react';
import { EVCChannel, EVCRecording } from '../../../models/ChannelModels';
import { useRecordingSocial } from '../../../hooks/channels/useRecordingSocial';
import { useRecordingComments } from '../../../hooks/channels/useRecordingComments';
import { getALMConfig } from '../../../utils/global';
import { RestAdapter } from '../../../utils/restAdapter';
import { formatTimeAgo } from '../../../utils/timeAgo';
import styles from './RecordingDetailView.module.css';

interface RecordingDetailViewProps {
  recording: EVCRecording;
  channel: EVCChannel;
  onBack: () => void;
  onLikeToggled?: () => void;
  onViewTracked?: () => void;
  viewedAtMs?: number;
}

// #1 Thumbs-up SVG (reused for like button)
const ThumbsUpIcon = ({ filled }: { filled: boolean }) => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.8}
  >
    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
  </svg>
);

const COMMENTS_PAGE_SIZE = 5;

const RecordingDetailView = ({
  recording,
  channel,
  onBack,
  onLikeToggled,
  onViewTracked,
  viewedAtMs,
}: RecordingDetailViewProps) => {
  const [showAllComments, setShowAllComments] = useState(false); // #8 load more
  const viewTracked = useRef(false);

  const { stats, isLiking, toggleLike, refetchStats } = useRecordingSocial(
    channel.id,
    recording.boardId,
    recording.postId,
    recording.sourceKey,
    true,
    recording.id
  );

  const resolvedPostId = stats?.postId || recording.postId || null;

  const handleWatchVideo = () => {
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
        setTimeout(refetchStats, 800);
        onViewTracked?.();
      })
      .catch(() => {});
  };

  const {
    comments,
    isLoading: commentsLoading,
    commentError,
    commentText,
    setCommentText,
    submitComment,
    isPosting,
  } = useRecordingComments(channel.id, recording.boardId, resolvedPostId);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitComment();
  };

  const accentColor = channel.colorBase || '#1473e6';

  // #7 reverse comments — newest first
  const reversedComments = [...comments].reverse();
  // #8 slice to page size unless showAll
  const visibleComments = showAllComments
    ? reversedComments
    : reversedComments.slice(0, COMMENTS_PAGE_SIZE);
  const hasMore = !showAllComments && comments.length > COMMENTS_PAGE_SIZE;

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

      {/* Hero banner — #2 reduced height via CSS */}
      <div className={styles.hero} style={{ backgroundColor: recording.color || accentColor }}>
        <img
          className={styles.heroBg}
          src={recording.thumbUrl}
          alt={recording.title}
          onError={e => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className={styles.heroGradient} />
        {viewedAtMs && (
          <div className={styles.watchedBadge}>Watched {formatTimeAgo(viewedAtMs)}</div>
        )}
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
                onClick={handleWatchVideo}
              >
                <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
                  <polygon points="1,1 10,6.5 1,12" />
                </svg>
                Watch Video
              </a>
            )}

            {/* #1 thumbs up like button */}
            <button
              className={`${styles.likeBtn} ${stats?.isLiked ? styles.likeBtnActive : ''}`}
              onClick={async () => {
                await toggleLike();
                onLikeToggled?.();
              }}
              disabled={isLiking || !stats}
              title={stats ? (stats.isLiked ? 'Unlike' : 'Like') : 'Loading...'}
            >
              <ThumbsUpIcon filled={!!stats?.isLiked} />
              {stats != null && stats.likeCount > 0 && <span>{stats.likeCount}</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Info section — #3 avatar removed, #5 border removed via CSS */}
      <div className={styles.infoSection}>
        <div className={styles.infoRow}>
          <div className={styles.instructor}>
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
      </div>

      {/* Discussion thread — #6 full-width gradient via CSS */}
      <div className={styles.thread}>
        <div className={styles.threadBanner}>
          <div className={styles.threadBannerInner}>
            <div>
              <span className={styles.threadTitle}>💬 Discussion</span>
              <p className={styles.threadSubtitle}>
                Share your key takeaways, ask questions, or help a colleague — your insight could
                spark the next great idea.
              </p>
            </div>
            <span className={styles.threadCount}>
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </div>
        </div>

        {/* #7 Input at top, comments below (newest first) */}
        <div className={styles.threadInner}>
          {resolvedPostId && (
            <div className={styles.commentInputRow}>
              <input
                className={styles.commentInput}
                type="text"
                placeholder="Share your thoughts…"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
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

          {commentError && <div className={styles.commentError}>{commentError}</div>}

          {commentsLoading ? (
            <div className={styles.threadLoading}>Loading comments…</div>
          ) : comments.length > 0 ? (
            <>
              <div className={styles.commentList}>
                {visibleComments.map(c => (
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
              {/* #8 load more */}
              {hasMore && (
                <button className={styles.loadMoreBtn} onClick={() => setShowAllComments(true)}>
                  Show older comments ({comments.length - COMMENTS_PAGE_SIZE} more)
                </button>
              )}
            </>
          ) : !resolvedPostId ? (
            <div className={styles.threadEmptyState}>
              <div className={styles.threadEmptyIcon}>📬</div>
              <div className={styles.threadEmptyTitle}>Discussion coming soon</div>
              <div className={styles.threadEmptyMsg}>
                We're setting up the discussion for this video. Check back soon!
              </div>
            </div>
          ) : (
            <div className={styles.threadEmptyState}>
              <div className={styles.threadEmptyIcon}>✨</div>
              <div className={styles.threadEmptyTitle}>Be the first to start the conversation</div>
              <div className={styles.threadEmptyMsg}>
                Every great discussion starts with one comment. Share what you learned, a question,
                or a tip for your colleagues.
              </div>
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
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export default RecordingDetailView;

/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useState, useRef } from 'react';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';
import { useRecordingSocial } from '@hooks/channels/useRecordingSocial';
import { useRecordingComments } from '@hooks/channels/useRecordingComments';
import { getALMConfig } from '@utils/global';
import { RestAdapter } from '@utils/restAdapter';
import { formatTimeAgo } from '@utils/timeAgo';
import { GetTranslation, GetTranslationsReplaced } from '@utils/translationService';
import { safeHttpUrl } from '@utils/urlUtils';
import { EVC_THUMBS_UP_SVG } from '@utils/inline_svg';
import styles from './RecordingDetailView.module.css';

interface RecordingDetailViewProps {
  recording: EVCRecording;
  channel: EVCChannel;
  onBack: () => void;
  onLikeToggled?: () => void;
  onViewTracked?: () => void;
  viewedAtMs?: number;
}

const COMMENTS_PAGE_SIZE = 5;

const RecordingDetailView = ({
  recording,
  channel,
  onBack,
  onLikeToggled,
  onViewTracked,
  viewedAtMs,
}: RecordingDetailViewProps) => {
  const [showAllComments, setShowAllComments] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const viewTracked = useRef(false);

  const { stats, isLiking, toggleLike, refetchStats, canLike } = useRecordingSocial(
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
        refetchStats();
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

  const accentColor = channel.colorBase || 'var(--prime-color-primary)';

  const reversedComments = [...comments].reverse();
  const visibleComments = showAllComments
    ? reversedComments
    : reversedComments.slice(0, COMMENTS_PAGE_SIZE);
  const hasMore = !showAllComments && comments.length > COMMENTS_PAGE_SIZE;

  const commentCountLabel =
    comments.length === 1
      ? GetTranslation('evc.learner.comments.count.singular')
      : GetTranslationsReplaced('evc.learner.comments.count.plural', { count: comments.length });

  return (
    <div className={styles.detailPage}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <button className={styles.backBtn} onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          {GetTranslation('evc.learner.btn.back')}
        </button>
        <span className={styles.breadcrumbSep}>›</span>
        <span className={styles.breadcrumbChannel}>{channel.name}</span>
      </div>

      {/* Hero banner */}
      <div className={styles.hero} style={{ backgroundColor: recording.color || accentColor }}>
        {!thumbError && (
          <img
            className={styles.heroBg}
            src={recording.thumbUrl}
            alt={recording.title}
            onError={() => setThumbError(true)}
          />
        )}
        <div className={styles.heroGradient} />
        {viewedAtMs && (
          <div className={styles.watchedBadge}>
            {GetTranslationsReplaced('evc.learner.recording.watchedAgo', {
              time: formatTimeAgo(viewedAtMs),
            })}
          </div>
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
                {GetTranslation('evc.learner.btn.unavailable')}
              </button>
            ) : (
              <a
                className={styles.watchBtn}
                href={safeHttpUrl(recording.url)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWatchVideo}
              >
                <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
                  <polygon points="1,1 10,6.5 1,12" />
                </svg>
                {GetTranslation('evc.learner.btn.watchVideo')}
              </a>
            )}

            <button
              className={`${styles.likeBtn} ${stats?.isLiked ? styles.likeBtnActive : ''}`}
              onClick={async () => {
                await toggleLike();
                onLikeToggled?.();
              }}
              disabled={isLiking || !canLike}
              title={
                canLike
                  ? stats?.isLiked
                    ? GetTranslation('evc.learner.btn.unlike')
                    : GetTranslation('evc.learner.btn.like')
                  : ''
              }
            >
              <EVC_THUMBS_UP_SVG filled={!!stats?.isLiked} />
              {stats != null && stats.likeCount > 0 && <span>{stats.likeCount}</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Info section */}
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
                <span className={styles.statLabel}>
                  {GetTranslation('evc.learner.stats.views')}
                </span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statValue}>{formatCount(stats.likeCount)}</span>
                <span className={styles.statLabel}>
                  {GetTranslation('evc.learner.stats.liked')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Discussion thread */}
      <div className={styles.thread}>
        <div className={styles.threadBanner}>
          <div className={styles.threadBannerInner}>
            <div>
              <span className={styles.threadTitle}>
                {GetTranslation('evc.learner.comments.title')}
              </span>
              <p className={styles.threadSubtitle}>
                {GetTranslation('evc.learner.comments.subtitle')}
              </p>
            </div>
            <span className={styles.threadCount}>{commentCountLabel}</span>
          </div>
        </div>

        <div className={styles.threadInner}>
          {resolvedPostId && (
            <div className={styles.commentInputRow}>
              <input
                className={styles.commentInput}
                type="text"
                placeholder={GetTranslation('evc.learner.comments.placeholder')}
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isPosting}
              />
              <button
                className={styles.commentSendBtn}
                onClick={submitComment}
                disabled={isPosting || !commentText.trim()}
                title={GetTranslation('evc.learner.btn.post')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          )}

          {commentsLoading ? (
            <div className={styles.threadLoading}>
              {GetTranslation('evc.learner.comments.loading')}
            </div>
          ) : visibleComments.length > 0 ? (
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
              {hasMore && (
                <button className={styles.loadMoreBtn} onClick={() => setShowAllComments(true)}>
                  {GetTranslation('evc.learner.comments.loadMore')}
                </button>
              )}
            </div>
          ) : !resolvedPostId ? (
            <div className={styles.threadEmptyState}>
              <div className={styles.threadEmptyIcon}>
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
                </svg>
              </div>
              <div className={styles.threadEmptyTitle}>
                {GetTranslation('evc.learner.comments.unavailable.title')}
              </div>
              <div className={styles.threadEmptyMsg}>
                {GetTranslation('evc.learner.comments.unavailable.msg')}
              </div>
            </div>
          ) : (
            <div className={styles.threadEmptyState}>
              <div className={styles.threadEmptyIcon}>
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                </svg>
              </div>
              <div className={styles.threadEmptyTitle}>
                {GetTranslation('evc.learner.comments.empty.title')}
              </div>
              <div className={styles.threadEmptyMsg}>
                {GetTranslation('evc.learner.comments.empty.msg')}
              </div>
            </div>
          )}

          {commentError && <div className={styles.commentError}>{commentError}</div>}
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
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export default RecordingDetailView;

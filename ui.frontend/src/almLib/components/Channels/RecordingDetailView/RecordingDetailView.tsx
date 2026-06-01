/**
Copyright 2026 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useState } from 'react';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';
import { useRecordingSocial } from '@hooks/channels/useRecordingSocial';
import { useRecordingComments } from '@hooks/channels/useRecordingComments';
import { useRecordingView } from '@hooks/channels/useRecordingView';
import { formatTimeAgo } from '@utils/timeAgo';
import { GetTranslation, GetTranslationsReplaced } from '@utils/translationService';
import { safeHttpUrl } from '@utils/urlUtils';
import { formatCount, formatCommentDate } from '@utils/channelUtils';
import {
  EVC_THUMBS_UP_SVG,
  EVC_BACK_ARROW_SVG,
  EVC_PLAY_SVG,
  EVC_SEND_SVG,
  EVC_NO_BOARD_SVG,
  EVC_EMPTY_COMMENTS_SVG,
  EVC_DISCUSSION_SVG,
} from '@utils/inline_svg';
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

  const { stats, isLiking, toggleLike, refetchStats, canLike } = useRecordingSocial(
    channel.id,
    recording.boardId,
    recording.postId,
    recording.sourceKey,
    true,
    recording.id
  );

  const resolvedPostId = stats?.postId || recording.postId || null;

  const { trackView } = useRecordingView(
    channel.id,
    recording.boardId,
    resolvedPostId,
    onViewTracked,
    refetchStats
  );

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
          <EVC_BACK_ARROW_SVG />
          {GetTranslation('evc.learner.btn.back')}
        </button>
        <span className={styles.breadcrumbSep} aria-hidden="true">
          ›
        </span>
        <span className={styles.breadcrumbChannel}>{channel.name}</span>
      </div>

      {/* Hero banner */}
      <div
        className={styles.hero}
        style={{ '--evc-hero-color': recording.color || accentColor } as React.CSSProperties}
      >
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
            {recording.duration && recording.date && <span aria-hidden="true"> &middot; </span>}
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
                onClick={trackView}
              >
                <EVC_PLAY_SVG />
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
              aria-label={
                stats?.isLiked
                  ? GetTranslation('evc.learner.btn.unlike')
                  : GetTranslation('evc.learner.btn.like')
              }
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
                <EVC_DISCUSSION_SVG />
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
                aria-label={GetTranslation('evc.learner.btn.post')}
                title={GetTranslation('evc.learner.btn.post')}
              >
                <EVC_SEND_SVG />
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
                        <span className={styles.commentDate}>
                          {formatCommentDate(c.dateCreated)}
                        </span>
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
                <EVC_NO_BOARD_SVG />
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
                <EVC_EMPTY_COMMENTS_SVG />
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

export default RecordingDetailView;

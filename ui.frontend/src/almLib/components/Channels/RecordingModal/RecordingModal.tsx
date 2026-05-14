import { useEffect, useRef, useState } from 'react';
import { EVCChannel, EVCRecording } from '../../../models/ChannelModels';
import { useRecordingSocial } from '../../../hooks/channels/useRecordingSocial';
import styles from './RecordingModal.module.css';

interface RecordingModalProps {
  recording: EVCRecording;
  channel: EVCChannel;
  onClose: () => void;
  onSubscribeToggle: (channelId: string, subscribe: boolean) => Promise<void>;
}

const RecordingModal = ({
  recording,
  channel,
  onClose,
  onSubscribeToggle,
}: RecordingModalProps) => {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { stats, isLiking, toggleLike } = useRecordingSocial(
    channel.id,
    recording.boardId,
    recording.postId,
    recording.sourceKey
  );

  // Focus close button on mount; close on Escape
  useEffect(() => {
    closeRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleWatchVideo = () => {
    if (recording.url) {
      window.open(recording.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSubscribeToggle = async () => {
    setIsSubscribing(true);
    setSubscribeError(null);
    try {
      await onSubscribeToggle(channel.id, !channel.isSubscribed);
    } catch {
      setSubscribeError('Failed to update subscription. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero banner */}
        <div
          className={styles.hero}
          style={{ backgroundColor: channel.colorBase || '#1A1A1A' }}
        >
          <img
            className={styles.heroThumb}
            src={recording.thumbUrl}
            alt={recording.title}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <button
            ref={closeRef}
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className={styles.body}>
          {/* Channel badge */}
          <div className={styles.channelBadge} style={{ backgroundColor: channel.colorBase }}>
            {channel.name}
          </div>

          {/* Title */}
          <h2 className={styles.title}>{recording.title}</h2>

          {/* Meta row */}
          <div className={styles.meta}>
            {recording.speakerInitials && (
              <span
                className={styles.avatar}
                style={{ backgroundColor: recording.badgeColor || channel.colorBase }}
              >
                {recording.speakerInitials}
              </span>
            )}
            <div className={styles.metaText}>
              {recording.speaker && (
                <span className={styles.speaker}>{recording.speaker}</span>
              )}
              <span className={styles.metaDetail}>
                {recording.date}
                {recording.duration && ` · ${recording.duration}`}
              </span>
            </div>
          </div>

          {/* Tags */}
          {recording.tag && (
            <div className={styles.tag}>{recording.tag}</div>
          )}

          {/* Actions */}
          <div className={styles.actions}>
            <button
              className={styles.watchBtn}
              onClick={handleWatchVideo}
              disabled={!recording.url}
            >
              ▶ Watch Video
            </button>

            <button
              className={`${styles.subscribeBtn} ${channel.isSubscribed ? styles.subscribeBtnActive : ''}`}
              onClick={handleSubscribeToggle}
              disabled={isSubscribing}
            >
              {isSubscribing
                ? '...'
                : channel.isSubscribed
                ? 'Unsubscribe'
                : 'Subscribe'}
            </button>
            {subscribeError && (
              <p className={styles.subscribeError}>{subscribeError}</p>
            )}

            <button
              className={`${styles.likeBtn} ${stats?.isLiked ? styles.likeBtnActive : ''}`}
              onClick={toggleLike}
              disabled={isLiking || !stats}
              title={stats ? (stats.isLiked ? 'Unlike' : 'Like') : 'Loading...'}
            >
              <span>{stats?.isLiked ? '❤️' : '🤍'}</span>
              {stats != null && stats.likeCount > 0 && (
                <span style={{ marginLeft: 4 }}>{stats.likeCount}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordingModal;

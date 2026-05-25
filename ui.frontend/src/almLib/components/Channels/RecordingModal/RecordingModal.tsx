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
import { useEffect, useRef, useState } from 'react';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';
import { useRecordingSocial } from '@hooks/channels/useRecordingSocial';
import { GetTranslation } from '@utils/translationService';
import { safeHttpUrl } from '@utils/urlUtils';
import { EVC_THUMBS_UP_SVG, EVC_CLOSE_SVG } from '@utils/inline_svg';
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
  const [thumbError, setThumbError] = useState(false);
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
    const safe = safeHttpUrl(recording.url);
    if (safe) window.open(safe, '_blank', 'noopener,noreferrer');
  };

  const handleSubscribeToggle = async () => {
    if (isSubscribing) return;
    setIsSubscribing(true);
    setSubscribeError(null);
    try {
      await onSubscribeToggle(channel.id, !channel.isSubscribed);
    } catch {
      setSubscribeError(GetTranslation('evc.learner.subscription.error'));
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        {/* Hero banner */}
        <div
          className={styles.hero}
          style={{ backgroundColor: channel.colorBase || 'var(--prime-color-body)' }}
        >
          {!thumbError && (
            <img
              className={styles.heroThumb}
              src={recording.thumbUrl}
              alt={recording.title}
              onError={() => setThumbError(true)}
            />
          )}
          <button
            ref={closeRef}
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={GetTranslation('evc.learner.btn.close')}
          >
            <EVC_CLOSE_SVG />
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
              {recording.speaker && <span className={styles.speaker}>{recording.speaker}</span>}
              <span className={styles.metaDetail}>
                {recording.date}
                {recording.duration && ` · ${recording.duration}`}
              </span>
            </div>
          </div>

          {/* Tags */}
          {recording.tag && <div className={styles.tag}>{recording.tag}</div>}

          {/* Actions */}
          <div className={styles.actions}>
            <button
              className={styles.watchBtn}
              onClick={handleWatchVideo}
              disabled={!recording.url}
            >
              ▶ {GetTranslation('evc.learner.btn.watchVideo')}
            </button>

            <button
              className={`${styles.subscribeBtn} ${channel.isSubscribed ? styles.subscribeBtnActive : ''}`}
              onClick={handleSubscribeToggle}
              disabled={isSubscribing}
            >
              {isSubscribing
                ? GetTranslation('evc.learner.btn.loading')
                : channel.isSubscribed
                  ? GetTranslation('evc.learner.btn.unsubscribe')
                  : GetTranslation('evc.learner.btn.subscribe')}
            </button>
            {subscribeError && <p className={styles.subscribeError}>{subscribeError}</p>}

            <button
              className={`${styles.likeBtn} ${stats?.isLiked ? styles.likeBtnActive : ''}`}
              onClick={toggleLike}
              disabled={isLiking || !stats}
              title={
                stats
                  ? stats.isLiked
                    ? GetTranslation('evc.learner.btn.unlike')
                    : GetTranslation('evc.learner.btn.like')
                  : GetTranslation('evc.learner.btn.loading')
              }
            >
              <EVC_THUMBS_UP_SVG filled={!!stats?.isLiked} />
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

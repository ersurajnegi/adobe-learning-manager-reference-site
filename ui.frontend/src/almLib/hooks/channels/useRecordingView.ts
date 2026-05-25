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
import { useCallback, useRef } from 'react';
import { RestAdapter } from '@utils/restAdapter';
import { getALMConfig } from '@utils/global';

/**
 * Tracks a single view event for an EVC recording.
 *
 * Guarantees exactly one POST per component mount by using a ref guard
 * (`viewTracked`). The returned `trackView` function is safe to call
 * multiple times — subsequent calls after the first are no-ops.
 *
 * @param channelId     - The EVC channel ID.
 * @param boardId       - Social board ID for the recording.
 * @param resolvedPostId - Post ID resolved from stats or the recording directly.
 * @param onViewTracked - Optional callback fired after the view is successfully recorded.
 * @param refetchStats  - Called after a successful view POST so the view count updates.
 */
export function useRecordingView(
  channelId: string,
  boardId: number | null,
  resolvedPostId: string | null,
  onViewTracked: (() => void) | undefined,
  refetchStats: () => void
) {
  const viewTracked = useRef(false);

  const trackView = useCallback(async () => {
    if (viewTracked.current || !resolvedPostId || !boardId) {
      return;
    }
    viewTracked.current = true;
    const primeApiURL = getALMConfig().primeApiURL;
    const params = new URLSearchParams({
      boardId: String(boardId),
      postId: resolvedPostId,
    });
    try {
      await RestAdapter.ajax({
        url: `${primeApiURL}channels/${channelId}/view?${params.toString()}`,
        method: 'POST',
      });
      refetchStats();
      onViewTracked?.();
    } catch {
      // View tracking is best-effort; a failure must not block playback.
      // Roll back the guard so the view can be retried on the next click.
      viewTracked.current = false;
    }
  }, [channelId, boardId, resolvedPostId, onViewTracked, refetchStats]); // eslint-disable-line react-hooks/exhaustive-deps
  // refetchStats and onViewTracked are stable refs from parent; including them
  // avoids stale closure without triggering unwanted re-renders.

  return { trackView };
}

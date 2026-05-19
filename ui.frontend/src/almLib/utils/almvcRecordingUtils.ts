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

/**
 * ALMVC / Adobe Connect recording-URL helpers.
 *
 * Ports the learner-side behaviour from the Ember newLearnerDashboard app
 * (`packages/essentials/utils/almvc-recording-utils.ts` and
 *  `packages/learner-dashboard/components/learner-module-session.ts`).
 *
 * Why this exists:
 *   The raw recording URL returned by the backend (S3 / ALMVC vendor) is
 *   unauthenticated. The CTR server (server-core ALMVCController) wraps it
 *   server-side by signing it with an HMAC/JWT — so the browser must first
 *   hit `/ctr/app/launchrecording?recordingUrl=<raw>&vcProvider=<id>`, which
 *   302-redirects to `<raw>?jwt=...&sig=...`.
 *
 * Only the learner-facing fields are wrapped here — `url` for playback and
 * `transcriptUrl` (Adobe Connect only) for the transcript download.
 * `editingUrl` / `metricsUrl` are intentionally NOT touched — learner never
 * sees them. If future TM/instructor views need them, extend here.
 */

import { PrimeLearningObjectResource, PrimeSessionRecordingInfo } from '../models/PrimeModels';

export const ALMVC_CONNECTOR_ID = '20025';
export const ADOBE_CONNECT_CONNECTOR_ID = '20014';

/**
 * True if the vcConnectorId identifies an ALMVC session (connector id 20025).
 * Coerces to string so numeric payloads still match.
 */
export const isALMVC = (vcConnectorId?: string | number | null): boolean =>
  String(vcConnectorId ?? '') === ALMVC_CONNECTOR_ID;

/**
 * True if the vcConnectorId identifies an Adobe Connect session (connector id 20014).
 */
export const isAdobeConnect = (vcConnectorId?: string | number | null): boolean =>
  String(vcConnectorId ?? '') === ADOBE_CONNECT_CONNECTOR_ID;

/**
 * Build the CTR-proxied launch URL for a raw recording URL.
 * Mirrors `buildRecordingLaunchUrl` in the Ember util.
 */
export const buildRecordingLaunchUrl = (
  recordingUrl: string,
  vcConnectorId: string | number,
  apiBase: string
): string => {
  const base = apiBase.endsWith('/') ? apiBase : `${apiBase}/`;
  return `${base}ctr/app/launchrecording?recordingUrl=${encodeURIComponent(recordingUrl)}&vcProvider=${vcConnectorId}`;
};

/**
 * Wrap `url` via CTR launch proxy — pass-through if url is empty/null/'null'.
 * Caller should have already confirmed this is an ALMVC session.
 */
export const normalizeRecordingUrl = (
  url: string | null | undefined,
  vcConnectorId: string | number,
  apiBase: string
): string | null | undefined => {
  if (!url || url === 'null') {
    return url;
  }
  return buildRecordingLaunchUrl(url, vcConnectorId, apiBase);
};

/**
 * Build the CTR-proxied transcript URL for a raw transcript URL.
 * Used for Adobe Connect only (connector id 20014) in the Ember flow.
 */
export const buildTranscriptProxyUrl = (
  transcriptUrl: string,
  vcConnectorId: string | number,
  apiBase: string
): string => {
  const base = apiBase.endsWith('/') ? apiBase : `${apiBase}/`;
  return `${base}ctr/app/gettranscript?transcriptUrl=${encodeURIComponent(transcriptUrl)}&vcProvider=${vcConnectorId}`;
};

/**
 * ALMVC-only: wraps the `url` field of every recording via CTR launch proxy.
 *
 * Returns:
 *   - `null`     if this is NOT an ALMVC session, OR no recordings to normalize.
 *                Callers should fall back to `loResource.sessionRecordingInfo`.
 *   - a new array (shallow-copied items) with `url` wrapped for each recording.
 *
 * Intentionally does NOT touch `editingUrl` or `metricsUrl` — the learner
 * template in Ember never renders those, so leaving them alone keeps the
 * wire format minimal and avoids leaking CTR URLs into audit logs for
 * values the learner never sees.
 */
export const normalizeSessionRecordings = (
  loResource: Pick<PrimeLearningObjectResource, 'vcConnectorId' | 'sessionRecordingInfo'>,
  apiBase: string
): PrimeSessionRecordingInfo[] | null => {
  const vcConnectorId = loResource?.vcConnectorId;
  const recordings = loResource?.sessionRecordingInfo;
  if (!isALMVC(vcConnectorId) || !recordings || recordings.length === 0) {
    return null;
  }
  return recordings.map(rec => ({
    ...rec,
    url: normalizeRecordingUrl(rec.url, vcConnectorId as string, apiBase) as string,
  }));
};

/**
 * Adobe-Connect-only: wraps `transcriptUrl` via CTR transcript proxy.
 *
 * Mirrors `massageTranscriptUrl` in `learner-module-session.ts`. Other
 * connectors pass through unchanged. Treats the literal string `'null'`
 * as absent (backend sometimes returns it) so that callers checking for
 * "has any transcript?" don't render an empty transcript section.
 *
 * Returns a new array (shallow-copied items). Safe to call on the output
 * of `normalizeSessionRecordings` — the two mutations are orthogonal.
 */
export const massageTranscriptUrls = (
  recordings: PrimeSessionRecordingInfo[] | null | undefined,
  vcConnectorId: string | number | null | undefined,
  apiBase: string
): PrimeSessionRecordingInfo[] => {
  if (!recordings || recordings.length === 0) {
    return recordings ?? [];
  }
  if (!isAdobeConnect(vcConnectorId)) {
    // Still scrub 'null' strings so transcript-gate doesn't show empty section.
    return recordings.map(rec => ({
      ...rec,
      transcriptUrl:
        rec.transcriptUrl && rec.transcriptUrl !== 'null' ? rec.transcriptUrl : (null as any),
    }));
  }
  return recordings.map(rec => {
    if (rec.transcriptUrl && rec.transcriptUrl !== 'null') {
      return {
        ...rec,
        transcriptUrl: buildTranscriptProxyUrl(rec.transcriptUrl, vcConnectorId as string, apiBase),
      };
    }
    return { ...rec, transcriptUrl: null as any };
  });
};

/**
 * Convenience: one-shot transform for a loResource.
 *
 * - ALMVC (20025)          → wraps `url` via launchrecording proxy
 * - Adobe Connect (20014)  → wraps `transcriptUrl` via gettranscript proxy
 * - any connector          → scrubs `'null'` literal transcriptUrls
 *
 * Falls back to the raw `sessionRecordingInfo` when there is nothing to do,
 * so call-sites can always treat the return value as the authoritative list.
 */
export const getEffectiveSessionRecordings = (
  loResource: Pick<PrimeLearningObjectResource, 'vcConnectorId' | 'sessionRecordingInfo'>,
  apiBase: string
): PrimeSessionRecordingInfo[] => {
  const normalized = normalizeSessionRecordings(loResource, apiBase);
  const base = normalized ?? loResource?.sessionRecordingInfo ?? [];
  return massageTranscriptUrls(base, loResource?.vcConnectorId, apiBase);
};

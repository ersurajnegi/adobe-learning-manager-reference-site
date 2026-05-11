# PR Index — adobe-learning-manager-components (CPRIME-113392)

EVC (Enterprise Video Channels / StormRider) shared React components and hooks forward-port from `evc/develop` onto `staging_m45_1`.

> **Legend:** `[NEW]` = new file · `[MOD]` = existing file modified
> All paths relative to `ui.frontend/src/almLib/`

---

## Channels Components

- `[NEW]` `components/Channels/RecordingDetailView/RecordingDetailView.tsx` — full-page Theatre Mode view for a selected recording; renders a hero banner, stats row (watch count, like count), discussion thread (sourced from `useRecordingComments`), and Like / Subscribe action buttons; Like button disabled when `canLike` is false (gates on `boardId` presence via `useRecordingSocial`); `disabled` prop on like button uses `canLike` directly; tooltip cleared when like is unavailable
- `[NEW]` `components/Channels/RecordingDetailView/RecordingDetailView.module.css` — CSS module for RecordingDetailView; key classes: `.theatreMode`, `.heroBanner`, `.statsRow`, `.discussionThread`, `.actionButtons`
- `[NEW]` `components/Channels/RecordingModal/RecordingModal.tsx` — quick-view overlay modal shown on recording card click; renders Watch, Subscribe, Like quick actions without navigating to the full detail view
- `[NEW]` `components/Channels/RecordingModal/RecordingModal.module.css` — CSS module for RecordingModal

---

## Custom Hooks

- `[NEW]` `hooks/channels/useChannels.ts` — primary state hook for the Channels page; manages tab state (All / Subscribed / Liked), search input, filtered channel list, subscribe/unsubscribe toggle, recently-added pseudo-strip, and favourite channel strips
- `[NEW]` `hooks/channels/useChannelsApi.ts` — REST API hook; fetches channels list, subscriptions, postStats, comments, likes, trackView, and favourites endpoints; handles loading/error states
- `[NEW]` `hooks/channels/useRecordingComments.ts` — fetches and posts comments for a recording's social board post; auto-fetches when `postId` resolves from source key lookup
- `[NEW]` `hooks/channels/useRecordingSocial.ts` — manages like/unlike state and post stats for a recording; `canLike = Boolean(stats && boardId && (stats.postId || postId))` — gates the like button on board ID presence so it is correctly disabled for recordings without a social board; exposes `refetchStats` callback for optimistic UI updates

---

## Redux Store

- `[NEW]` `store/actions/channels/actionTypes.ts` — action type string constants for the channels slice
- `[NEW]` `store/actions/channels/action.ts` — Redux action creators for channels state (set channels, set recordings, set subscriptions, etc.)
- `[NEW]` `store/actions/channels/index.ts` — barrel export for channels actions
- `[NEW]` `store/reducers/channels.ts` — channels reducer; defines `ChannelsState` shape (channels list, recordings map, subscriptions, liked recordings, viewed timestamps)
- `[MOD]` `store/reducer.ts` — wires channels reducer into the root Redux reducer
- `[MOD]` `store/state.ts` — adds `channels: ChannelsState` to the root `State` interface
- `[MOD]` `store/index.ts` — adds `export { default as channels } from './reducers/channels'`
- `[MOD]` `store/reducers/index.ts` — adds `export { default as channels } from './channels'`

---

## Data Models

- `[NEW]` `models/ChannelModels.ts` — TypeScript interfaces for EVC data: `EVCChannel` (channel metadata, subscription state, recording count) and `EVCRecording` (recording metadata, playback URL, source key, status, speaker info)
- `[MOD]` `models/PrimeModels.ts` — adds `vcConnectorId?: string` to `PrimeLearningObjectResource` interface; required by `almvcRecordingUtils` to identify ALMVC vs Adobe Connect sessions

---

## ALMVC Recording URL Utilities

New utility that ports the Ember learner-side recording URL handling to React — wraps raw recording/transcript URLs with the CTR authentication proxy so the browser gets a signed URL.

- `[NEW]` `utils/almvcRecordingUtils.ts` — key exports:
  - **`isALMVC(vcConnectorId)`** — true if connector id is `20025` (ALMVC)
  - **`isAdobeConnect(vcConnectorId)`** — true if connector id is `20014`
  - **`buildRecordingLaunchUrl()`** — builds `ctr/app/launchrecording?recordingUrl=<raw>&vcProvider=<id>` proxy URL
  - **`buildTranscriptProxyUrl()`** — builds `ctr/app/gettranscript?transcriptUrl=<raw>&vcProvider=<id>` proxy URL
  - **`normalizeSessionRecordings()`** — ALMVC-only: wraps `url` field of each recording via CTR launch proxy; returns `null` for non-ALMVC connectors (caller falls back to raw `sessionRecordingInfo`)
  - **`massageTranscriptUrls()`** — Adobe Connect-only: wraps `transcriptUrl` via CTR transcript proxy; for all connectors scrubs the literal `'null'` string the backend sometimes returns
  - **`getEffectiveSessionRecordings()`** — convenience wrapper: applies `normalizeSessionRecordings` then `massageTranscriptUrls` in one call; always returns an authoritative list safe to render
- `[NEW]` `utils/almvcRecordingUtils.test.ts` — unit tests for the above utility functions
- `[MOD]` `utils/constants.ts` — adds `ALMVC_CONNECTOR_ID = '20025'` and `ADOBE_CONNECT_CONNECTOR_ID = '20014'` constants
- `[MOD]` `common/ALMCustomHooks.tsx` — expands `enforcedFields[sessionRecordingInfo]` to include `url,transcriptUrl,name,passcode,duration,startTime,endtime`; expands `enforcedFields[resource]` to include `vcConnectorId`
- `[MOD]` `components/TrainingOverview/PrimeModuleItem/PrimeModuleItem.tsx` — replaces direct use of `loResource.sessionRecordingInfo` with `effectiveRecordings` (output of `getEffectiveSessionRecordings()`); filters out `'null'` literal `transcriptUrl` values before rendering the transcript section

---

## Utilities

- `[NEW]` `utils/timeAgo.ts` — `formatTimeAgo(epochMs)` — compact human-readable elapsed-time formatter for "Watched X ago" badges; returns `just now`, `Xm ago`, `Xh ago`, `yesterday`, `Xd ago`, `Xmo ago`, `Xy ago`

---

## i18n

- `[MOD]` `i18n/en_US.json` — adds all EVC Channels UI strings under the `evc.*` namespace: `evc.learner.title`, `evc.learner.tab.all`, `evc.learner.tab.subscribed` (no count placeholder), `evc.learner.tab.liked`, `evc.learner.liked.empty`, and related recording/channel strings

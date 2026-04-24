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

import { PrimeLearningObjectResource, PrimeSessionRecordingInfo } from '../models/PrimeModels';
import {
  ADOBE_CONNECT_CONNECTOR_ID,
  ALMVC_CONNECTOR_ID,
  buildRecordingLaunchUrl,
  buildTranscriptProxyUrl,
  getEffectiveSessionRecordings,
  isALMVC,
  isAdobeConnect,
  massageTranscriptUrls,
  normalizeRecordingUrl,
  normalizeSessionRecordings,
} from './almvcRecordingUtils';

const API = 'https://alm.example.com/primeapi/v2/';

// Small helpers so tests stay readable and the type-checker stays happy.
const rec = (over: Partial<PrimeSessionRecordingInfo> = {}): PrimeSessionRecordingInfo =>
  ({
    duration: 0,
    endtime: '',
    name: 'rec-1',
    passcode: '',
    startTime: '',
    url: 'https://s3.example.com/raw-recording.mp4',
    transcriptUrl: undefined as any,
    ...over,
  } as PrimeSessionRecordingInfo);

const loResource = (
  over: Partial<PrimeLearningObjectResource> = {}
): Pick<PrimeLearningObjectResource, 'vcConnectorId' | 'sessionRecordingInfo'> => ({
  vcConnectorId: undefined,
  sessionRecordingInfo: [],
  ...(over as any),
});

describe('isALMVC / isAdobeConnect', () => {
  it.each([
    ['20025', true],
    [20025, true],
    ['20014', false],
    [null, false],
    [undefined, false],
    ['', false],
  ])('isALMVC(%p) → %p', (input, expected) => {
    expect(isALMVC(input as any)).toBe(expected);
  });

  it.each([
    ['20014', true],
    [20014, true],
    ['20025', false],
    [null, false],
    [undefined, false],
  ])('isAdobeConnect(%p) → %p', (input, expected) => {
    expect(isAdobeConnect(input as any)).toBe(expected);
  });

  it('exposes well-known connector id constants', () => {
    expect(ALMVC_CONNECTOR_ID).toBe('20025');
    expect(ADOBE_CONNECT_CONNECTOR_ID).toBe('20014');
  });
});

describe('buildRecordingLaunchUrl', () => {
  it('encodes raw URL and appends vcProvider', () => {
    const url = buildRecordingLaunchUrl(
      'https://s3.example.com/a?x=1&y=2',
      '20025',
      'https://alm.example.com/primeapi/v2/'
    );
    expect(url).toBe(
      'https://alm.example.com/primeapi/v2/ctr/app/launchrecording?recordingUrl=https%3A%2F%2Fs3.example.com%2Fa%3Fx%3D1%26y%3D2&vcProvider=20025'
    );
  });

  it('adds trailing slash to apiBase if missing', () => {
    const url = buildRecordingLaunchUrl('https://s3/a', '20025', 'https://alm.example.com/primeapi/v2');
    expect(url.startsWith('https://alm.example.com/primeapi/v2/ctr/app/launchrecording?')).toBe(true);
  });
});

describe('normalizeRecordingUrl', () => {
  it('wraps a real url', () => {
    const wrapped = normalizeRecordingUrl('https://s3/a', '20025', API);
    expect(wrapped).toBe(
      `${API}ctr/app/launchrecording?recordingUrl=${encodeURIComponent('https://s3/a')}&vcProvider=20025`
    );
  });

  it.each([null, undefined, '', 'null'])('passes %p through untouched', input => {
    expect(normalizeRecordingUrl(input as any, '20025', API)).toBe(input);
  });
});

describe('buildTranscriptProxyUrl', () => {
  it('builds the gettranscript proxy URL', () => {
    const url = buildTranscriptProxyUrl('https://s3/t.vtt', '20014', API);
    expect(url).toBe(`${API}ctr/app/gettranscript?transcriptUrl=https://s3/t.vtt&vcProvider=20014`);
  });
});

describe('normalizeSessionRecordings', () => {
  it('returns null when not ALMVC', () => {
    const out = normalizeSessionRecordings(
      loResource({ vcConnectorId: '20014' as any, sessionRecordingInfo: [rec()] }),
      API
    );
    expect(out).toBeNull();
  });

  it('returns null when ALMVC but no recordings', () => {
    expect(
      normalizeSessionRecordings(
        loResource({ vcConnectorId: '20025' as any, sessionRecordingInfo: [] }),
        API
      )
    ).toBeNull();

    expect(
      normalizeSessionRecordings(
        loResource({ vcConnectorId: '20025' as any, sessionRecordingInfo: undefined as any }),
        API
      )
    ).toBeNull();
  });

  it('wraps url for every ALMVC recording without mutating input', () => {
    const input = [rec({ url: 'https://s3/a.mp4' }), rec({ name: 'rec-2', url: 'https://s3/b.mp4' })];
    const out = normalizeSessionRecordings(
      loResource({ vcConnectorId: '20025' as any, sessionRecordingInfo: input }),
      API
    );
    expect(out).not.toBeNull();
    expect(out!.length).toBe(2);
    expect(out![0].url).toContain('/ctr/app/launchrecording?');
    expect(out![0].url).toContain(encodeURIComponent('https://s3/a.mp4'));
    expect(out![1].url).toContain(encodeURIComponent('https://s3/b.mp4'));
    // original array items untouched
    expect(input[0].url).toBe('https://s3/a.mp4');
    expect(input[1].url).toBe('https://s3/b.mp4');
  });

  it('does NOT wrap editingUrl / metricsUrl — learner scope only', () => {
    const input = [
      rec({
        url: 'https://s3/a.mp4',
        // @ts-ignore — fields not in learner type but asserting we leave them alone
        editingUrl: 'https://s3/edit.mp4',
        metricsUrl: 'https://s3/metrics.mp4',
      }),
    ];
    const out = normalizeSessionRecordings(
      loResource({ vcConnectorId: '20025' as any, sessionRecordingInfo: input }),
      API
    )!;
    // @ts-ignore
    expect(out[0].editingUrl).toBe('https://s3/edit.mp4');
    // @ts-ignore
    expect(out[0].metricsUrl).toBe('https://s3/metrics.mp4');
  });

  it.each(['null', '', null, undefined])('leaves url %p as-is (no wrap)', bad => {
    const out = normalizeSessionRecordings(
      loResource({
        vcConnectorId: '20025' as any,
        sessionRecordingInfo: [rec({ url: bad as any })],
      }),
      API
    )!;
    expect(out[0].url).toBe(bad);
  });
});

describe('massageTranscriptUrls', () => {
  it('returns empty array on null/undefined input', () => {
    expect(massageTranscriptUrls(null, '20014', API)).toEqual([]);
    expect(massageTranscriptUrls(undefined, '20014', API)).toEqual([]);
    expect(massageTranscriptUrls([], '20014', API)).toEqual([]);
  });

  it('wraps transcriptUrl only for Adobe Connect (20014)', () => {
    const out = massageTranscriptUrls(
      [rec({ transcriptUrl: 'https://s3/t.vtt' })],
      '20014',
      API
    );
    expect(out[0].transcriptUrl).toBe(
      `${API}ctr/app/gettranscript?transcriptUrl=https://s3/t.vtt&vcProvider=20014`
    );
  });

  it('does NOT wrap transcriptUrl for non-Adobe-Connect connectors', () => {
    const out = massageTranscriptUrls(
      [rec({ transcriptUrl: 'https://s3/t.vtt' })],
      '20025',
      API
    );
    expect(out[0].transcriptUrl).toBe('https://s3/t.vtt');
  });

  it.each(['null', undefined, null, ''])(
    'scrubs transcriptUrl=%p → null even for non-Adobe-Connect',
    bad => {
      const out = massageTranscriptUrls(
        [rec({ transcriptUrl: bad as any })],
        '20025',
        API
      );
      expect(out[0].transcriptUrl).toBeNull();
    }
  );

  it('scrubs transcriptUrl="null" for Adobe Connect too (no proxy-wrap on sentinel)', () => {
    const out = massageTranscriptUrls(
      [rec({ transcriptUrl: 'null' as any })],
      '20014',
      API
    );
    expect(out[0].transcriptUrl).toBeNull();
  });

  it('does not mutate input array items', () => {
    const input = [rec({ transcriptUrl: 'https://s3/t.vtt' })];
    const copy = JSON.parse(JSON.stringify(input));
    massageTranscriptUrls(input, '20014', API);
    expect(input).toEqual(copy);
  });
});

describe('getEffectiveSessionRecordings', () => {
  it('ALMVC: wraps url and scrubs null transcriptUrl', () => {
    const out = getEffectiveSessionRecordings(
      loResource({
        vcConnectorId: '20025' as any,
        sessionRecordingInfo: [
          rec({ url: 'https://s3/a.mp4', transcriptUrl: 'null' as any }),
        ],
      }),
      API
    );
    expect(out[0].url).toContain('/ctr/app/launchrecording?');
    expect(out[0].transcriptUrl).toBeNull();
  });

  it('Adobe Connect: leaves url untouched and wraps transcriptUrl', () => {
    const out = getEffectiveSessionRecordings(
      loResource({
        vcConnectorId: '20014' as any,
        sessionRecordingInfo: [
          rec({ url: 'https://s3/a.mp4', transcriptUrl: 'https://s3/t.vtt' }),
        ],
      }),
      API
    );
    expect(out[0].url).toBe('https://s3/a.mp4');
    expect(out[0].transcriptUrl).toContain('/ctr/app/gettranscript?');
  });

  it('unknown connector: passthrough but still scrubs "null" transcriptUrl', () => {
    const out = getEffectiveSessionRecordings(
      loResource({
        vcConnectorId: '20099' as any,
        sessionRecordingInfo: [
          rec({ url: 'https://s3/a.mp4', transcriptUrl: 'null' as any }),
        ],
      }),
      API
    );
    expect(out[0].url).toBe('https://s3/a.mp4');
    expect(out[0].transcriptUrl).toBeNull();
  });

  it('empty / missing sessionRecordingInfo returns []', () => {
    expect(
      getEffectiveSessionRecordings(
        loResource({ vcConnectorId: '20025' as any, sessionRecordingInfo: undefined as any }),
        API
      )
    ).toEqual([]);

    expect(
      getEffectiveSessionRecordings(
        loResource({ vcConnectorId: '20014' as any, sessionRecordingInfo: [] }),
        API
      )
    ).toEqual([]);
  });
});

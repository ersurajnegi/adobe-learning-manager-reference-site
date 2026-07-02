/*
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
 * Unit tests for showDownloadButton in downloadUtils.ts
 * Focused on the AI Coach content-type gating added alongside QUIZ/LTI gating.
 */
import { showDownloadButton } from '@utils/mobileAppUtils/downloadUtils';

describe('showDownloadButton', () => {
  const account = { enableECommerce: false } as any;

  const makeResource = (contentType: string) => ({ contentType }) as any;

  const makeInstance = (overrides: any = {}) =>
    ({
      enrollmentDeadline: null,
      loResources: [{ loResourceType: 'Content', resources: [makeResource('HTML')] }],
      isFlexible: false,
      ...overrides,
    }) as any;

  const makeLo = (overrides: any = {}) =>
    ({
      loType: 'course',
      prerequisiteLOs: [],
      price: 0,
      state: 'Active',
      isMqaEnabled: false,
      isEnhancedLP: false,
      isExternal: false,
      authorNames: [],
      subLOs: [],
      instances: [makeInstance()],
      ...overrides,
    }) as any;

  it('returns true when no gating content types are present', () => {
    const lo = makeLo();
    expect(showDownloadButton(account, lo, lo.instances[0])).toBe(true);
  });

  it('returns false when the instance has an AI Coach resource', () => {
    const instance = makeInstance({
      loResources: [{ loResourceType: 'Content', resources: [makeResource('AI_COACH')] }],
    });
    const lo = makeLo({ instances: [instance] });
    expect(showDownloadButton(account, lo, instance)).toBe(false);
  });

  it('returns false when a sub-LO instance has an AI Coach resource', () => {
    const subLoInstance = makeInstance({
      loResources: [{ loResourceType: 'Content', resources: [makeResource('AI_COACH')] }],
    });
    const lo = makeLo({
      subLOs: [{ prerequisiteLOs: [], instances: [subLoInstance] }],
    });
    expect(showDownloadButton(account, lo, lo.instances[0])).toBe(false);
  });

  it('still returns false for existing QUIZ gating (unaffected by the AI Coach check)', () => {
    const instance = makeInstance({
      loResources: [{ loResourceType: 'Content', resources: [makeResource('QUIZ')] }],
    });
    const lo = makeLo({ instances: [instance] });
    expect(showDownloadButton(account, lo, instance)).toBe(false);
  });
});

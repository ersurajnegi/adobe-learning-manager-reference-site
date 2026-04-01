jest.mock('@almLib/utils/global', () => ({ getWindowObject: jest.fn(() => ({})) }));
jest.mock('@almLib/utils/constants', () => ({
  CERTIFICATION: 'certification',
  COURSE: 'course',
  LEARNING_PROGRAM: 'learningProgram',
  SELF_ENROLL: 'self',
}));

import {
  EXTENSION_LAUNCH_TYPE,
  EXTENSION_SCOPE_TYPE,
  InvocationType,
  openLink,
  getExtensionAppUrl,
  getParsedJwt,
  getExtensionWithinvocationType,
  getExtension,
  isExtensionAllowedForLO,
} from '@almLib/utils/native-extensibility';

describe('native-extensibility', () => {
  beforeEach(() => {
    global.open = jest.fn();
  });

  it('enums', () => {
    expect(EXTENSION_LAUNCH_TYPE.NEW_TAB).toBe('NEW_TAB');
    expect(EXTENSION_SCOPE_TYPE.ALL).toBe('ALL');
    expect(InvocationType.LEARNER_ENROLL).toBe('LEARNER_ENROLL');
  });

  it('openLink', () => {
    openLink('https://test.com', '_blank');
    expect(global.open).toHaveBeenCalled();
  });

  it('getExtensionAppUrl', () => {
    const result = getExtensionAppUrl('https://test.com', { a: '1' });
    expect(result.searchParams.get('a')).toBe('1');
    getExtensionAppUrl('https://test.com');
  });

  it('getParsedJwt', () => {
    const payload = { data: 'test' };
    const token = `h.${btoa(JSON.stringify(payload))}.s`;
    expect(getParsedJwt(token).data).toBe('test');
    getParsedJwt('invalid');
  });

  it('getExtensionWithinvocationType', () => {
    const exts = [{ id: 'e1', invocationType: 'T1', defaultScope: 'ALL' }] as any;
    const result = getExtensionWithinvocationType(exts, 'T1', 'ALL');
    expect(result?.id).toBe('e1');
    getExtensionWithinvocationType([], 'T1');
  });

  it('getExtension', () => {
    const exts = [{ id: 'e1', invocationType: 'T1' }] as any;
    getExtension(exts, [], 'T1');
    getExtension([], [], 'T1');
    getExtension(exts, [{ id: 'e1', enabled: 'true' }] as any, 'T1');
  });

  it('isExtensionAllowedForLO', () => {
    expect(
      isExtensionAllowedForLO({ loType: 'course', enrollmentType: 'self' } as any, {} as any)
    ).toBe(true);
    expect(
      isExtensionAllowedForLO({ loType: 'course', enrollmentType: 'admin' } as any, {} as any)
    ).toBe(false);
    isExtensionAllowedForLO({ loType: 'certification' } as any, { validity: '2024' } as any);
  });
});

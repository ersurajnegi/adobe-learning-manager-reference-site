import { getVcProviderFromLocation, resolveVcConnectorId } from '@utils/almvc-recording-utils';

describe('almvc-recording-utils unparseable locations', () => {
  it('getVcProviderFromLocation_unparseableWithoutVcProvider_returnsUndefined', () => {
    expect(getVcProviderFromLocation('/relative/path?foo=bar')).toBeUndefined();
  });

  it('getVcProviderFromLocation_unparseableWithVcProviderNotFirst_extractsAndDecodes', () => {
    expect(getVcProviderFromLocation('/relative?x=1&vcProvider=2%30025&y=2')).toBe('20025');
  });

  it('getVcProviderFromLocation_unparseableWithEmptyVcProvider_returnsUndefined', () => {
    expect(getVcProviderFromLocation('/relative?vcProvider=&x=1')).toBeUndefined();
  });

  it('resolveVcConnectorId_missingIdAndUnparseableLocationWithoutProvider_returnsUndefined', () => {
    expect(resolveVcConnectorId(undefined, '/relative?foo=bar')).toBeUndefined();
    expect(resolveVcConnectorId('', '/relative?vcProvider=777')).toBe('777');
  });
});

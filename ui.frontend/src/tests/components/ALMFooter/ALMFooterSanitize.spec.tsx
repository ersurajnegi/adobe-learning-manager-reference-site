// Real useFooter + real DOMPurify: the footer's raw-HTML injection point
// (dangerouslySetInnerHTML) is only safe because useFooter sanitizes first.
jest.mock('react-intl', () => ({
  useIntl: () => ({ locale: 'en-US' }),
}));

const mockAccountResult = { account: {} };
jest.mock('@hooks/account', () => ({
  useAccount: () => mockAccountResult,
}));

jest.mock('@utils/restAdapter', () => ({
  RestAdapter: { get: () => Promise.resolve('') },
}));

jest.mock('@utils/global', () => ({ isUrl: () => true }));
jest.mock('@utils/translationService', () => ({ getPreferredLocalizedMetadata: (d: any) => d }));
jest.mock('@utils/widgets/utils', () => ({ injectCss: () => {} }));
jest.mock('@components/Common/ALMExtensionIframeDialog', () => ({
  ALMExtensionIframeDialog: () => null,
}));

import { render } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import ALMFooter from '@components/Footer/ALMFooter';

const malicious =
  '<p id="safe">Safe text</p><img id="bad" src="x" onerror="window.__pwned=1">' +
  '<script id="evil">window.__pwned=2</script><a id="lnk" href="javascript:window.__pwned=3">go</a>';

describe('ALMFooter custom HTML sanitization (integration with useFooter)', () => {
  it('maliciousHtmlCode_isSanitizedBeforeInjectionIntoDom', async () => {
    const { container } = render(<ALMFooter footerConfig={{ htmlCode: malicious }} />);

    await waitFor(() => expect(container.querySelector('#safe')).not.toBeNull());

    const injected = container.querySelector('#custom-footer-injections') as HTMLElement;
    expect(injected.querySelector('#safe')?.textContent).toBe('Safe text');
    expect(injected.querySelector('script')).toBeNull();
    expect(injected.innerHTML).not.toContain('onerror');
    expect(injected.querySelector('#lnk')?.getAttribute('href') ?? '').not.toContain('javascript:');
    expect((window as any).__pwned).toBeUndefined();
  });

  it('safeHtmlWithLinks_isKeptAndLinksOpenInNewTab', async () => {
    const { container } = render(
      <ALMFooter footerConfig={{ htmlCode: '<a id="ok" href="https://adobe.com">Adobe</a>' }} />
    );

    await waitFor(() => expect(container.querySelector('#ok')).not.toBeNull());

    expect(container.querySelector('#ok')?.getAttribute('href')).toBe('https://adobe.com');
    expect(container.querySelector('#ok')?.getAttribute('target')).toBe('_blank');
  });
});

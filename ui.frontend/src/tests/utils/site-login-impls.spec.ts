import { readFileSync } from 'fs';
import { resolve } from 'path';
import { runInNewContext } from 'vm';

const script = readFileSync(
  resolve(
    __dirname,
    '../../../../ui.apps/src/main/content/jcr_root/apps/learning/clientlibs/clientlib-site/js/site-login-impls.js'
  ),
  'utf8'
);

const overviewUrl =
  'http://localhost:4503/content/learning/en/overview.html/trainingId/course:13312308';
const validConfig = {
  almBaseURL: 'https://learningmanagerstage1.adobe.com',
  clientId: 'test-client',
  accountId: '70496',
};

function createLogin(config: Record<string, unknown>, url = overviewUrl) {
  const location = { href: url };
  const host = {
    location,
    ALM: {
      ALMConfig: config,
      isProxyEnabled: () => false,
      isAuthor: () => false,
      loginImpls: undefined as
        | Record<string, { getCpOauthUrl: () => string; handlePrimeLogIn: () => Promise<void> }>
        | undefined,
    },
  };
  const logger = { error: jest.fn() };
  runInNewContext(script, {
    window: host,
    document: { location, cookie: '' },
    URL,
    URLSearchParams,
    console: logger,
  });
  if (!host.ALM.loginImpls) {
    throw new Error('AEM login implementations were not registered');
  }
  return { login: host.ALM.loginImpls.AlmEsLogin, location, logger };
}

describe('AEM login authorization URL', () => {
  it.each(['almBaseURL', 'clientId', 'accountId'])(
    'rejects missing %s before navigating',
    async missingField => {
      const config: Record<string, unknown> = { ...validConfig };
      delete config[missingField];
      const { login, location, logger } = createLogin(config);
      await expect(login.handlePrimeLogIn()).rejects.toThrow(
        'Cannot start ALM login: base URL, client ID, and account ID are required'
      );
      expect(location.href).toBe(overviewUrl);
      expect(logger.error).toHaveBeenCalled();
    }
  );

  it('rejects empty configuration rather than navigating to a relative undefined URL', () => {
    const { login, location } = createLogin({});
    expect(() => login.getCpOauthUrl()).toThrow();
    expect(location.href).toBe(overviewUrl);
  });

  it('encodes return-URL parameters without duplicating OAuth parameters', () => {
    const returnUrl = overviewUrl + '?state=original&code=old-code&view=details';
    const { login } = createLogin(validConfig, returnUrl);
    const oauthUrl = new URL(login.getCpOauthUrl());
    expect(oauthUrl.origin).toBe(validConfig.almBaseURL);
    expect(oauthUrl.pathname).toBe('/oauth/o/authorize');
    expect(oauthUrl.searchParams.get('account')).toBe('70496');
    expect(oauthUrl.searchParams.get('client_id')).toBe('test-client');
    expect(oauthUrl.searchParams.get('redirect_uri')).toBe(returnUrl);
    expect(oauthUrl.searchParams.getAll('state')).toEqual(['cpState']);
    expect(oauthUrl.searchParams.has('code')).toBe(false);
    expect(oauthUrl.searchParams.get('scope')).toBe('learner:read,learner:write');
    expect(oauthUrl.searchParams.get('response_type')).toBe('CODE');
  });

  it('does not create a double slash for a trailing-slash ALM base URL', () => {
    const { login } = createLogin({ ...validConfig, almBaseURL: validConfig.almBaseURL + '/' });
    expect(new URL(login.getCpOauthUrl()).pathname).toBe('/oauth/o/authorize');
  });
});

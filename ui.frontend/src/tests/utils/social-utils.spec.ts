jest.mock('@almLib/utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
}));

import { getAlmConfirmationBadwordParams } from '@almLib/utils/social-utils';
import { GetTranslation } from '@almLib/utils/translationService';

describe('social-utils', () => {
  beforeEach(() => {
    (GetTranslation as jest.Mock).mockClear();
    (GetTranslation as jest.Mock).mockImplementation((key: string) => key);
  });

  it('getAlmConfirmationBadwordParams', () => {
    const result = getAlmConfirmationBadwordParams('post');
    expect(result).toBeDefined();
    expect(result.title).toBe('alm.community.postNotPublished.label');
    expect(result.body).toBe('alm.community.postNotPublished.badWordFound');
    expect(result.actionlabel).toBe('text.close');
  });
});


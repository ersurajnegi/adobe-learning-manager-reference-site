/**
Copyright 2026 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key === 'alm.retry' ? 'Retry' : 'Something went wrong',
}));

import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PublicConfigErrorBanner from '@components/Common/PublicConfigErrorBanner';

it('provides a localized retry action that reloads public configuration', () => {
  const originalLocation = window.location;
  const reload = jest.fn();
  delete (window as any).location;
  (window as any).location = { reload };
  try {
    render(<PublicConfigErrorBanner />);
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(reload).toHaveBeenCalledTimes(1);
  } finally {
    window.location = originalLocation;
  }
});

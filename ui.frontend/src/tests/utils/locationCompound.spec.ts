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
import { formatLocationCompound } from '@utils/locationCompound';

describe('formatLocationCompound', () => {
  it('joins city, state and country when all are present', () => {
    expect(
      formatLocationCompound({ city: 'Bengaluru', state: 'Karnataka', country: 'IN' })
    ).toBe('Bengaluru, Karnataka, IN');
  });

  it('omits a missing/null state', () => {
    expect(formatLocationCompound({ city: 'Mumbai', state: null, country: 'IN' })).toBe('Mumbai, IN');
  });

  it('trims whitespace and drops empty parts', () => {
    expect(formatLocationCompound({ city: '  Delhi  ', state: '', country: ' IN ' })).toBe(
      'Delhi, IN'
    );
  });

  it('returns an empty string for a null/undefined row', () => {
    expect(formatLocationCompound(null)).toBe('');
    expect(formatLocationCompound(undefined)).toBe('');
  });
});

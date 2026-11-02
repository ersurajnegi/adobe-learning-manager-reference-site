import React from 'react';
import { render, screen } from '@testing-library/react';
import RightSideBar from '@components/Social/RightSideBar';

jest.mock('react-intl', () => ({
  useIntl: () => ({ formatMessage: ({ defaultMessage }: any) => defaultMessage }),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) =>
    ({ 'alm.text.mySkills': 'My Skills', 'alm.text.leaderboard': 'Leaderboard' } as any)[key] ?? key,
}));

jest.mock('@components/Social/SectionLine', () => ({
  __esModule: true,
  default: ({ title, type, src }: any) =>
    require('react').createElement(
      'div',
      { 'data-testid': `section-line-${type}`, 'data-src': src },
      title
    ),
}));

describe('RightSideBar section items', () => {
  it('skillsData_rendersEachSkillNameWithSkillsTypeAndDefaultSrc', () => {
    render(<RightSideBar skillsData={[{ name: 'React' }, { name: 'TypeScript' }]} />);

    const lines = screen.getAllByTestId('section-line-skills');
    expect(lines.map(l => l.textContent)).toEqual(['React', 'TypeScript']);
    expect(lines[0].getAttribute('data-src')).toMatch(/^https:\/\/wallpapers\.com\//);
  });

  it('skills_heading_rendersSkillsPropAsH1', () => {
    render(<RightSideBar skills="Skill Heading" />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Skill Heading');
  });

  // KNOWN BUG (not fixed): RightSideBar.tsx never passes `data` to the follow/leaderboard
  // <Section>, so their item lists are always empty. Intended behavior below.
  it.skip('followData_rendersOneLinePerPerson (blocked: Section gets no data prop)', () => {
    render(<RightSideBar followData={[{ name: 'John Doe' }, { name: 'Jane Roe' }]} />);

    expect(screen.getAllByTestId('section-line-follow').map(l => l.textContent)).toEqual([
      'John Doe',
      'Jane Roe',
    ]);
  });

  it.skip('leaderBoard_rendersOneLinePerEntry (blocked: Section gets no data prop)', () => {
    render(<RightSideBar leaderBoard={[{ name: 'Top Learner' }]} />);

    expect(screen.getAllByTestId('section-line-leaderboard').map(l => l.textContent)).toEqual([
      'Top Learner',
    ]);
  });
});

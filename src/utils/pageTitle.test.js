import { pageTitle } from './pageTitle';

const personalInfo = { name: 'Ada Lovelace', title: 'Full Stack Developer' };

describe('pageTitle', () => {
  it('uses "name | professional title" on the home route', () => {
    expect(pageTitle({ name: 'Home', path: '/' }, personalInfo)).toBe(
      'Ada Lovelace | Full Stack Developer',
    );
  });

  it('uses "page: what it holds | name" on the built-in pages', () => {
    expect(pageTitle({ name: 'Projects', path: '/projects', component: 'ProjectsPage' }, personalInfo)).toBe(
      'Projects: selected work and case studies | Ada Lovelace',
    );
  });

  it('uses "page | name" on other routes', () => {
    expect(pageTitle({ name: 'Page not found', path: '*' }, personalInfo)).toBe(
      'Page not found | Ada Lovelace',
    );
  });
});

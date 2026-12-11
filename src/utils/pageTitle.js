// Document title per route: the home page leads with the owner's name and
// professional title (matches the static index.html title); inner pages lead
// with the page name and, for the built-in pages, a few words on what the page
// holds, so a results page or a tab says more than one word.
const SUBTITLES = {
  ResumePage: 'experience, education and skills',
  ProjectsPage: 'selected work and case studies',
  ResearchPage: 'publications and projects',
  ContactPage: 'let’s connect',
};

export const pageTitle = (item, personalInfo) => {
  if (item.path === '/') return `${personalInfo.name} | ${personalInfo.title}`;
  const subtitle = SUBTITLES[item.component];
  return `${item.name}${subtitle ? `: ${subtitle}` : ''} | ${personalInfo.name}`;
};

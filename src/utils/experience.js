// Derives total years of experience from the earliest 4-digit year (19xx/20xx)
// found across all experience date strings. Shared by the Home and Résumé pages
// so they can't drift apart. `now` is the current year (pages pass
// useCurrentYear(), so a prerendered page hydrates with the year it was built in).
export const yearsOfExperience = (experience, now = new Date().getFullYear()) => {
  if (!Array.isArray(experience)) return 0;
  const years = [];
  experience.forEach((exp) => {
    const matches = String(exp?.dates ?? '').match(/\b(?:19|20)\d{2}\b/g);
    if (matches) matches.forEach((y) => years.push(parseInt(y, 10)));
  });
  if (!years.length) return 0;
  const diff = now - Math.min(...years);
  return diff > 0 ? diff : 0;
};

/** Whether a date range is still under way ("2023 - Present", "2025 – now"). */
export const isCurrent = (dates) => typeof dates === 'string' && /present|now|current/i.test(dates);

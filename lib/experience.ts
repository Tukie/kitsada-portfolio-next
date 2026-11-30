import dayjs from "dayjs";

// First day at the current job. Every "years of experience" on the page comes from here.
export const WORK_START = "2023-07-10";

// Time in work, worked out once on the server and handed to the sections as props, so the server
// render and the browser always agree (no hydration mismatch around midnight or a time zone).
export function getExperience(now = dayjs()) {
  const start = dayjs(WORK_START);
  const years = now.diff(start, "year");
  const months = now.diff(start.add(years, "year"), "month");
  return { years, months, year: now.year() };
}

export type Experience = ReturnType<typeof getExperience>;

import { getSession } from '../config/database.js';

/**
 * Fetches dashboard counts.
 */
export const getDashboardStats = async () => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer) WITH count(d) AS totalDevelopers
       MATCH (s:Skill) WITH totalDevelopers, count(s) AS totalSkills
       MATCH (j:Job) WITH totalDevelopers, totalSkills, count(j) AS totalJobs
       MATCH (c:Company) RETURN totalDevelopers, totalSkills, totalJobs, count(c) AS totalCompanies`
    );
    if (result.records.length === 0) {
      return {
        totalDevelopers: 0,
        totalSkills: 0,
        totalJobs: 0,
        totalCompanies: 0
      };
    }
    const record = result.records[0];
    return {
      totalDevelopers: record.get('totalDevelopers'),
      totalSkills: record.get('totalSkills'),
      totalJobs: record.get('totalJobs'),
      totalCompanies: record.get('totalCompanies')
    };
  } finally {
    await session.close();
  }
};

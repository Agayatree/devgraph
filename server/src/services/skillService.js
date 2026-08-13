import { getSession } from '../config/database.js';

/**
 * Fetches all skills along with counts of developers possessing them.
 */
export const getAllSkills = async () => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (s:Skill)
       OPTIONAL MATCH (d:Developer)-[:HAS_SKILL]->(s)
       RETURN s.name AS name, count(d) AS developerCount
       ORDER BY developerCount DESC, s.name ASC`
    );
    return result.records.map(record => ({
      name: record.get('name'),
      developerCount: record.get('developerCount')
    }));
  } finally {
    await session.close();
  }
};

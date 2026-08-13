import { getSession } from '../config/database.js';

/**
 * Fetches all jobs along with company details.
 */
export const getAllJobs = async () => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (j:Job)-[:POSTED_BY]->(c:Company)
       RETURN j.id AS id, j.title AS title, j.type AS type, j.location AS location,
              c.name AS companyName, c.id AS companyId
       ORDER BY j.title ASC`
    );
    return result.records.map(record => ({
      id: record.get('id'),
      title: record.get('title'),
      type: record.get('type'),
      location: record.get('location'),
      companyName: record.get('companyName'),
      companyId: record.get('companyId')
    }));
  } finally {
    await session.close();
  }
};

/**
 * Fetches a single job by ID.
 */
export const getJobById = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (j:Job {id: $id})-[:POSTED_BY]->(c:Company)
       RETURN j.id AS id, j.title AS title, j.type AS type, j.location AS location,
              c.name AS companyName, c.id AS companyId`,
      { id }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      id: record.get('id'),
      title: record.get('title'),
      type: record.get('type'),
      location: record.get('location'),
      companyName: record.get('companyName'),
      companyId: record.get('companyId')
    };
  } finally {
    await session.close();
  }
};

/**
 * Fetches skills required for a job.
 */
export const getJobRequiredSkills = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (j:Job {id: $id})-[:REQUIRES]->(s:Skill)
       RETURN s.name AS name
       ORDER BY s.name ASC`,
      { id }
    );
    return result.records.map(record => record.get('name'));
  } finally {
    await session.close();
  }
};

/**
 * Traverses Developer -> Skill -> Job (Multi-hop).
 */
export const getJobMatchesMultiHop = async (developerId) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer {id: $developerId})
       -[:HAS_SKILL]->(s:Skill)
       <-[:REQUIRES]-(j:Job)
       -[:POSTED_BY]->(c:Company)

       RETURN DISTINCT
       j.id AS jobId,
       j.title AS title,
       j.type AS type,
       j.location AS location,
       c.name AS company,
       collect(DISTINCT s.name) AS matchedSkills`,
      { developerId }
    );
    const matches = result.records.map(record => ({
      jobId: record.get('jobId'),
      title: record.get('title'),
      type: record.get('type'),
      location: record.get('location'),
      company: record.get('company'),
      matchedSkills: record.get('matchedSkills')
    }));
    return matches.sort((a, b) => b.matchedSkills.length - a.matchedSkills.length || a.title.localeCompare(b.title));
  } finally {
    await session.close();
  }
};

/**
 * Calculates a complete skill gap analysis between a developer and all jobs.
 */
export const getDeveloperJobMatchesDetailed = async (developerId) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer {id: $developerId})
       OPTIONAL MATCH (d)-[:HAS_SKILL]->(ds:Skill)
       WITH collect(ds.name) AS devSkills
       MATCH (j:Job)-[:POSTED_BY]->(c:Company)
       MATCH (j)-[:REQUIRES]->(reqSkill:Skill)
       WITH j, c, devSkills, collect(reqSkill.name) AS requiredSkills
       WITH j, c, requiredSkills,
            [skill IN requiredSkills WHERE skill IN devSkills] AS matchedSkills
       WITH j, c, requiredSkills, matchedSkills,
            [skill IN requiredSkills WHERE NOT skill IN matchedSkills] AS missingSkills
       WITH j, c, requiredSkills, matchedSkills, missingSkills,
            size(matchedSkills) AS matchedCount, size(requiredSkills) AS totalCount
       WITH j, c, requiredSkills, matchedSkills, missingSkills,
            CASE WHEN totalCount > 0 THEN (toInteger(matchedCount) * 100) / totalCount ELSE 0 END AS matchPercentage
       RETURN j.id AS jobId, j.title AS title, j.type AS type, j.location AS location,
              c.name AS company, requiredSkills, matchedSkills, missingSkills, matchPercentage
       ORDER BY matchPercentage DESC, j.title ASC`,
      { developerId }
    );
    return result.records.map(record => ({
      jobId: record.get('jobId'),
      title: record.get('title'),
      type: record.get('type'),
      location: record.get('location'),
      company: record.get('company'),
      requiredSkills: record.get('requiredSkills'),
      matchedSkills: record.get('matchedSkills'),
      missingSkills: record.get('missingSkills'),
      matchPercentage: record.get('matchPercentage')
    }));
  } finally {
    await session.close();
  }
};

/**
 * Fetches developers who have matching skills for a specific job, with match percentages.
 */
export const getMatchingDevelopersForJob = async (jobId) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (j:Job {id: $jobId})-[:REQUIRES]->(reqSkill:Skill)
       WITH collect(reqSkill.name) AS requiredSkills
       MATCH (d:Developer)
       OPTIONAL MATCH (d)-[:HAS_SKILL]->(ds:Skill)
       WITH d, requiredSkills, collect(ds.name) AS devSkills
       WITH d, requiredSkills,
            [skill IN requiredSkills WHERE skill IN devSkills] AS matchedSkills
       WITH d, requiredSkills, matchedSkills,
            [skill IN requiredSkills WHERE NOT skill IN matchedSkills] AS missingSkills
       WITH d, requiredSkills, matchedSkills, missingSkills,
            size(matchedSkills) AS matchedCount, size(requiredSkills) AS totalCount
       WITH d, requiredSkills, matchedSkills, missingSkills,
            CASE WHEN totalCount > 0 THEN (toInteger(matchedCount) * 100) / totalCount ELSE 0 END AS matchPercentage
       WHERE matchedCount > 0
       RETURN d.id AS developerId, d.name AS name, d.role AS role, d.location AS location,
              requiredSkills, matchedSkills, missingSkills, matchPercentage
       ORDER BY matchPercentage DESC, name ASC`,
      { jobId }
    );
    return result.records.map(record => ({
      developerId: record.get('developerId'),
      name: record.get('name'),
      role: record.get('role'),
      location: record.get('location'),
      requiredSkills: record.get('requiredSkills'),
      matchedSkills: record.get('matchedSkills'),
      missingSkills: record.get('missingSkills'),
      matchPercentage: record.get('matchPercentage')
    }));
  } finally {
    await session.close();
  }
};
